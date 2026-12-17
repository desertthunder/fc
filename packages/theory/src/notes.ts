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

const LETTERS = 'CDEFGAB';
/** The pitch class of each natural note, in the order of `LETTERS`. */
const NATURALS = [0, 2, 4, 5, 7, 9, 11];
const SIGNS: Readonly<Record<number, string>> = { [-2]: '𝄫', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪' };
const ALTERS: Readonly<Record<string, number>> = { '𝄫': -2, '♭': -1, '': 0, '♯': 1, '𝄪': 2 };

/** A note name read into its letter and how far a sign moves it, such as F♯ into F and 1. */
export const readNote = (name: string): { letter: string; alter: number } | undefined => {
	const match = /^([A-G])(𝄫|♭|♯|𝄪)?$/u.exec(name);
	if (!match) return undefined;
	return { letter: match[1], alter: ALTERS[match[2] ?? ''] };
};

/** The pitch class a note name sounds, such as 6 for F♯ and G♭. Throws on a name it cannot read. */
export const namePitchClass = (name: string): number => {
	const note = readNote(name);
	if (!note) throw new Error(`Not a note name: ${name}`);
	return pitchClass(NATURALS[LETTERS.indexOf(note.letter)] + note.alter);
};

/**
 * The name a pitch class takes on a given letter, such as E♯ for 5 on E. Undefined when it needs more than two
 * sharps or flats.
 */
export const nameOnLetter = (letter: string, pc: number): string | undefined => {
	const natural = NATURALS[LETTERS.indexOf(letter)];
	const alter = ((pitchClass(pc - natural) + 6) % 12) - 6;
	return Math.abs(alter) <= 2 ? letter + SIGNS[alter] : undefined;
};

/**
 * The note an interval above another, spelled by counting letters: `letters` is the interval's number less one, so a
 * third is 2 and an octave 7. A minor third above E is G, and above C♯ it is E, never F♭.
 *
 * @example noteAbove('D♭', 8, 5) // 'B𝄫'
 */
export const noteAbove = (lower: string, semitones: number, letters: number): string => {
	const note = readNote(lower);
	if (!note) throw new Error(`Not a note name: ${lower}`);
	const letter = LETTERS[(LETTERS.indexOf(note.letter) + letters) % 7];
	const name = nameOnLetter(letter, namePitchClass(lower) + semitones);
	if (!name) throw new Error(`${semitones} half steps over ${letters} letters above ${lower} cannot be spelled`);
	return name;
};

/**
 * A seven-note scale spelled with each letter once, starting on its root's letter, so F♯ major has E♯ and E♭ minor
 * has C♭. Unlike `noteNames` it never needs to pick between sharps and flats.
 *
 * @example spellScale('F♯', [0, 2, 4, 5, 7, 9, 11]) // ['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯']
 */
export const spellScale = (root: string, intervals: readonly number[]): string[] => {
	if (intervals.length !== 7) throw new Error('spellScale spells seven-note scales');
	return intervals.map((semitones, index) => noteAbove(root, semitones, index));
};

/**
 * The major key with a key signature of so many sharps (above 0) or flats (below 0), from C♭ with seven flats to C♯
 * with seven sharps. Each sharp is a fifth up from C, each flat a fifth down.
 */
export const majorKeyOf = (signature: number): string => {
	if (!Number.isInteger(signature) || Math.abs(signature) > 7) throw new Error(`No key has ${signature} sharps`);
	let key = 'C';
	for (let step = 0; step < Math.abs(signature); step++)
		key = signature > 0 ? noteAbove(key, 7, 4) : noteAbove(key, 5, 3);
	return key;
};

/** The relative minor of a major key, a minor third below it on the letter two below, such as C♯ for E. */
export const relativeMinor = (major: string): string => noteAbove(major, 9, 5);
