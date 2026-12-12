import type { Chord } from './chords';
import { pitchClass } from './notes';

/**
 * A node of the Tonnetz.
 *
 * One step in `q` is a fifth up, drawn to the right. One step in `r` is a major third up, drawn up and to the right.
 * So a step of `q + 1, r - 1`, down and to the right, is a minor third up.
 */
export type LatticePoint = { q: number; r: number };

/**
 * A triangle of the Tonnetz, named by its lower left node.
 *
 * A triangle that points up has the nodes `(q, r)`, `(q + 1, r)` and `(q, r + 1)`. One that points down has
 * `(q + 1, r)`, `(q, r + 1)` and `(q + 1, r + 1)`.
 */
export type LatticeTriangle = { q: number; r: number; up: boolean };

/** A major or minor triad, in the shape `voiceChord` and `chordSymbol` take. */
export type Triad = Pick<Chord, 'root' | 'quality' | 'intervals' | 'pitchClasses'> & { quality: '' | 'm' };

/** Semitones for one step along each axis. */
const FIFTH = 7;
const MAJOR_THIRD = 4;

/**
 * Pitch class at a node.
 *
 * @param origin Pitch class at `(0, 0)`.
 * @example latticePitchClass({ q: 1, r: 0 }) // 7, G
 */
export const latticePitchClass = ({ q, r }: LatticePoint, origin = 0): number =>
	pitchClass(origin + FIFTH * q + MAJOR_THIRD * r);

/** The three nodes of a triangle, as described on `LatticeTriangle`. */
export const triangleNodes = ({ q, r, up }: LatticeTriangle): [LatticePoint, LatticePoint, LatticePoint] =>
	up
		? [
				{ q, r },
				{ q: q + 1, r },
				{ q, r: r + 1 }
			]
		: [
				{ q: q + 1, r },
				{ q, r: r + 1 },
				{ q: q + 1, r: r + 1 }
			];

const triad = (root: number, quality: '' | 'm'): Triad => {
	const intervals = [0, quality === 'm' ? 3 : 4, 7];
	return { root, quality, intervals, pitchClasses: intervals.map((interval) => pitchClass(root + interval)) };
};

/**
 * The triad of a triangle: major when it points up, rooted on its lower left node, and minor when it points down,
 * rooted on its upper left node.
 *
 * @param origin Pitch class at `(0, 0)`.
 * @example latticeTriad({ q: 0, r: 0, up: false }).pitchClasses // [4, 7, 11], E minor
 */
export const latticeTriad = ({ q, r, up }: LatticeTriangle, origin = 0): Triad =>
	up ? triad(latticePitchClass({ q, r }, origin), '') : triad(latticePitchClass({ q, r: r + 1 }, origin), 'm');
