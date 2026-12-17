import { type ChordQuality, chordIntervals } from './chords';
import type { CagedForm } from './fretboard';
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

/** A guitar tuning other than standard. Each is a key of `TUNINGS`. */
export type GuitarTuningName = 'dropD';

/** Each instrument's standard tuning, under the instrument's name, and the other guitar tunings. */
export const TUNINGS: Readonly<Record<StringedInstrument | GuitarTuningName, Tuning>> = {
	guitar: { name: 'Standard', strings: [40, 45, 50, 55, 59, 64] },
	ukulele: { name: 'Standard', strings: [67, 60, 64, 69] },
	/** The sixth string a whole step down, from E to D. */
	dropD: { name: 'Drop D', strings: [38, 45, 50, 55, 59, 64] }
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
	/** The open chord a guitar shape is moved up from, in the CAGED system. Missing for shapes outside it. */
	form?: CagedForm;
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
	'9:aug': [X, 0, 3, 2, 2, 1],
	'0:add9': [X, 3, 2, 0, 3, 3],
	'7:6': [3, 2, 0, 0, 0, 0],
	'2:5': [X, X, 0, 2, 3, X]
};

/**
 * A guitar shape that keeps its outline as it moves up the neck. `frets` are counted from wherever the shape
 * sits, and `root` is the string that carries the root. At the nut the zeros are open strings.
 */
type Form = {
	name?: CagedForm;
	root: number;
	frets: readonly (number | null)[];
	/** Fingers for the moved shape, where they differ from what `fingerShape` would give. */
	fingers?: readonly number[];
};

/**
 * The movable forms for each quality, in CAGED order. A form is left out where moving it up the neck would
 * take more than four fingers or a stretch past four frets.
 */
