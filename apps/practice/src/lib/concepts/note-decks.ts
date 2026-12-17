import {
	KEY_NAMES,
	majorKeyOf,
	nameOnLetter,
	namePitchClass,
	noteAbove,
	readNote,
	relativeMinor,
	SCALES,
	spellScale
} from '@fc/theory';
import { CIRCLE_KEYS, describeKey } from '@fc/ui';
import type { Deck } from './decks';
import { generatedId } from './card-ids';
import type { Card } from './types';

const LETTERS = 'CDEFGAB';

/** A note name as an id writes it, in plain letters: `F#`, `Bb`. */
const idName = (name: string): string => name.replace('♯', '#').replace('♭', 'b');

/** A signature as an id writes it: `0`, `3#` or `2b`. */
const idSignature = (key: number): string => (key === 0 ? '0' : `${Math.abs(key)}${key > 0 ? '#' : 'b'}`);

/** The MIDI note of a name in an octave counted by letter, so B♯4 is C5's key and C♭5 is B4's. */
const midiOf = (name: string, octave: number): number => {
	const note = readNote(name);
	if (!note) throw new Error(`Not a note name: ${name}`);
	return 12 * (octave + 1) + namePitchClass(note.letter) + note.alter;
};

/** The octave of the note `letters` letters above a note in `octave`: it goes up at each C. */
const octaveAbove = (name: string, octave: number, letters: number): number =>
	octave + Math.floor((LETTERS.indexOf(name[0]) + letters) / 7);

/** Sharp or flat counts from seven flats to seven sharps. */
const SIGNATURES = Array.from({ length: 15 }, (_, i) => i - 7);

/** A signature in words, such as "3 sharps" or "no sharps or flats". */
const signatureWords = (key: number): string => describeKey(key).split(',')[0];

/** One interval a card asks about, from a minor second to an octave. */
type Interval = { id: string; name: string; semitones: number; letters: number };

/** The tritone is spelled as an augmented fourth, on the fourth letter up. */
export const INTERVALS: readonly Interval[] = [
	{ id: 'm2', name: 'Minor second', semitones: 1, letters: 1 },
	{ id: 'M2', name: 'Major second', semitones: 2, letters: 1 },
	{ id: 'm3', name: 'Minor third', semitones: 3, letters: 2 },
	{ id: 'M3', name: 'Major third', semitones: 4, letters: 2 },
	{ id: 'P4', name: 'Perfect fourth', semitones: 5, letters: 3 },
	{ id: 'TT', name: 'Tritone (augmented fourth)', semitones: 6, letters: 3 },
	{ id: 'P5', name: 'Perfect fifth', semitones: 7, letters: 4 },
	{ id: 'm6', name: 'Minor sixth', semitones: 8, letters: 5 },
	{ id: 'M6', name: 'Major sixth', semitones: 9, letters: 5 },
	{ id: 'm7', name: 'Minor seventh', semitones: 10, letters: 6 },
	{ id: 'M7', name: 'Major seventh', semitones: 11, letters: 6 },
	{ id: 'P8', name: 'Octave', semitones: 12, letters: 7 }
];

/** Whether a name has at most one sharp or flat, which is all a staff draws. */
const plain = (name: string): boolean => /^[A-G][♯♭]?$/u.test(name);

/**
 * The lower note of an interval card on one pitch class: the key's usual name, or its other spelling when the usual
 * one would put a double sharp or flat on the upper note, as a minor sixth above D♭ would.
 */
export const lowerNote = (pc: number, interval: Interval): string => {
	const usual = KEY_NAMES[pc];
	if (plain(noteAbove(usual, interval.semitones, interval.letters))) return usual;
	const other = [...LETTERS]
		.map((letter) => nameOnLetter(letter, pc))
		.find((name) => name && plain(name) && name !== usual);
	if (!other) throw new Error(`No lower note on ${pc} spells a ${interval.name}`);
	return other;
};

export const INTERVAL_DECK: Deck = {
	id: 'interval',
	cards: (): Card[] =>
		INTERVALS.flatMap((interval) =>
			KEY_NAMES.map((_, pc) => {
				const lower = lowerNote(pc, interval);
				const upper = noteAbove(lower, interval.semitones, interval.letters);
				const upperOctave = octaveAbove(lower, 4, interval.letters);
				const low = midiOf(lower, 4);
				const high = midiOf(upper, upperOctave);
				const pair = `${lower} up to ${upper}`;
				return {
					id: generatedId('interval', interval.id, idName(lower)),
					concept: 'intervals',
					front: [
						{ text: 'What interval is this, going up?' },
						{
							kind: 'staff',
							clef: 'treble',
							notes: [{ pitches: [`${lower}4`] }, { pitches: [`${upper}${upperOctave}`] }],
							caption: '',
							description: 'Two notes, lower first'
						}
					],
					back: [
						{ text: interval.name },
						{ text: `${interval.semitones} half step${interval.semitones === 1 ? '' : 's'}: ${pair}.` },
						{
							kind: 'example',
							title: pair,
							detail: 'One note, then the other, then both',
							steps: [
								{ beats: 1, notes: [low] },
								{ beats: 1, notes: [high] },
								{ beats: 2, notes: [low, high] }
							]
						}
					]
				};
			})
		)
};

