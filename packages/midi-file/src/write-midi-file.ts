/** A note as it was played. Its times are in seconds from the start of the recording. */
export type PlayedNote = {
	/** The MIDI note number, 0 to 127. */
	readonly pitch: number;
	/** The MIDI channel, 0 to 15. */
	readonly channel: number;
	/** How hard the key was hit, 1 to 127. */
	readonly velocity: number;
	readonly start: number;
	readonly length: number;
};

/** What a MIDI file means when it sets no tempo. A program that ignores the tempo still keeps the times. */
const BPM = 120;
/** Divides a beat finely enough for half a millisecond, in a number that music programs use themselves. */
const TICKS_PER_BEAT = 960;

const NOTE_OFF = 0x80;
const NOTE_ON = 0x90;

const toTick = (seconds: number): number => Math.round((seconds * BPM * TICKS_PER_BEAT) / 60);

/** A big-endian whole number. */
const writeNumber = (value: number, size: number): number[] =>
	Array.from({ length: size }, (_, index) => Math.floor(value / 256 ** (size - 1 - index)) % 256);

/** Seven bits to a byte, where the high bit marks that another byte follows. */
const writeVariableNumber = (value: number): number[] => {
	const bytes = [value % 128];
	for (let rest = Math.floor(value / 128); rest > 0; rest = Math.floor(rest / 128)) bytes.unshift((rest % 128) | 0x80);
	return bytes;
};

const writeMeta = (type: number, data: readonly number[]): number[] => [
	0,
	0xff,
	type,
	...writeVariableNumber(data.length),
	...data
];

const writeChunk = (tag: string, data: readonly number[]): Uint8Array<ArrayBuffer> =>
	Uint8Array.from([...new TextEncoder().encode(tag), ...writeNumber(data.length, 4), ...data]);

/**
 * Writes a MIDI file of one track at 120 BPM, so that the times of the notes stay true. MIDI holds one note of a pitch
 * and channel at a time, so a note that is still held when its key is hit again ends there.
 */
export const writeMidiFile = (name: string, notes: readonly PlayedNote[]): Uint8Array<ArrayBuffer> => {
	const events: { readonly tick: number; readonly bytes: readonly number[] }[] = [];
	/** When the next note of each channel and pitch starts, in ticks. */
	const nextStart = new Map<number, number>();
	for (const { pitch, channel, velocity, start, length } of [...notes].sort((one, two) => two.start - one.start)) {
		const key = channel * 128 + pitch;
		const tick = toTick(start);
		const next = nextStart.get(key) ?? Infinity;
		if (next === tick) continue;
		nextStart.set(key, tick);
		const end = Math.min(next, Math.max(tick + 1, toTick(start + length)));
		events.push(
			{ tick, bytes: [NOTE_ON | channel, pitch, velocity] },
			{ tick: end, bytes: [NOTE_OFF | channel, pitch, 0] }
		);
	}
	// At one tick, the notes that end come before those that start.
	events.sort((one, two) => one.tick - two.tick || one.bytes[0] - two.bytes[0]);

	const track = [
		...writeMeta(0x03, [...new TextEncoder().encode(name)]),
		...writeMeta(0x51, writeNumber(60_000_000 / BPM, 3))
	];
	let before = 0;
	for (const { tick, bytes } of events) {
		track.push(...writeVariableNumber(tick - before), ...bytes);
		before = tick;
	}
	track.push(...writeMeta(0x2f, []));

	const header = [0, 1, TICKS_PER_BEAT].flatMap((value) => writeNumber(value, 2));
	return Uint8Array.from([...writeChunk('MThd', header), ...writeChunk('MTrk', track)]);
};
