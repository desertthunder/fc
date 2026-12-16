import { pitchClass } from './notes';
import { SCALES, type ScaleName } from './scales';
import { type Tuning, TUNINGS } from './shapes';

/** A string and a fret. `string` indexes the tuning's strings, so 0 is the low E string in standard tuning. */
export type FretPlace = { string: number; fret: number };

/** A place in a scale position: the MIDI note it sounds and the finger that frets it, 1 to 4. */
export type PositionPlace = FretPlace & { note: number; finger: number };

/** The CAGED chord form a scale position is built around. */
export type CagedForm = 'E' | 'D' | 'C' | 'A' | 'G';

/** One of the five CAGED positions of a scale. */
export type ScalePosition = {
	form: CagedForm;
	/** Every note of the position from lowest to highest pitch. Each pitch appears once. */
	places: PositionPlace[];
	/** The lowest fret the position uses: where it starts on the neck. */
	lowest: number;
	highest: number;
};

/**
 * The MIDI note at a string and fret.
 *
 * @example noteAt(TUNINGS.guitar, 0, 5) // 45, the A below middle C
 */
export const noteAt = (tuning: Tuning, string: number, fret: number): number => {
	const open = tuning.strings[string];
	if (open === undefined) throw new RangeError(`${tuning.name} has no string ${string}`);
	return open + fret;
};

/**
 * Every place a pitch class is found from fret `from` to fret `to`, both included, string by string.
 *
 * @example placesOf(TUNINGS.guitar, 9, { from: 0, to: 5 }) // A: string 0 fret 5, string 1 fret 0, …
 */
export const placesOf = (
	tuning: Tuning,
	note: number,
	{ from = 0, to = 12 }: { from?: number; to?: number } = {}
): FretPlace[] =>
	tuning.strings.flatMap((open, string) => {
		const first = from + pitchClass(note - open - from);
		const frets = [];
		for (let fret = first; fret <= to; fret += 12) frets.push(fret);
		return frets.map((fret) => ({ string, fret }));
	});

/** Forms in the order their positions climb the neck, starting from the one with the root on the low string. */
const FORMS: readonly CagedForm[] = ['E', 'D', 'C', 'A', 'G'];

const MAJOR_PENTATONIC = SCALES.majorPentatonic.intervals;
const MINOR_PENTATONIC = SCALES.minorPentatonic.intervals;

/** The tuning positions are drawn in. Other tunings keep each string's notes and move them along that string. */
const REFERENCE = TUNINGS.guitar;

/** Pentatonic positions take two notes on each string. */
const PER_STRING = 2;

type Placed = { string: number; note: number; fret: number };

/**
 * The pentatonic shape a position is drawn around, walked up from the low string two notes at a time. `base` is
 * the root on the low string and `start` the pentatonic note the walk starts from.
 *
 * Every CAGED position of a scale sits on the major or minor pentatonic of its root, so these frame the window
 * that the scale's other notes fill.
 */
const frame = (base: number, skeleton: readonly number[], start: number): Placed[] => {
	const size = skeleton.length;
	const opens = REFERENCE.strings;
	const placed: Placed[] = [];
	for (let i = 0; i < opens.length * PER_STRING; i++) {
		const step = start + i;
		const note = base + skeleton[step % size] + 12 * Math.floor(step / size);
		const string = Math.floor(i / PER_STRING);
		placed.push({ string, note, fret: note - opens[string] });
	}
	return placed;
};

/** Fingers for a position, one per fret from a home fret, stretching the first or fourth finger where needed. */
const finger = (placed: readonly Placed[]): number[] => {
	const frets = placed.map((place) => place.fret);
	const [lo, hi] = [Math.min(...frets), Math.max(...frets)];
	const reach = (home: number) => frets.filter((fret) => fret >= home && fret <= home + 3).length;
	const home = hi - lo <= 3 || reach(lo) >= reach(hi - 3) ? lo : hi - 3;
	const fingers = frets.map((fret) => Math.min(4, Math.max(1, fret - home + 1)));
	for (let string = 0; string < REFERENCE.strings.length; string++) {
		const on = placed.flatMap((place, i) => (place.string === string ? [i] : []));
		for (let k = 1; k < on.length; k++) fingers[on[k]] = Math.max(fingers[on[k]], fingers[on[k - 1]] + 1);
		if (on.length) fingers[on[on.length - 1]] = Math.min(4, fingers[on[on.length - 1]]);
		for (let k = on.length - 2; k >= 0; k--) fingers[on[k]] = Math.min(fingers[on[k]], fingers[on[k + 1]] - 1);
	}
	return fingers;
};