export const KEY_SIGNATURE_DECK: Deck = {
	id: 'key-signature',
	cards: (): Card[] =>
		(['treble', 'bass'] as const).flatMap((clef) =>
			SIGNATURES.map((key) => {
				const major = majorKeyOf(key);
				return {
					id: generatedId('key-signature', clef, idSignature(key)),
					concept: 'key-signatures',
					front: [
						{ text: 'Which keys have this signature?' },
						{ kind: 'staff', clef, key, notes: [], caption: '', description: 'A key signature' }
					],
					back: [
						{ text: `${major} major and ${relativeMinor(major)} minor` },
						{ text: `${signatureWords(key)[0].toUpperCase()}${signatureWords(key).slice(1)}.` }
					]
				};
			})
		)
};

/**
 * Where a major key sits on the circle, which writes twelve keys: C♯, G♭ and C♭ take the place of the key they sound
 * the same as.
 */
const circlePlace = (major: string) =>
	CIRCLE_KEYS.find((entry) => namePitchClass(entry.major) === namePitchClass(major));

export const MAJOR_KEY_DECK: Deck = {
	id: 'major-key',
	cards: (): Card[] =>
		SIGNATURES.map((key) => {
			const major = majorKeyOf(key);
			const place = circlePlace(major);
			const shared = place && place.major !== major ? ` It sounds the same as ${place.major} major.` : '';
			return {
				id: generatedId('major-key', idSignature(key)),
				concept: 'circle-of-fifths',
				front: [{ text: `Which major key has ${signatureWords(key)}?` }],
				back: [
					{ text: `${major} major.${shared}` },
					{
						kind: 'circle',
						picked: place?.major,
						caption: '',
						description: `The circle of fifths with ${place?.major} major picked`
					}
				]
			};
		})
};

/** The roots of the twelve natural minor keys, each spelled as its key signature spells it. */
const MINOR_ROOTS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'] as const;

const SCALE_KINDS = [
	{ id: 'major', concept: 'major-scale', word: 'major', roots: KEY_NAMES, intervals: SCALES.major.intervals },
	{ id: 'minor', concept: 'natural-minor', word: 'minor', roots: MINOR_ROOTS, intervals: SCALES.minor.intervals }
] as const;

export const SCALE_DECK: Deck = {
	id: 'scale',
	cards: (): Card[] =>
		SCALE_KINDS.flatMap((kind) =>
			kind.roots.map((root) => {
				const names = spellScale(root, kind.intervals);
				/** The root in middle C's octave, so the scale and the root above it fit the keys from C4 to C6. */
				const start = 60 + namePitchClass(root);
				return {
					id: generatedId('scale', kind.id, idName(root)),
					concept: kind.concept,
					front: [{ text: `Spell ${root} ${kind.word}` }],
					back: [
						{ text: names.join(' ') },
						{
							kind: 'keyboard',
							from: 60,
							to: 84,
							notes: [...kind.intervals, 12].map((semitones, index) => ({
								midi: start + semitones,
								name: names[index % 7],
								root: index % 7 === 0
							})),
							caption: '',
							description: `${root} ${kind.word} on the keys: ${names.join(', ')}, and ${root} again`
						}
					]
				};
			})
		)
};

/** Natural notes from two ledger lines below each staff to two above, as steps counted from C0 (middle C is 28). */
const STAFF_RANGES = {
	treble: { concept: 'staff-and-treble-clef', from: 26, to: 42 },
	bass: { concept: 'bass-clef', from: 14, to: 30 }
} as const;

export const STAFF_NOTE_DECK: Deck = {
	id: 'staff-note',
	cards: (): Card[] =>
		(['treble', 'bass'] as const).flatMap((clef) => {
			const { concept, from, to } = STAFF_RANGES[clef];
			return Array.from({ length: to - from + 1 }, (_, i) => {
				const step = from + i;
				const pitch = `${LETTERS[step % 7]}${Math.floor(step / 7)}`;
				return {
					id: generatedId('staff-note', clef, pitch),
					concept,
					front: [
						{ text: 'What note is this?' },
						{ kind: 'staff', clef, notes: [{ pitches: [pitch] }], caption: '', description: 'One note' }
					],
					back: [{ text: pitch[0] }, { text: `${pitch} in octave numbers, where middle C is C4.` }]
				};
			});
		})
};