const GUITAR_FORMS: Readonly<Record<ChordQuality, readonly Form[]>> = {
	'': [
		{ name: 'C', root: 1, frets: [X, 3, 2, 0, 1, 0] },
		{ name: 'A', root: 1, frets: [X, 0, 2, 2, 2, 0] },
		{ name: 'G', root: 0, frets: [3, 2, 0, 0, 0, 3] },
		{ name: 'E', root: 0, frets: [0, 2, 2, 1, 0, 0] },
		{ name: 'D', root: 2, frets: [X, X, 0, 2, 3, 2] }
	],
	m: [
		{ name: 'C', root: 1, frets: [X, 3, 1, 0, 1, X] },
		{ name: 'A', root: 1, frets: [X, 0, 2, 2, 1, 0] },
		{ name: 'G', root: 0, frets: [3, 1, 0, 0, 3, X] },
		{ name: 'E', root: 0, frets: [0, 2, 2, 0, 0, 0] },
		{ name: 'D', root: 2, frets: [X, X, 0, 2, 3, 1] }
	],
	dim: [
		{ name: 'E', root: 0, frets: [0, 1, 2, 0, X, X] },
		{ name: 'A', root: 1, frets: [X, 0, 1, 2, 1, X] }
	],
	aug: [
		{ name: 'A', root: 1, frets: [X, 2, 1, 0, 0, X] },
		{ name: 'D', root: 2, frets: [X, X, 2, 1, 1, 0] }
	],
	sus2: [
		{ name: 'C', root: 1, frets: [X, 3, 0, 0, 1, 3] },
		{ name: 'A', root: 1, frets: [X, 0, 2, 2, 0, 0] },
		{ name: 'D', root: 2, frets: [X, X, 0, 2, 3, 0] }
	],
	sus4: [
		{ name: 'A', root: 1, frets: [X, 0, 2, 2, 3, 0] },
		{ name: 'E', root: 0, frets: [0, 2, 2, 2, 0, 0] },
		{ name: 'D', root: 2, frets: [X, X, 0, 2, 3, 3] }
	],
	'5': [
		{ root: 0, frets: [0, 2, X, X, X, X], fingers: [1, 3, 0, 0, 0, 0] },
		{ root: 0, frets: [0, 2, 2, X, X, X], fingers: [1, 3, 4, 0, 0, 0] },
		{ root: 1, frets: [X, 0, 2, X, X, X], fingers: [0, 1, 3, 0, 0, 0] },
		{ root: 1, frets: [X, 0, 2, 2, X, X], fingers: [0, 1, 3, 4, 0, 0] }
	],
	maj7: [
		{ name: 'C', root: 1, frets: [X, 3, 2, 0, 0, 0] },
		{ name: 'A', root: 1, frets: [X, 0, 2, 1, 2, 0] },
		{ name: 'G', root: 0, frets: [3, 2, 0, 0, 0, 2] },
		{ name: 'E', root: 0, frets: [0, 2, 1, 1, 0, 0] },
		{ name: 'D', root: 2, frets: [X, X, 0, 2, 2, 2] }
	],
	'7': [
		{ name: 'C', root: 1, frets: [X, 3, 2, 3, 1, X] },
		{ name: 'A', root: 1, frets: [X, 0, 2, 0, 2, 0] },
		{ name: 'G', root: 0, frets: [3, 2, 0, 0, 0, 1] },
		{ name: 'E', root: 0, frets: [0, 2, 0, 1, 0, 0] },
		{ name: 'D', root: 2, frets: [X, X, 0, 2, 1, 2] }
	],
	m7: [
		{ name: 'C', root: 1, frets: [X, 3, 1, 3, 1, 3] },
		{ name: 'A', root: 1, frets: [X, 0, 2, 0, 1, 0] },
		{ name: 'E', root: 0, frets: [0, 2, 0, 0, 0, 0] },
		{ name: 'D', root: 2, frets: [X, X, 0, 2, 1, 1] }
	],
	m7b5: [
		{ name: 'E', root: 0, frets: [1, X, 1, 1, 0, X] },
		{ name: 'A', root: 1, frets: [X, 0, 1, 0, 1, X] }
	],
	dim7: [
		{ name: 'A', root: 1, frets: [X, 1, 2, 0, 2, X] },
		{ name: 'D', root: 2, frets: [X, X, 0, 1, 0, 1] }
	],
	mMaj7: [
		{ name: 'A', root: 1, frets: [X, 0, 2, 1, 1, 0] },
		{ name: 'E', root: 0, frets: [0, 2, 1, 0, 0, 0] }
	],
	'maj7#5': [
		{ name: 'A', root: 1, frets: [X, 0, 3, 1, 2, X] },
		{ name: 'D', root: 2, frets: [X, X, 0, 3, 2, 2] }
	],
	'7#5': [
		{ name: 'A', root: 1, frets: [X, 0, 3, 0, 2, 1] },
		{ name: 'D', root: 2, frets: [X, X, 0, 3, 1, 2] }
	],
	'6': [
		{ name: 'A', root: 1, frets: [X, 0, X, 2, 2, 2] },
		{ name: 'G', root: 0, frets: [3, 2, 0, 0, 0, 0] },
		{ name: 'E', root: 0, frets: [0, 2, X, 1, 2, X] },
		{ name: 'D', root: 2, frets: [X, X, 0, 2, 0, 2] }
	],
	add9: [
		{ name: 'C', root: 1, frets: [X, 3, 2, 0, 3, X] },
		{ name: 'G', root: 0, frets: [3, 0, 0, 2, 0, 3] }
	],
	// TODO: guitar shapes for the ninths, the eleventh, the thirteenth and the seventh sus4.
	'9': [],
	maj9: [],
	m9: [],
	'11': [],
	'13': [],
	'7sus4': []
};

/** A form moved so that its root string sounds the chord's root, at the lowest fret that does. */
type Placed = { form: Form; position: number; frets: (number | null)[] };

const place = (form: Form, root: number): Placed => {
	const position = pitchClass(root - TUNINGS.guitar.strings[form.root] - (form.frets[form.root] ?? 0));
	const frets = form.frets.map((fret) => (fret === null ? null : fret + position));
	return { form, position, frets };
};

/** Finger a placed form, and name the form it came from. */
const shapeOf = ({ form, position, frets }: Placed): ChordShape => {
	const shape = fingerShape(frets);
	if (position > 0 && form.fingers) shape.fingers = [...form.fingers];
	return form.name ? { ...shape, form: form.name } : shape;
};

