import { type ChordQuality, chordIntervals } from './chords';
import { pitchClass } from './notes';

export type StringedInstrument = 'guitar' | 'ukulele';

/** How an instrument's open strings are tuned. */
export type Tuning = {
	name: string;
	/**
	 * MIDI note of each open string, in the order they are numbered here: from the string nearest the player's
	 * face to the one nearest the floor. On a guitar that is low E to high E. On a ukulele the first string, G, is
	 * tuned above the next two.
	 */
	strings: readonly number[];
};

export const TUNINGS: Readonly<Record<StringedInstrument, Tuning>> = {
	guitar: { name: 'Standard', strings: [40, 45, 50, 55, 59, 64] },
	ukulele: { name: 'Standard', strings: [67, 60, 64, 69] }
};

/** One way to hold a chord. */
export type ChordShape = {
	/** The fret for each string, in the tuning's order. 0 is an open string and `null` a string that is not played. */
	frets: (number | null)[];
	/** The finger on each string: 1 is the index finger and 4 the little finger. 0 where no finger is needed. */
	fingers: number[];
	/** One finger laid across several strings, from string `from` to string `to`. */
	barre?: { fret: number; from: number; to: number };
	/** The fret a diagram of the shape starts at. 1 means the nut is at the top. */
	base: number;
};

/** A diagram shows this many frets, so shapes that fit are drawn from the nut. */
const DIAGRAM_FRETS = 4;
/** A barre is only used when the chord needs at least this many fretted strings. Below that, fingers do. */
const BARRE_FROM = 4;

/**
 * Work out the fingers for a set of frets.
 *
 * Fingers go on in order of fret, then of string. When four or more strings are fretted and the lowest fret is
 * held on two or more of them with no open or unplayed string between, the first finger lies across as a barre.
 *
 * @example fingerShape([null, 3, 2, 0, 1, 0]).fingers // [0, 3, 2, 0, 1, 0]
 */
export const fingerShape = (frets: readonly (number | null)[]): ChordShape => {
	const fretted = frets.flatMap((fret, string) => (fret ? [{ fret, string }] : []));
	const fingers = frets.map(() => 0);
	const highest = Math.max(0, ...fretted.map((note) => note.fret));
	const lowest = Math.min(...fretted.map((note) => note.fret));
	const base = highest <= DIAGRAM_FRETS ? 1 : lowest;
	if (!fretted.length) return { frets: [...frets], fingers, base: 1 };

	const atLowest = fretted.filter((note) => note.fret === lowest).map((note) => note.string);
	const [from, to] = [atLowest[0], atLowest[atLowest.length - 1]];
	const clear = frets.slice(from, to + 1).every((fret) => fret !== null && fret !== 0);
	const barre = fretted.length >= BARRE_FROM && atLowest.length >= 2 && clear ? { fret: lowest, from, to } : undefined;

	let finger = 1;
	if (barre) {
		for (const string of atLowest) fingers[string] = 1;
		finger = 2;
	}
	const rest = fretted
		.filter((note) => !barre || note.fret !== lowest)
		.sort((a, b) => a.fret - b.fret || a.string - b.string);
	for (const note of rest) fingers[note.string] = finger++;
	return { frets: [...frets], fingers, ...(barre ? { barre } : {}), base };
};

/** How many fingers a shape takes. More than four cannot be played. */
const fingersUsed = (shape: ChordShape): number => Math.max(0, ...shape.fingers);

/** The MIDI notes a shape sounds on a tuning, string by string, leaving out strings that are not played. */
export const shapeNotes = (tuning: Tuning, shape: ChordShape): number[] =>
	shape.frets.flatMap((fret, string) => (fret === null ? [] : [tuning.strings[string] + fret]));

const X = null;

/** Guitar shapes people learn first, where they differ from what the movable forms below would give. */
const GUITAR_OPEN: Readonly<Record<string, readonly (number | null)[]>> = {
	'0:': [X, 3, 2, 0, 1, 0],
	'0:7': [X, 3, 2, 3, 1, 0],
	'0:maj7': [X, 3, 2, 0, 0, 0],
	'7:': [3, 2, 0, 0, 0, 3],
	'7:7': [3, 2, 0, 0, 0, 1],
	'7:maj7': [3, 2, 0, 0, 0, 2],
	'11:7': [X, 2, 1, 2, 0, 2],
	'5:maj7': [X, X, 3, 2, 1, 0],
	'4:aug': [0, 3, 2, 1, 1, 0],
	'7:aug': [3, 2, 1, 0, 0, 3],
	'9:aug': [X, 0, 3, 2, 2, 1]
};

/**
 * A guitar shape that keeps its outline as it moves up the neck. `frets` are counted from wherever the shape
 * sits, and `root` is the string that carries the root. At the nut the zeros are open strings.
 */
type Form = { root: number; frets: readonly (number | null)[] };