/**
 * The scale notes of a position, placed on strings around its pentatonic frame.
 *
 * A note between two frame notes on one string goes on that string. A note between the last frame note of one
 * string and the first of the next goes on whichever string keeps it inside the frame's frets, or on the string
 * holding fewer notes when both do.
 */
const fill = (root: number, scale: readonly number[], framed: readonly Placed[]): Placed[] => {
	const opens = REFERENCE.strings;
	const inScale = (note: number) => scale.includes(pitchClass(note - root));
	const frets = framed.map((place) => place.fret);
	const [lo, hi] = [Math.min(...frets), Math.max(...frets)];
	const outside = (fret: number) => Math.max(0, lo - fret, fret - hi);
	const at = (string: number, note: number): Placed => ({ string, note, fret: note - opens[string] });

	const placed: Placed[] = [];
	const count = (string: number) =>
		new Set(
			[...framed.filter((place) => inScale(place.note)), ...placed]
				.filter((place) => place.string === string)
				.map((place) => place.note)
		).size;

	const lowest = framed[0];
	for (let note = lowest.note - 1; note - opens[0] >= lo; note--) {
		if (inScale(note)) placed.push(at(0, note));
	}
	framed.forEach((place, i) => {
		if (inScale(place.note)) placed.push(place);
		const next = framed[i + 1];
		if (!next) return;
		let string = place.string;
		for (let note = place.note + 1; note < next.note; note++) {
			if (!inScale(note)) continue;
			if (string !== next.string) {
				const [here, there] = [at(string, note), at(next.string, note)];
				const cost = (p: Placed) => outside(p.fret) * 10 + count(p.string);
				if (cost(there) < cost(here)) string = next.string;
			}
			placed.push(at(string, note));
		}
	});
	const highest = framed[framed.length - 1];
	const top = opens.length - 1;
	for (let note = highest.note + 1; note - opens[top] <= hi; note++) {
		if (inScale(note)) placed.push(at(top, note));
	}
	return placed.sort((a, b) => a.note - b.note);
};

/**
 * The five CAGED positions of a scale, from the E form up the neck through D, C, A and G.
 *
 * The first position is the lowest place on the neck where every fret is 0 or more, and each one after it sits
 * higher. Positions are drawn in standard tuning: in another tuning each string keeps the notes it has there,
 * so a string tuned down a tone shows its part two frets higher with the same fingers. The tuning must have six
 * strings.
 *
 * Positions are checked for the major scale and its modes, pentatonic, blues, harmonic minor and melodic minor.
 *
 * @param root Pitch class of the scale's root, 0 (C) to 11 (B).
 * @example scalePositions(TUNINGS.guitar, 9, 'minorPentatonic').map((p) => p.lowest) // [5, 7, 9, 12, 14]
 */
export const scalePositions = (tuning: Tuning, root: number, scale: ScaleName): ScalePosition[] => {
	if (tuning.strings.length !== REFERENCE.strings.length) {
		throw new RangeError(`Scale positions need six strings, and ${tuning.name} has ${tuning.strings.length}`);
	}
	const { intervals } = SCALES[scale];
	const skeleton = intervals.includes(4) && !intervals.includes(3) ? MAJOR_PENTATONIC : MINOR_PENTATONIC;

	const opens = REFERENCE.strings;
	const base = opens[0] + pitchClass(root - opens[0]);
	const drawn = FORMS.map((_, start) => fill(root, intervals, frame(base, skeleton, start)));
	const lowest = Math.min(...drawn[0].map((p) => p.note - tuning.strings[p.string]));
	const lift = lowest < 0 ? 12 * Math.ceil(-lowest / 12) : -12 * Math.floor(lowest / 12);

	return drawn.map((placed, i) => {
		const fingers = finger(placed);
		const places = placed.map((p, k) => {
			const note = p.note + lift;
			return { string: p.string, fret: note - tuning.strings[p.string], note, finger: fingers[k] };
		});
		const frets = places.map((p) => p.fret);
		return { form: FORMS[i], places, lowest: Math.min(...frets), highest: Math.max(...frets) };
	});
};
