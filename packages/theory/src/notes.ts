/** Pitch class names spelled with sharps, indexed 0 (C) to 11 (B). */
export const NOTE_NAMES_SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const;

/** Pitch class names spelled with flats, indexed 0 (C) to 11 (B). */
export const NOTE_NAMES_FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] as const;

/** The usual name of each key, indexed by the pitch class of its root. */
export const KEY_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'] as const;

export type NoteNames = readonly string[];

/** Roots that read better with flats when both spellings work equally well. */
const FLAT_ROOTS = [1, 3, 5, 8, 10];

/** Wrap any integer onto a pitch class, 0 to 11. */
export const pitchClass = (n: number): number => ((n % 12) + 12) % 12;

/**
 * Pick sharp or flat note names for a scale so that each letter is used once.
 *
 * Pass the seven-note parent scale for pentatonic and blues scales.
 *
 * @example noteNames(5, [0, 2, 4, 5, 7, 9, 11])[10] // 'B♭'
 */
export const noteNames = (root: number, intervals: readonly number[]): NoteNames => {
	const pcs = intervals.map((i) => pitchClass(root + i));
	const usesEachLetterOnce = (names: NoteNames) => new Set(pcs.map((pc) => names[pc][0])).size === pcs.length;
	const sharp = usesEachLetterOnce(NOTE_NAMES_SHARP);
	const flat = usesEachLetterOnce(NOTE_NAMES_FLAT);
	if (sharp && !flat) return NOTE_NAMES_SHARP;
	if (flat && !sharp) return NOTE_NAMES_FLAT;
	return FLAT_ROOTS.includes(pitchClass(root)) ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
};
