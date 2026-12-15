import { noteAt } from './fretboard';
import type { Tuning } from './shapes';

/** A point where a lightly touched string rings as a harmonic, counted from the fret that stops the string. */
export type HarmonicNode = {
	/** The fret wire a player names it by. A node at `fret` 4 sits just behind that wire, toward the nut. */
	fret: number;
	/** Where the node really is, in frets from the stopped fret. Fret wires are spaced by pitch, so this adds. */
	at: number;
	/** How many equal parts the string rings in. The harmonic is this partial of the stopped note. */
	parts: number;
	/** Whether the node is far enough behind its wire that a player must touch short of it: frets 4 and 9. */
	behind: boolean;
	/** Semitones the harmonic sounds above the stopped note, to the nearest equal-tempered pitch. */
	above: number;
};

/** How many frets above the stopped fret a string is `k / parts` of its length from that fret. */
const position = (parts: number, k: number) => -12 * Math.log2(1 - k / parts);

const node = (fret: number, parts: number, k: number): HarmonicNode => {
	const at = position(parts, k);
	return { fret, at, parts, behind: fret - at > 0.1, above: Math.round(12 * Math.log2(parts)) };
};

/**
 * The nodes a lesson teaches, from the nut up: just behind 4, then 5, 7, just behind 9, 12, 19 and 24. The node
 * at 12 sounds an octave up, 7 and 19 an octave and a fifth, 5 and 24 two octaves, and just behind 4 or 9 two
 * octaves and a major third. That last one is 14 cents flat of the equal-tempered third.
 */
export const HARMONIC_NODES: readonly HarmonicNode[] = [
	node(4, 5, 1),
	node(5, 4, 1),
	node(7, 3, 1),
	node(9, 5, 2),
	node(12, 2, 1),
	node(19, 3, 2),
	node(24, 4, 3)
];

/** The node a player touches `frets` frets above the stopped fret, or undefined when no harmonic rings there. */
export const harmonicNode = (frets: number): HarmonicNode | undefined =>
	HARMONIC_NODES.find((candidate) => candidate.fret === frets);

/**
 * The MIDI note a harmonic sounds. A natural harmonic touches the open string at fret `touch`. An artificial
 * harmonic frets the string at `fretted` and touches it `touch` minus `fretted` frets higher, such as fret 5 and
 * fret 17 for an octave.
 *
 * @example harmonicNote(TUNINGS.guitar, 5, 7) // 83, the B an octave and a fifth above the high E string
 */
export const harmonicNote = (tuning: Tuning, string: number, touch: number, fretted = 0): number => {
	const found = harmonicNode(touch - fretted);
	if (!found) throw new RangeError(`No harmonic rings at fret ${touch} on a string fretted at ${fretted}`);
	return noteAt(tuning, string, fretted) + found.above;
};

/** Where a harmonic's node really is, in frets from the nut: just behind the wire for fret 4 or 9. */
export const harmonicPosition = (touch: number, fretted = 0): number =>
	fretted + (harmonicNode(touch - fretted)?.at ?? touch - fretted);