/** The C and G forms are hard to hold as barre chords, so a single shape is taken from them only as a last resort. */
const BARRE_FORMS: readonly (CagedForm | undefined)[] = ['A', 'E', 'D', undefined];

/** The guitar shape for a chord: a familiar open shape if there is one, otherwise the lowest movable form. */
const guitarShape = (root: number, quality: ChordQuality): ChordShape => {
	const open = GUITAR_OPEN[`${root}:${quality}`];
	if (open) return fingerShape(open);
	const forms = GUITAR_FORMS[quality];
	if (forms.length === 0) throw new RangeError(`No guitar shape for ${quality} chords yet`);
	const usual = forms.filter((form) => BARRE_FORMS.includes(form.name));
	const placed = (usual.length ? usual : forms).map((form) => {
		const placed = place(form, root);
		// Lower on the neck is easier, and a shape that leaves strings out is a little thinner.
		return { placed, cost: placed.position + placed.frets.filter((fret) => fret === null).length };
	});
	placed.sort((a, b) => a.cost - b.cost);
	return shapeOf(placed[0].placed);
};

/** The string a shape's lowest note is on. */
const bassString = (frets: readonly (number | null)[]): number => frets.findIndex((fret) => fret !== null);

/**
 * Every guitar shape for a chord, in order up the neck.
 *
 * Each form sits once, at the lowest fret where it sounds the chord. Where a familiar open shape sits at the nut
 * on the same bass string as a form, it takes that form's place; otherwise it comes first.
 */
