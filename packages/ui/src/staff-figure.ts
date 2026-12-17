import { spokenNote } from './lattice';
import type { Accidental } from './staff';

/** Which staff a figure draws: one clef, or both joined as a grand staff. */
export type Clef = 'treble' | 'bass' | 'grand';

/** Notes written in one place on the staff, such as `['C4', 'E4', 'G4']` for a chord, with an optional name under them. */
export type StaffChord = {
	/** Each note as a letter, an optional ♯ or ♭, and the octave in scientific pitch, where middle C is C4. */
	pitches: readonly string[];
	/** Written under the notes, such as "C" or "C major". */
	name?: string;
};

/** A note read from text such as "F♯4". */
export type Pitch = {
	/** As written, such as "F♯". */
	name: string;
	letter: string;
	/** 1 for a sharp, -1 for a flat. */
	alter: number;
	octave: number;
	/** Lines and spaces counted up from C0: one step for each letter. Middle C is step 28. */
	step: number;
};

const LETTERS = 'CDEFGAB';

/** The bottom and top lines of each clef's staff, as steps. */
export const STAFF_LINES: Record<'treble' | 'bass', { bottom: number; top: number }> = {
	treble: { bottom: 30, top: 38 },
	bass: { bottom: 18, top: 26 }
};

/** Middle C, C4, as a step. On a grand staff it sits on a ledger line below the treble staff, between the two. */
export const MIDDLE_C = 28;

/** The order sharps and flats are added to a key signature. */
const SHARP_ORDER = 'FCGDAEB';
const FLAT_ORDER = 'BEADGCF';

/**
 * Where each sharp and flat of a key signature sits on the treble staff, in order, as steps: sharps from F5 down to
 * B4, flats from B4 down to F4, each kept inside the staff. The bass staff writes them two octaves lower.
 */
const TREBLE_SHARPS = [38, 35, 39, 36, 33, 37, 34];
const TREBLE_FLATS = [34, 37, 33, 36, 32, 35, 31];
/** Two octaves, in steps. */
const BASS_OFFSET = 14;

/** Reads a note such as "B♭3". Undefined for anything else, including a double sharp or an octave past 8. */
export const parsePitch = (text: string): Pitch | undefined => {
	const match = /^([A-G])([♯♭]?)(\d)$/u.exec(text);
	if (!match) return undefined;
	const [, letter, sign, digit] = match;
	const octave = Number(digit);
	if (octave > 8) return undefined;
	const alter = sign === '♯' ? 1 : sign === '♭' ? -1 : 0;
	return { name: letter + sign, letter, alter, octave, step: LETTERS.indexOf(letter) + 7 * octave };
};

/** The staves a clef draws, from the top. */
export const stavesOf = (clef: Clef): ('treble' | 'bass')[] => (clef === 'grand' ? ['treble', 'bass'] : [clef]);

/** Whether a key signature is a whole number of sharps (above 0) or flats (below 0), at most seven. */
export const isKey = (key: number): boolean => Number.isInteger(key) && Math.abs(key) <= 7;

/** The letters a key signature sharpens or flattens, in the order they are written. */
export const keyLetters = (key: number): string[] => [...(key >= 0 ? SHARP_ORDER : FLAT_ORDER).slice(0, Math.abs(key))];

/** The steps of a key signature's signs on one staff, in the order they are written. */
export const keySteps = (key: number, staff: 'treble' | 'bass'): number[] => {
	const steps = (key >= 0 ? TREBLE_SHARPS : TREBLE_FLATS).slice(0, Math.abs(key));
	return staff === 'treble' ? steps : steps.map((step) => step - BASS_OFFSET);
};

/** The sign a note needs in front of it: none when the key signature already gives its letter that sharp or flat. */
export const accidentalIn = (pitch: Pick<Pitch, 'letter' | 'alter'>, key: number): Accidental | undefined => {
	const inKey = keyLetters(key).includes(pitch.letter) ? Math.sign(key) : 0;
	if (pitch.alter === inKey) return undefined;
	return pitch.alter === 1 ? '♯' : pitch.alter === -1 ? '♭' : '♮';
};

/** The staff a note is written on. A grand staff puts middle C and above on the treble staff, the rest on the bass. */
export const staffFor = (step: number, clef: Clef): 'treble' | 'bass' =>
	clef === 'grand' ? (step >= MIDDLE_C ? 'treble' : 'bass') : clef;

/** The ledger lines a note needs on its staff, as steps, counted out from the staff. */
export const ledgerLines = (step: number, staff: 'treble' | 'bass'): number[] => {
	const { bottom, top } = STAFF_LINES[staff];
	const lines: number[] = [];
	for (let line = bottom - 2; line >= step; line -= 2) lines.push(line);
	for (let line = top + 2; line <= step; line += 2) lines.push(line);
	return lines;
};

const listed = (words: readonly string[]): string =>
	words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

const CLEF_WORDS: Record<Clef, string> = {
	treble: 'Treble clef',
	bass: 'Bass clef',
	grand: 'Grand staff, treble clef above bass clef'
};

/** A key signature as said, such as "2 sharps, F sharp and C sharp" or "no sharps or flats". */
export const describeKey = (key: number): string => {
	if (key === 0) return 'no sharps or flats';
	const count = Math.abs(key);
	const sign = key > 0 ? 'sharp' : 'flat';
	const names = keyLetters(key).map((letter) => `${letter} ${sign}`);
	return `${count} ${sign}${count === 1 ? '' : 's'}, ${listed(names)}`;
};

/**
 * A staff figure read as text: the clef, the key signature, then each note or chord from left to right with its
 * name, such as "Treble clef, 1 sharp, F sharp. Notes: G 4; D 4, G 4 and B 4 together, named G major."
 */
export const describeStaffFigure = (clef: Clef, key: number, chords: readonly StaffChord[]): string => {
	const notes = chords.map(({ pitches, name }) => {
		const read = pitches.flatMap((text) => {
			const pitch = parsePitch(text);
			return pitch ? [pitch] : [];
		});
		const said = read.sort((a, b) => a.step - b.step).map((pitch) => `${spokenNote(pitch.name)} ${pitch.octave}`);
		const together = said.length > 1 ? `${listed(said)} together` : said.join('');
		/** A single note named by its own letter, such as G4 named "G", says the name once. */
		const repeats = read.length === 1 && name === read[0].name;
		return name && !repeats ? `${together}, named ${spokenNote(name)}` : together;
	});
	const head = `${CLEF_WORDS[clef]}, ${describeKey(key)}.`;
	return notes.length === 0 ? `${head} No notes.` : `${head} Notes: ${notes.join('; ')}.`;
};
