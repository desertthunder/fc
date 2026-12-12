import {
	type LatticeTriangle,
	latticeTriad,
	type NeighborMove,
	neighborMove,
	type Triad,
	voiceProgression
} from '@fc/theory';

/** The most chords a path holds, one per bar. */
export const MAX_CHORDS = 8;

/** The chords picked on the lattice, in the order they play. */
export type Path = readonly LatticeTriangle[];

/** The path with a chord added at the end, or the same path when it is already full. */
export const addChord = (path: Path, triangle: LatticeTriangle): Path =>
	path.length >= MAX_CHORDS ? path : [...path, { ...triangle }];

/** The path without the chord at `index`. */
export const removeChord = (path: Path, index: number): Path => path.filter((_, i) => i !== index);

/**
 * The triad of each chord.
 *
 * @param origin Pitch class at the lattice's `(0, 0)`.
 */
export const pathTriads = (path: Path, origin = 0): Triad[] => path.map((triangle) => latticeTriad(triangle, origin));

/**
 * MIDI notes of each chord, lowest first: the first in root position and each after it in the inversion nearest the
 * one before, so the chords stay in one register.
 */
export const voicePath = (path: Path, origin = 0): number[][] => voiceProgression(pathTriads(path, origin));

/** The neighbor move into each chord from the one before. The first chord, and any jump, give `null`. */
export const pathMoves = (path: Path, origin = 0): (NeighborMove | null)[] =>
	pathTriads(path, origin).map((triad, i, triads) => (i === 0 ? null : neighborMove(triads[i - 1], triad)));
