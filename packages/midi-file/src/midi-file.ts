import type { Meter, Note, Song, Tempo, Track } from './song';

/** Why a file was refused, and what to do about it. */
export type Refusal = { readonly title: string; readonly detail: string };

export type MidiFileResult =
	{ readonly ok: true; readonly song: Song } | { readonly ok: false; readonly refusal: Refusal };

const UNREADABLE = 'This file could not be read.';
const NOT_MIDI: Refusal = {
	title: UNREADABLE,
	detail: 'It is not a MIDI file. Choose a file that ends in .mid or .midi.'
};
const DAMAGED: Refusal = { title: UNREADABLE, detail: 'It is cut off or damaged. Choose another MIDI file.' };
const COUNTS_FRAMES: Refusal = {
	title: UNREADABLE,
	detail: 'It counts time in frames. Choose a MIDI file that counts time in beats.'
};
const SEPARATE_PATTERNS: Refusal = {
	title: UNREADABLE,
	detail: 'It is a format 2 MIDI file. Choose a format 0 or format 1 file.'
};
const NO_NOTES: Refusal = { title: 'This file has no notes.', detail: 'Choose a MIDI file with at least one note.' };

/** The shortest note, in beats. Drum tracks often end a hit on the tick it starts. */
const SHORTEST_NOTE = 1 / 64;
/** The finest note a time signature counts in, as a power of two: a 64th. Anything finer is damage. */
const FINEST_METER = 6;
/** What a MIDI file means when it sets no tempo or time signature. */
const DEFAULT_TEMPO: Tempo = { beat: 0, bpm: 120 };
const DEFAULT_METER: Meter = { beat: 0, numerator: 4, denominator: 4 };

class RefusedFile extends Error {
	constructor(readonly refusal: Refusal) {
		super(`${refusal.title} ${refusal.detail}`);
	}
}

/** Reads bytes in order, and refuses the file when it runs past the end. */
class ByteReader {
	#at = 0;

	constructor(readonly bytes: Uint8Array) {}

	get done(): boolean {
		return this.#at >= this.bytes.length;
	}

