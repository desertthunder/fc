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

export type NeighborMove = 'parallel' | 'relative' | 'leadingTone';

/** The three neighbor moves, in the order P, R, L. */
export const NEIGHBOR_MOVES: readonly NeighborMove[] = ['parallel', 'relative', 'leadingTone'];

/** The usual one-letter name of each move. */
export const NEIGHBOR_LETTERS: Readonly<Record<NeighborMove, 'P' | 'R' | 'L'>> = {
	parallel: 'P',
	relative: 'R',
	leadingTone: 'L'
};

/**
 * The triangle across one edge, which keeps two notes and moves the third by a semitone or a tone.
 *
 * Parallel keeps the fifth (C to Cm), relative keeps the major third (C to Am) and leading tone keeps the minor third
 * (C to Em). Each move undoes itself.
 */
export const neighbor = ({ q, r, up }: LatticeTriangle, move: NeighborMove): LatticeTriangle => {
	if (up) {
		if (move === 'parallel') return { q, r: r - 1, up: false };
		if (move === 'relative') return { q: q - 1, r, up: false };
		return { q, r, up: false };
	}
	if (move === 'parallel') return { q, r: r + 1, up: true };
	if (move === 'relative') return { q: q + 1, r, up: true };
	return { q, r, up: true };
};

/** The move that takes one triad to another, or `null` when they are not neighbors. */
export const neighborMove = (
	from: Pick<Triad, 'root' | 'quality'>,
	to: Pick<Triad, 'root' | 'quality'>
): NeighborMove | null => {
	if (from.quality === to.quality) return null;
	const [major, minor] = from.quality === '' ? [from, to] : [to, from];
	const offset = pitchClass(minor.root - major.root);
	if (offset === 0) return 'parallel';
	if (offset === 9) return 'relative';
	if (offset === 4) return 'leadingTone';
	return null;
};