const guitarShapes = (root: number, quality: ChordQuality): ChordShape[] => {
	const placed = GUITAR_FORMS[quality].map((form) => place(form, root));
	placed.sort((a, b) => a.position - b.position);
	const shapes = placed.map(shapeOf);
	const open = GUITAR_OPEN[`${root}:${quality}`];
	if (!open) return shapes;
	const at = placed.findIndex((one) => one.position === 0 && bassString(one.frets) === bassString(open));
	if (at === -1) return [fingerShape(open), ...shapes];
	const name = placed[at].form.name;
	shapes[at] = name ? { ...fingerShape(open), form: name } : fingerShape(open);
	return shapes;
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
 * A standard-tuning guitar shape moved onto another tuning: each string keeps its notes, so a lowered string is
 * fretted higher by as much as it was lowered. When that takes a fifth finger the lowest string is left out.
 */
const retune = (shape: ChordShape, tuning: Tuning): ChordShape => {
	const frets = shape.frets.map((fret, string) =>
		fret === null ? null : fret + TUNINGS.guitar.strings[string] - tuning.strings[string]
	);
	if (frets.every((fret, string) => fret === shape.frets[string])) return shape;
	const moved = fingerShape(frets);
	return fingersUsed(moved) > 4 ? fingerShape([null, ...frets.slice(1)]) : moved;
};

/**
 * The power chord on a guitar whose sixth string is tuned to the fifth string's note an octave down, as in drop D:
 * one finger across strings 6, 5 and 4 at the same fret, root, fifth and octave.
 */
const droppedPowerChord = (tuning: Tuning, root: number): ChordShape => {
	const fret = pitchClass(root - tuning.strings[0]);
	const frets = [fret, fret, fret, null, null, null];
	if (fret === 0) return { frets, fingers: [0, 0, 0, 0, 0, 0], base: 1 };
	return {
		frets,
		fingers: [1, 1, 1, 0, 0, 0],
		barre: { fret, from: 0, to: 2 },
		base: fret <= DIAGRAM_FRETS ? 1 : fret
	};
};

/** Whether a six-string tuning has its sixth string a fifth under the fifth, so one finger plays a power chord. */
const isDropped = (tuning: Tuning): boolean =>
	tuning.strings.length === 6 &&
	tuning.strings[1] - tuning.strings[0] === 7 &&
	tuning.strings[2] - tuning.strings[1] === 5;

/** A shape that sounds every note of a chord on a tuning, or null where no hand can: a 13 has more notes than a ukulele has strings. */
const solvedShape = (tuning: Tuning, root: number, quality: ChordQuality): ChordShape | null =>
	solveShape(
		tuning,
		chordIntervals(quality).map((interval) => root + interval)
	);

/**
 * The shape to play a chord with on a guitar or ukulele.
 *
 * A guitar in another tuning, such as drop D, plays power chords on the sixth string with one finger, and every
 * other chord in its standard shape with the lowered string fretted to the same notes.
 *
 * @param root Pitch class of the chord's root, 0 (C) to 11 (B).
 * @param tuning Defaults to the instrument's standard tuning.
 * @throws When there is no shape: a guitar chord type with no forms yet, or a chord with more notes than strings.
 * @example chordShape('guitar', 9, 'm').frets // [null, 0, 2, 2, 1, 0]
 * @example chordShape('guitar', 4, '5', TUNINGS.dropD).frets // [2, 2, 2, null, null, null]
 */
export const chordShape = (
	instrument: StringedInstrument,
	root: number,
	quality: ChordQuality,
	tuning: Tuning = TUNINGS[instrument]
): ChordShape => {
	if (instrument === 'guitar') {
		if (tuning.strings.length !== 6)
			throw new RangeError(`A guitar shape needs six strings, not ${tuning.strings.length}`);
		if (quality === '5' && isDropped(tuning)) return droppedPowerChord(tuning, root);
		return retune(guitarShape(pitchClass(root), quality), tuning);
	}
	const shape = solvedShape(tuning, root, quality);
	if (!shape) throw new RangeError(`No ${instrument} shape sounds every note of a ${quality} chord`);
	return shape;
};

/**
 * Every shape to play a chord with, in order up the neck.
 *
 * On a guitar that is each CAGED form the chord has, or each power chord shape. A ukulele gives its one shape. None
 * when there is no shape yet, as for the ninths, elevenths and thirteenths on guitar.
 *
 * @param root Pitch class of the chord's root, 0 (C) to 11 (B).
 * @example chordShapes('guitar', 0, '').map((shape) => shape.form) // ['C', 'A', 'G', 'E', 'D']
 */
export const chordShapes = (instrument: StringedInstrument, root: number, quality: ChordQuality): ChordShape[] => {
	if (instrument === 'guitar') return guitarShapes(pitchClass(root), quality);
	const shape = solvedShape(TUNINGS[instrument], root, quality);
	return shape ? [shape] : [];
};

/**
 * A chord shape with another bass note under it, for a slash chord such as `D/F♯`.
 *
 * The bass goes on the lowest string that can fret it within reach of the shape's other fretted notes, and the strings
 * below it are left out. That string may be one the shape already plays, as in G/B, where the A string's B becomes
 * the lowest note. The shape must still sound every note it did and need no more than four fingers.
 *
 * @param bass Pitch class of the bass note, 0 (C) to 11 (B).
 * @returns The new shape, or null when no string can take the bass.
 * @example slashShape(TUNINGS.guitar, chordShape('guitar', 2, ''), 6)?.frets // [2, null, 0, 2, 3, 2]
 */
export const slashShape = (tuning: Tuning, shape: ChordShape, bass: number): ChordShape | null => {
	const sounded = new Set(shapeNotes(tuning, shape).map(pitchClass));
	const lowestPlayed = shape.frets.findIndex((fret) => fret !== null);
	for (let string = 0; string <= Math.min(lowestPlayed + 1, tuning.strings.length - 1); string++) {
		const fret = pitchClass(bass - tuning.strings[string]);
		const frets = shape.frets.map((old, i) => (i < string ? null : i === string ? fret : old));
		const fretted = frets.filter((one): one is number => one !== null && one > 0);
		if (fretted.length > 0 && Math.max(...fretted) - Math.min(...fretted) >= REACH) continue;
		const next = fingerShape(frets);
		const notes = new Set(shapeNotes(tuning, next).map(pitchClass));
		if (fingersUsed(next) > 4 || [...sounded].some((note) => !notes.has(note))) continue;
		return shape.form ? { ...next, form: shape.form } : next;
	}
	return null;
};