	peek(): number {
		const byte = this.bytes[this.#at];
		if (byte === undefined) throw new RefusedFile(DAMAGED);
		return byte;
	}

	byte(): number {
		const byte = this.peek();
		this.#at++;
		return byte;
	}

	/** An event's data byte, which never has its high bit set. */
	dataByte(): number {
		const byte = this.byte();
		if (byte > 0x7f) throw new RefusedFile(DAMAGED);
		return byte;
	}

	take(length: number): Uint8Array {
		const end = this.#at + length;
		if (end > this.bytes.length) throw new RefusedFile(DAMAGED);
		const taken = this.bytes.subarray(this.#at, end);
		this.#at = end;
		return taken;
	}

	/** A big-endian whole number. */
	number(size: number): number {
		return this.take(size).reduce((value, byte) => value * 256 + byte, 0);
	}

	/** A number of one to four bytes, where the high bit marks that another byte follows. */
	variableNumber(): number {
		let value = 0;
		for (let count = 0; count < 4; count++) {
			const byte = this.byte();
			value = value * 128 + (byte & 0x7f);
			if (byte < 0x80) return value;
		}
		throw new RefusedFile(DAMAGED);
	}

	tag(): string {
		return String.fromCharCode(...this.take(4));
	}
}

/** Old files write names in the Windows character set, which is rarely valid UTF-8. */
const decodeText = (bytes: Uint8Array): string => {
	try {
		return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
	} catch {
		return new TextDecoder('windows-1252').decode(bytes);
	}
};

/** A note being read, in ticks. */
type OpenNote = {
	readonly pitch: number;
	readonly channel: number;
	readonly start: number;
	end: number | undefined;
	/** Note-offs still to come for this pitch, counting those of notes it cut short. */
	offsDue: number;
};

/** The parts of a track chunk the song is made from, with times in ticks. */
type TrackChunk = {
	name: string;
	notes: OpenNote[];
	tempos: { tick: number; bpm: number }[];
	meters: { tick: number; numerator: number; denominator: number }[];
};

const readMeta = (type: number, data: Uint8Array, tick: number, chunk: TrackChunk): void => {
	const [first = 0, second = 0, third = 0] = data;
	if (type === 0x03 && !chunk.name) {
		chunk.name = decodeText(data).replaceAll('\0', '').trim();
	} else if (type === 0x51 && data.length === 3) {
		const microseconds = first * 65_536 + second * 256 + third;
		if (microseconds > 0) chunk.tempos.push({ tick, bpm: 60_000_000 / microseconds });
	} else if (type === 0x58 && data.length >= 2 && first > 0 && second <= FINEST_METER) {
		chunk.meters.push({ tick, numerator: first, denominator: 2 ** second });
	}
};

const readTrackChunk = (reader: ByteReader): TrackChunk => {
	const chunk: TrackChunk = { name: '', notes: [], tempos: [], meters: [] };
	/** The latest note of each channel and pitch. */
	const latest = new Map<number, OpenNote>();
	let tick = 0;
	let runningStatus: number | undefined;

	/** A pitch that starts again ends the note before it. The note-off that note still has coming must not end the new one. */
	const startNote = (channel: number, pitch: number): void => {
		const key = channel * 128 + pitch;
		const before = latest.get(key);
		if (before && before.end === undefined) {
			if (before.start === tick) {
				before.offsDue++;
				return;
			}
			before.end = tick;
		}
		const note: OpenNote = { pitch, channel, start: tick, end: undefined, offsDue: (before?.offsDue ?? 0) + 1 };
		latest.set(key, note);
		chunk.notes.push(note);
	};

	const endNote = (channel: number, pitch: number): void => {
		const note = latest.get(channel * 128 + pitch);
		if (!note || note.offsDue === 0) return;
		note.offsDue--;
		note.end = tick;
	};

	while (!reader.done) {
		tick += reader.variableNumber();
		const status = reader.peek() < 0x80 ? runningStatus : reader.byte();
		if (status === undefined) throw new RefusedFile(DAMAGED);
		if (status === 0xff) {
			const type = reader.byte();
			const data = reader.take(reader.variableNumber());
			if (type === 0x2f) break;
			readMeta(type, data, tick, chunk);
		} else if (status === 0xf0 || status === 0xf7) {
			reader.take(reader.variableNumber());
		} else if (status > 0xf0) {
			throw new RefusedFile(DAMAGED);
		} else {
			// Some files keep a running status across a meta event, so only channel events set it.
			runningStatus = status;
			const kind = status & 0xf0;
			const channel = status & 0x0f;
			const first = reader.dataByte();
			const second = kind === 0xc0 || kind === 0xd0 ? 0 : reader.dataByte();
			if (kind === 0x90 && second > 0) startNote(channel, first);
			else if (kind === 0x80 || kind === 0x90) endNote(channel, first);
		}
	}
	for (const note of chunk.notes) note.end ??= tick;
	return chunk;
};

const trackName = (chunk: TrackChunk, channel: number, severalChannels: boolean, position: number): string => {
	if (chunk.name) return severalChannels ? `${chunk.name}, channel ${channel + 1}` : chunk.name;
	return severalChannels ? `Channel ${channel + 1}` : `Track ${position}`;
};

/** One track for each channel that has notes, so a format 0 file gives its parts separately. */
const tracksOf = (chunks: readonly TrackChunk[], ticksPerBeat: number): Track[] => {
	const tracks: Track[] = [];
	for (const chunk of chunks) {
		const byChannel = new Map<number, Note[]>();
		for (const { pitch, channel, start, end = start } of chunk.notes) {
			const notes = byChannel.get(channel) ?? [];
			byChannel.set(channel, notes);
			notes.push({
				pitch,
				start: start / ticksPerBeat,
				length: Math.max((end - start) / ticksPerBeat, SHORTEST_NOTE),
				channel
			});
		}
		for (const [channel, notes] of [...byChannel].sort(([one], [two]) => one - two)) {
			notes.sort((one, two) => one.start - two.start || one.pitch - two.pitch);
			tracks.push({ name: trackName(chunk, channel, byChannel.size > 1, tracks.length + 1), channel, notes });
		}
	}
	return tracks;
};

/** Sorts changes by beat, keeps the last one at each beat and starts with `initial` when beat 0 has none. */
const orderChanges = <Change extends { readonly beat: number }>(
	initial: Change,
	changes: readonly Change[]
): Change[] => {
	const byBeat = new Map([[0, initial], ...changes.map((change): [number, Change] => [change.beat, change])]);
	return [...byBeat.values()].sort((one, two) => one.beat - two.beat);
};

const readSong = (bytes: Uint8Array, name: string): Song => {
	const reader = new ByteReader(bytes);
	if (bytes.length < 4 || reader.tag() !== 'MThd') throw new RefusedFile(NOT_MIDI);
	const header = new ByteReader(reader.take(reader.number(4)));
	const format = header.number(2);
	const trackCount = header.number(2);
	const division = header.number(2);
	if (format === 2) throw new RefusedFile(SEPARATE_PATTERNS);
	if (division >= 0x8000) throw new RefusedFile(COUNTS_FRAMES);
	if (format > 2 || division === 0) throw new RefusedFile(DAMAGED);

	const chunks: TrackChunk[] = [];
	while (chunks.length < trackCount) {
		const tag = reader.tag();
		const data = reader.take(reader.number(4));
		if (tag === 'MTrk') chunks.push(readTrackChunk(new ByteReader(data)));
	}

	const tracks = tracksOf(chunks, division);
	if (tracks.length === 0) throw new RefusedFile(NO_NOTES);
	return {
		name,
		tracks,
		tempos: orderChanges(
			DEFAULT_TEMPO,
			chunks.flatMap(({ tempos }) => tempos.map(({ tick, bpm }) => ({ beat: tick / division, bpm })))
		),
		meters: orderChanges(
			DEFAULT_METER,
			chunks.flatMap(({ meters }) =>
				meters.map(({ tick, numerator, denominator }) => ({ beat: tick / division, numerator, denominator }))
			)
		),
		ticksPerBeat: division
	};
};

/** Reads a format 0 or format 1 MIDI file. A file it cannot use comes back as a refusal, never as a thrown error. */
export const readMidiFile = (bytes: Uint8Array, name: string): MidiFileResult => {
	try {
		return { ok: true, song: readSong(bytes, name) };
	} catch (error) {
		if (error instanceof RefusedFile) return { ok: false, refusal: error.refusal };
		throw error;
	}
};
