import {
	type Channel,
	type DrumName,
	type FitCounts,
	type Instrument,
	noteName,
	type PhraseRow,
	type PitchedChannel,
	toHex
} from './lsdj-song';

/** What a channel plays when several notes start on one row. */
export type Overlap = 'top' | 'lowest' | 'chord';

/** A note on the rows of the chosen bars. */
export type PlacedNote = {
	readonly pitch: number;
	readonly row: number;
	/** The row the note ends on, which is after the last row for a note that is held to the end. */
	readonly endRow: number;
	/** Whether the note starts between two rows. */
	readonly moved: boolean;
};

type EditableRow = { -readonly [Key in keyof PhraseRow]: PhraseRow[Key] };

/** One channel's rows for the whole song, before they are split into phrases. */
export type ChannelRows = {
	readonly rows: EditableRow[];
	/** The rows that start a note, in order, each with the row its note ends on. */
	readonly noteEnds: ReadonlyMap<number, number>;
	readonly counts: Pick<FitCounts, 'notesFitted' | 'notesMoved' | 'notesShiftedByOctaves'>;
};

/** `C-2`, the lowest note LSDj names, and `B-8`. */
export const LOWEST_PITCH = 36;
const HIGHEST_PITCH = 119;
/** The wave channel sounds an octave below a pulse channel for the same note name. */
const WAVE_LIFT = 12;
/** The widest interval one digit of a chord command holds. */
const WIDEST_CHORD = 15;
const CHORD_NOTES = 3;

const PULSE_ADVICE = 'The first pair of ENV. holds the note at one level. A higher first digit is louder.';

const PITCHED_INSTRUMENTS: Readonly<Record<PitchedChannel, Instrument>> = {
	PU1: {
		channel: 'PU1',
		name: 'LEAD',
		fields: [
			{ label: 'TYPE', value: 'PULSE' },
			{ label: 'ENV.', value: 'A0/0/0' }
		],
		advice: PULSE_ADVICE
	},
	PU2: {
		channel: 'PU2',
		name: 'HARM',
		fields: [
			{ label: 'TYPE', value: 'PULSE' },
			{ label: 'ENV.', value: '80/0/0' }
		],
		advice: PULSE_ADVICE
	},
	WAV: {
		channel: 'WAV',
		name: 'BASS',
		fields: [
			{ label: 'TYPE', value: 'WAVE' },
			{ label: 'VOLUME', value: '3' },
			{ label: 'PLAY', value: 'MANUAL' }
		],
		advice:
			'VOLUME has four levels, 0 to 3, and 3 is the loudest. The same field sets the left and right output, which can stay as it is.'
	}
};

type Drum = {
	readonly name: DrumName;
	readonly note: string;
	readonly envelope: string;
	/** The General MIDI drum notes it plays. */
	readonly pitches: readonly number[];
	readonly advice: string;
};

const TUNE_BY_EAR = 'These values are a starting point. Tune the note and ENV. by ear.';

const HAT: Drum = {
	name: 'HAT',
	note: '38',
	envelope: 'C1/0/0',
	pitches: [42, 44],
	advice: "Note 38 is the LSDj manual's for a hi-hat. The manual leaves ENV. to you, so tune this one by ear."
};
/** When several drums land on one row, the first of these plays. */
const DRUMS: readonly Drum[] = [
	{ name: 'KICK', note: '18', envelope: 'F2/0/0', pitches: [35, 36], advice: TUNE_BY_EAR },
	{
		name: 'SNARE',
		note: '30',
		envelope: 'F1/D3/0',
		pitches: [37, 38, 39, 40],
		advice: 'The LSDj manual gives this note and ENV. for a snare.'
	},
	{ name: 'OPEN', note: '36', envelope: 'C4/0/0', pitches: [46, 49, 51, 52, 53, 55, 57, 59], advice: TUNE_BY_EAR },
	{ name: 'TOM', note: '24', envelope: 'F3/0/0', pitches: [41, 43, 45, 47, 48, 50], advice: TUNE_BY_EAR },
	HAT
];

const drumFor = (pitch: number): Drum => DRUMS.find(({ pitches }) => pitches.includes(pitch)) ?? HAT;

const emptyRows = (rowCount: number): EditableRow[] => Array.from({ length: rowCount }, () => ({}));

/** The notes that start on each row, from the first row on. Of two equal pitches on a row, the longer one stays. */
const groupByRow = (notes: readonly PlacedNote[]): (readonly [number, PlacedNote[]])[] => {
	const byRow = new Map<number, Map<number, PlacedNote>>();
	for (const note of notes) {
		const pitches = byRow.get(note.row) ?? new Map<number, PlacedNote>();
		byRow.set(note.row, pitches);
		const same = pitches.get(note.pitch);
		if (!same || same.endRow < note.endRow) pitches.set(note.pitch, note);
	}
	return [...byRow]
		.sort(([one], [two]) => one - two)
		.map(([row, pitches]) => [row, [...pitches.values()].sort((one, two) => one.pitch - two.pitch)]);
};

