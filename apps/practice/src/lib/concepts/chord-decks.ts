import {
	chordIntervals,
	type ChordQuality,
	chordSymbol,
	chordTypeName,
	diatonicChord,
	KEY_NAMES,
	NOTE_NAMES_FLAT,
	NOTE_NAMES_SHARP,
	noteAt,
	pitchClass,
	romanNumeral,
	TUNINGS
} from '@fc/theory';
import { generatedId } from './card-ids';
import type { KeyboardNote } from './content';
import type { Deck } from './decks';
import type { Card, CardSide } from './types';
import { chordName, ROOT_NAMES, spellChord } from '../chord-reference';
import { spellScale } from '../scale-reference';

/** A root as it is written in an id, with `#` and `b` for sharps and flats, such as `F#` or `Bb`. */
const idRoot = (name: string) => name.replace('♯', '#').replace('♭', 'b');

/** Middle C. Every chord's root is in the octave from it, so the highest note, the seventh of B, is the A♯ above. */
const LOWEST_ROOT = 60;

const isBlack = (midi: number) => [1, 3, 6, 8, 10].includes(pitchClass(midi));

/** The white key at or past a note, stepping by `step`. */
const whiteKey = (midi: number, step: -1 | 1) => (isBlack(midi) ? midi + step : midi);

/** The back of a chord card: its spelling, the chord on a keyboard, and a Play button that plays it. */
const chordBack = (root: number, quality: ChordQuality): CardSide => {
	const tones = spellChord({ root, quality });
	const name = chordName({ root, quality });
	const intervals = chordIntervals(quality);
	const notes = tones.map((tone, i): KeyboardNote => {
		const midi = LOWEST_ROOT + root + intervals[i];
		return i === 0 ? { midi, name: tone.name, root: true } : { midi, name: tone.name, says: `the ${tone.role}` };
	});
	const midis = notes.map((note) => note.midi);
	return [
		{ text: tones.map((tone) => tone.name).join(' ') },
		{
			kind: 'keyboard',
			from: whiteKey(midis[0] - 2, -1),
			to: whiteKey(midis.at(-1)! + 2, 1),
			notes,
			caption: chordSymbol({ root, quality }, ROOT_NAMES),
			description: `${name} on the keyboard`
		},
		{
			kind: 'example',
			title: name,
			detail: 'The chord, then each note from the root up',
			steps: [{ beats: 2, notes: midis }, ...midis.map((midi) => ({ beats: 1, notes: [midi] }))]
		}
	];
};

/** Cards that ask for the spelling of a chord, one per quality and root. */
const spellingDeck = (
	id: string,
	concept: string,
	qualities: readonly { quality: ChordQuality; slug: string }[]
): Deck => ({
	id,
	cards: () =>
		qualities.flatMap(({ quality, slug }) =>
			ROOT_NAMES.map((rootName, root): Card => ({
				id: generatedId(id, slug, idRoot(rootName)),
				concept,
				front: [{ text: `Spell ${rootName} ${chordTypeName(quality)}` }],
				back: chordBack(root, quality)
			}))
		)
});

/** "Spell F♯ minor": the four triads on every root. */
export const TRIAD_DECK = spellingDeck('triad', 'triads', [
	{ quality: '', slug: 'major' },
	{ quality: 'm', slug: 'minor' },
	{ quality: 'dim', slug: 'diminished' },
	{ quality: 'aug', slug: 'augmented' }
]);

/** "Spell B♭ dominant seventh": the five common seventh chords on every root. */
export const SEVENTH_DECK = spellingDeck('seventh', 'seventh-chords', [
	{ quality: 'maj7', slug: 'maj7' },
	{ quality: '7', slug: '7' },
	{ quality: 'm7', slug: 'm7' },
	{ quality: 'm7b5', slug: 'm7b5' },
	{ quality: 'dim7', slug: 'dim7' }
]);

/** The chord on each degree of a major key, its root spelled on the degree's own letter, such as E♯° in F♯. */
const keyChordSymbol = (key: number, degree: number) => {
	const chord = diatonicChord(key, 'major', degree);
	const names: string[] = [...NOTE_NAMES_SHARP];
	for (const note of spellScale({ root: key, scale: 'major' })) names[note.pitchClass] = note.name;
	return { numeral: romanNumeral(chord, 'major'), symbol: chordSymbol(chord, names) };
};

/** "What is ii in E♭ major?": the chord on each of the seven degrees of the twelve major keys. */
export const KEY_CHORD_DECK: Deck = {
	id: 'key-chord',
	cards: () =>
		KEY_NAMES.flatMap((keyName, key) =>
			Array.from({ length: 7 }, (_, degree): Card => {
				const { numeral, symbol } = keyChordSymbol(key, degree);
				return {
					id: generatedId('key-chord', idRoot(keyName), degree + 1),
					concept: 'roman-numerals',
					front: [{ text: `What is ${numeral} in ${keyName} major?` }],
					back: [{ text: symbol }]
				};
			})
		)
};

/** The highest fret a fretboard card asks about. */
const TOP_FRET = 12;

/** How many frets a card draws past the open strings, or below fret 12: few enough to fit a phone without scrolling. */
const SHOWN_FRETS = 7;

/** Every name a pitch class goes by on its own: one for a natural, two for a black key. */
const pitchNames = (pc: number) =>
	NOTE_NAMES_SHARP[pc] === NOTE_NAMES_FLAT[pc]
		? NOTE_NAMES_SHARP[pc]
		: `${NOTE_NAMES_SHARP[pc]} or ${NOTE_NAMES_FLAT[pc]}`;

/** "Which note is this?": one dot on the neck, on every string from the open string to fret 12. Guitar only. */
export const FRET_NOTE_DECK: Deck = {
	id: 'fret-note',
	cards: () => {
		const { strings } = TUNINGS.guitar;
		return strings.flatMap((_, string) =>
			Array.from({ length: TOP_FRET + 1 }, (_, fret): Card => {
				const number = strings.length - string;
				const place = fret === 0 ? `String ${number}, open` : `String ${number}, fret ${fret}`;
				return {
					id: generatedId('fret-note', number, fret),
					concept: 'neck-and-open-strings',
					instrument: 'guitar',
					front: [
						{ text: 'Which note is this?' },
						{
							kind: 'fretboard',
							from: fret <= SHOWN_FRETS ? 0 : TOP_FRET - SHOWN_FRETS + 1,
							to: fret <= SHOWN_FRETS ? SHOWN_FRETS : TOP_FRET,
							dots: [{ string, fret, role: 'next' }],
							quiz: true,
							caption: place,
							description: 'Part of the neck, with one dot'
						}
					],
					back: [{ text: pitchNames(pitchClass(noteAt(TUNINGS.guitar, string, fret))) }]
				};
			})
		);
	}
};