/** The movable forms for each quality, named for the open chord each one comes from. */
const GUITAR_FORMS: Readonly<Record<ChordQuality, readonly Form[]>> = {
	'': [
		{ root: 0, frets: [0, 2, 2, 1, 0, 0] },
		{ root: 1, frets: [X, 0, 2, 2, 2, 0] },
		{ root: 2, frets: [X, X, 0, 2, 3, 2] }
	],
	m: [
		{ root: 0, frets: [0, 2, 2, 0, 0, 0] },
		{ root: 1, frets: [X, 0, 2, 2, 1, 0] },
		{ root: 2, frets: [X, X, 0, 2, 3, 1] }
	],
	dim: [
		{ root: 0, frets: [0, 1, 2, 0, X, X] },
		{ root: 1, frets: [X, 0, 1, 2, 1, X] }
	],
	aug: [
		{ root: 1, frets: [X, 2, 1, 0, 0, X] },
		{ root: 2, frets: [X, X, 2, 1, 1, 0] }
	],
	maj7: [
		{ root: 0, frets: [0, 2, 1, 1, 0, 0] },
		{ root: 1, frets: [X, 0, 2, 1, 2, 0] },
		{ root: 2, frets: [X, X, 0, 2, 2, 2] }
	],
	'7': [
		{ root: 0, frets: [0, 2, 0, 1, 0, 0] },
		{ root: 1, frets: [X, 0, 2, 0, 2, 0] },
		{ root: 2, frets: [X, X, 0, 2, 1, 2] }
	],
	m7: [
		{ root: 0, frets: [0, 2, 0, 0, 0, 0] },
		{ root: 1, frets: [X, 0, 2, 0, 1, 0] },
		{ root: 2, frets: [X, X, 0, 2, 1, 1] }
	],
	m7b5: [
		{ root: 0, frets: [1, X, 1, 1, 0, X] },
		{ root: 1, frets: [X, 0, 1, 0, 1, X] }
	],
	dim7: [
		{ root: 1, frets: [X, 1, 2, 0, 2, X] },
		{ root: 2, frets: [X, X, 0, 1, 0, 1] }
	],
	mMaj7: [
		{ root: 0, frets: [0, 2, 1, 0, 0, 0] },
		{ root: 1, frets: [X, 0, 2, 1, 1, 0] }
	],
	'maj7#5': [
		{ root: 1, frets: [X, 0, 3, 1, 2, X] },
		{ root: 2, frets: [X, X, 0, 3, 2, 2] }
	],
	'7#5': [
		{ root: 1, frets: [X, 0, 3, 0, 2, 1] },
		{ root: 2, frets: [X, X, 0, 3, 1, 2] }
	]
};

/** The guitar shape for a chord: a familiar open shape if there is one, otherwise the lowest movable form. */
const guitarShape = (root: number, quality: ChordQuality): ChordShape => {
	const open = GUITAR_OPEN[`${root}:${quality}`];
	if (open) return fingerShape(open);
	const strings = TUNINGS.guitar.strings;
	const placed = GUITAR_FORMS[quality].map((form) => {
		const position = pitchClass(root - strings[form.root] - (form.frets[form.root] ?? 0));
		const frets = form.frets.map((fret) => (fret === null ? null : fret + position));
		// Lower on the neck is easier, and a shape that leaves strings out is a little thinner.
		return { frets, cost: position + frets.filter((fret) => fret === null).length };
	});
	placed.sort((a, b) => a.cost - b.cost);
	return fingerShape(placed[0].frets);
};

/** A shape reaches this many frets, counting the one the first finger is on. */
const REACH = 4;
const HIGHEST_POSITION = 12;

/**
 * Find a shape for a set of pitch classes on any tuning, using every string.
 *
 * It tries each position on the neck and keeps the shape that sits lowest and takes the fewest fingers. Every
 * note of the chord must sound and nothing else may. This is how ukulele shapes are found, and it works for
 * tunings that have no hand-written forms.
 *
 * @example solveShape(TUNINGS.ukulele, [0, 4, 7])?.frets // [0, 0, 0, 3]
 */
export const solveShape = (tuning: Tuning, pitchClasses: readonly number[]): ChordShape | null => {
	const wanted = new Set(pitchClasses.map(pitchClass));
	let best: { shape: ChordShape; cost: number } | null = null;

	const consider = (frets: number[]) => {
		const sounded = new Set(frets.map((fret, string) => pitchClass(tuning.strings[string] + fret)));
		if (sounded.size !== wanted.size || [...sounded].some((pc) => !wanted.has(pc))) return;
		const shape = fingerShape(frets);
		const fingers = fingersUsed(shape);
		if (fingers > 4) return;
		const cost = 2 * Math.max(...frets) + frets.reduce((sum, fret) => sum + fret, 0) + fingers;
		if (!best || cost < best.cost) best = { shape, cost };
	};

	for (let position = 1; position <= HIGHEST_POSITION; position++) {
		const choices = [0, ...Array.from({ length: REACH }, (_, i) => position + i)];
		const walk = (frets: number[]) => {
			if (frets.length === tuning.strings.length) return consider(frets);
			for (const fret of choices) walk([...frets, fret]);
		};
		walk([]);
	}
	return (best as { shape: ChordShape } | null)?.shape ?? null;
};

/**
 * The shape to play a chord with on a guitar or ukulele in standard tuning.
 *
 * @param root Pitch class of the chord's root, 0 (C) to 11 (B).
 * @example chordShape('guitar', 9, 'm').frets // [null, 0, 2, 2, 1, 0]
 */
export const chordShape = (instrument: StringedInstrument, root: number, quality: ChordQuality): ChordShape => {
	if (instrument === 'guitar') return guitarShape(pitchClass(root), quality);
	const tones = chordIntervals(quality).map((interval) => root + interval);
	// Every chord here has at most four notes, so four strings can always sound it.
	return solveShape(TUNINGS[instrument], tones) ?? fingerShape(TUNINGS[instrument].strings.map(() => 0));
};