/** The notes a channel plays of those that start together, the base note first. `group` is sorted by pitch. */
const pickNotes = (group: readonly PlacedNote[], overlap: Overlap): readonly PlacedNote[] => {
	if (overlap === 'top') return group.slice(-1);
	if (overlap === 'lowest') return group.slice(0, 1);
	const lowest = group[0]?.pitch ?? 0;
	return group.slice(0, CHORD_NOTES).filter(({ pitch }) => pitch - lowest <= WIDEST_CHORD);
};

const moveIntoRange = (pitch: number): number => {
	if (pitch < LOWEST_PITCH) return pitch + Math.ceil((LOWEST_PITCH - pitch) / 12) * 12;
	return pitch > HIGHEST_PITCH ? pitch - Math.ceil((pitch - HIGHEST_PITCH) / 12) * 12 : pitch;
};

/** Writes the notes of a pulse or wave channel, and adds its instrument to `instruments`. */
export const writePitchedRows = (
	channel: PitchedChannel,
	notes: readonly PlacedNote[],
	rowCount: number,
	{ overlap, transpose }: { readonly overlap: Overlap; readonly transpose: number },
	instruments: Instrument[]
): ChannelRows => {
	const rows = emptyRows(rowCount);
	const noteEnds = new Map<number, number>();
	const instrument = instruments.push(PITCHED_INSTRUMENTS[channel]) - 1;
	const lift = transpose + (channel === 'WAV' ? WAVE_LIFT : 0);
	let notesFitted = 0;
	let notesMoved = 0;
	let notesShiftedByOctaves = 0;
	let chordIsOn = false;
	for (const [row, group] of groupByRow(notes)) {
		const picked = pickNotes(group, overlap);
		const base = (picked[0]?.pitch ?? 0) + lift;
		const pitch = moveIntoRange(base);
		const cell: EditableRow = { note: noteName(pitch), pitch, instrument };
		if (picked.length > 1) {
			// With two notes the second digit stays 0: C70 plays 0, 7 in turn, where C07 would play 0, 0, 7.
			const digits = picked.slice(1).map((note) => toHex(note.pitch + lift - base, 1));
			cell.command = `C${digits.join('').padEnd(2, '0')}`;
			chordIsOn = true;
		} else if (chordIsOn) {
			cell.command = 'C00';
			chordIsOn = false;
		}
		rows[row] = cell;
		noteEnds.set(row, Math.max(...picked.map(({ endRow }) => endRow)));
		notesFitted += picked.length;
		notesMoved += picked.filter(({ moved }) => moved).length;
		if (pitch !== base) notesShiftedByOctaves += picked.length;
	}
	return { rows, noteEnds, counts: { notesFitted, notesMoved, notesShiftedByOctaves } };
};

/** Writes the drums on the noise channel, and adds an instrument to `instruments` for each drum at its first hit. */
export const writeDrumRows = (
	notes: readonly PlacedNote[],
	rowCount: number,
	instruments: Instrument[]
): ChannelRows => {
	const rows = emptyRows(rowCount);
	const numbers = new Map<Drum, number>();
	let notesFitted = 0;
	let notesMoved = 0;
	for (const [row, group] of groupByRow(notes)) {
		const hits = group.map((note) => ({ note, drum: drumFor(note.pitch) }));
		const hit = hits.reduce((best, each) => (DRUMS.indexOf(each.drum) < DRUMS.indexOf(best.drum) ? each : best));
		const { name, note, envelope, advice } = hit.drum;
		let instrument = numbers.get(hit.drum);
		if (instrument === undefined) {
			const fields = [
				{ label: 'TYPE', value: 'NOISE' },
				{ label: 'ENV.', value: envelope }
			];
			instrument = instruments.push({ channel: 'NOI', name, fields, advice }) - 1;
			numbers.set(hit.drum, instrument);
		}
		rows[row] = { note, instrument };
		notesFitted++;
		if (hit.note.moved) notesMoved++;
	}
	return { rows, noteEnds: new Map(), counts: { notesFitted, notesMoved, notesShiftedByOctaves: 0 } };
};

/** Writes each tempo change in the first channel whose command column is free on its row. Returns how many found none. */
export const writeTempos = (
	channels: ReadonlyMap<Channel, ChannelRows>,
	tempoRows: ReadonlyMap<number, number>
): number => {
	let leftOut = 0;
	for (const [row, bpm] of tempoRows) {
		const cell = [...channels.values()].map(({ rows }) => rows[row]).find((each) => each && !each.command);
		// T28 to TFF is 40 to 255 BPM, and T00 to T27 goes on to 295.
		if (cell) cell.command = `T${toHex(bpm % 256)}`;
		else leftOut++;
	}
	return leftOut;
};

/**
 * Ends each note that stops before the next one starts, on the first row from its end with a free command column.
 * Returns how many found none.
 */
export const writeNoteEnds = ({ rows, noteEnds }: ChannelRows): number => {
	const starts = [...noteEnds.keys()];
	let leftOut = 0;
	for (const [index, start] of starts.entries()) {
		const next = starts[index + 1] ?? rows.length;
		const end = noteEnds.get(start) ?? next;
		if (end >= next) continue;
		const cell = rows.slice(end, next).find(({ command }) => !command);
		if (cell) cell.command = 'K00';
		else leftOut++;
	}
	return leftOut;
};
