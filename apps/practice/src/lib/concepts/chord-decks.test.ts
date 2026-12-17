import {
	chordIntervals,
	diatonicChord,
	NOTE_NAMES_SHARP,
	noteAt,
	parseChordSymbol,
	pitchClass,
	TUNINGS
} from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { FRET_NOTE_DECK, KEY_CHORD_DECK, SEVENTH_DECK, TRIAD_DECK } from './chord-decks';
import type { Deck } from './decks';
import type { Figure } from './content';
import type { Card, CardBlock } from './types';
import { ROOT_NAMES } from '../chord-reference';
import { figureProblems, isFigure } from '../figures';

const byId = (deck: Deck, id: string): Card => {
	const card = deck.cards().find((candidate) => candidate.id === id);
	if (!card) throw new Error(`No card ${id}`);
	return card;
};

const text = (block: CardBlock | undefined) => (block && !isFigure(block) ? block.text : undefined);

/** A block of a card that is a figure. */
const cardFigure = (block: CardBlock): block is CardBlock & Figure => isFigure(block);

const figures = (card: Card) => [...card.front, ...card.back].filter(cardFigure);

const LETTERS = 'CDEFGAB';

describe('the triad and seventh chord decks', () => {
	it('spell a chord on its root letter, as the issue gives them', () => {
		const fSharpMinor = byId(TRIAD_DECK, 'gen:triad:minor:F#');
		expect(text(fSharpMinor.front[0])).toBe('Spell F♯ minor');
		expect(text(fSharpMinor.back[0])).toBe('F♯ A C♯');
		const bFlatSeven = byId(SEVENTH_DECK, 'gen:seventh:7:Bb');
		expect(text(bFlatSeven.front[0])).toBe('Spell B♭ dominant seventh');
		expect(text(bFlatSeven.back[0])).toBe('B♭ D F A♭');
		expect(text(byId(SEVENTH_DECK, 'gen:seventh:dim7:C').back[0])).toBe('C E♭ G♭ B𝄫');
		expect(text(byId(TRIAD_DECK, 'gen:triad:augmented:C#').back[0])).toBe('C♯ E♯ G𝄪');
	});

	it('put each chord tone on the letter a third above the last, and on the keys the quality names', () => {
		for (const card of [...TRIAD_DECK.cards(), ...SEVENTH_DECK.cards()]) {
			const [, , slug, root] = card.id.split(':');
			const names = text(card.back[0])!.split(' ');
			const first = LETTERS.indexOf(names[0][0]);
			expect(names.map((name) => name[0])).toEqual(names.map((_, i) => LETTERS[(first + 2 * i) % 7]));
			expect(names[0]).toBe(ROOT_NAMES.find((name) => name.replace('♯', '#').replace('♭', 'b') === root));
			const keyboard = card.back.find((block) => isFigure(block) && block.kind === 'keyboard');
			if (!keyboard || !isFigure(keyboard) || keyboard.kind !== 'keyboard')
				throw new Error(`${card.id} has no keyboard`);
			const quality = parseChordSymbol(keyboard.caption).quality;
			expect(['major', 'minor', 'diminished', 'augmented', quality]).toContain(slug);
			const midis = keyboard.notes.map((note) => note.midi);
			expect(midis.map((midi) => midi - midis[0])).toEqual(chordIntervals(quality));
			expect(keyboard.notes.map((note) => note.name)).toEqual(names);
		}
	});

	it('give the back a keyboard and a Play button whose figures draw', () => {
		const card = byId(SEVENTH_DECK, 'gen:seventh:m7b5:B');
		expect(card.back.filter(cardFigure).map((figure) => figure.kind)).toEqual(['keyboard', 'example']);
		for (const deck of [TRIAD_DECK, SEVENTH_DECK])
			for (const each of deck.cards()) for (const figure of figures(each)) expect(figureProblems(figure)).toEqual([]);
	});
});

describe('the chords in a key deck', () => {
	it('names the chord on a degree of a major key, spelled in that key', () => {
		const card = byId(KEY_CHORD_DECK, 'gen:key-chord:Eb:2');
		expect(text(card.front[0])).toBe('What is ii in E♭ major?');
		expect(text(card.back[0])).toBe('Fm');
		expect(text(byId(KEY_CHORD_DECK, 'gen:key-chord:F#:7').back[0])).toBe('E♯°');
		expect(text(byId(KEY_CHORD_DECK, 'gen:key-chord:Db:5').back[0])).toBe('A♭');
	});

	it('gives the chord @fc/theory builds on that degree', () => {
		for (const card of KEY_CHORD_DECK.cards()) {
			const [, , key, degree] = card.id.split(':');
			const chord = diatonicChord(parseChordSymbol(key).root, 'major', Number(degree) - 1);
			expect(parseChordSymbol(text(card.back[0])!)).toEqual({ root: chord.root, quality: chord.quality });
		}
	});
});

describe('the fretboard notes deck', () => {
	it('shows one dot and names its note on the back', () => {
		const card = byId(FRET_NOTE_DECK, 'gen:fret-note:3:5');
		expect(card.instrument).toBe('guitar');
		expect(text(card.back[0])).toBe('C');
		expect(text(byId(FRET_NOTE_DECK, 'gen:fret-note:6:2').back[0])).toBe('F♯ or G♭');
		expect(text(byId(FRET_NOTE_DECK, 'gen:fret-note:1:0').back[0])).toBe('E');
	});

	it('asks for the note @fc/theory finds at the dot, with the names hidden', () => {
		const { strings } = TUNINGS.guitar;
		for (const card of FRET_NOTE_DECK.cards()) {
			const board = card.front.find((block) => isFigure(block) && block.kind === 'fretboard');
			if (!board || !isFigure(board) || board.kind !== 'fretboard') throw new Error(`${card.id} has no fretboard`);
			expect(board.quiz).toBe(true);
			expect(board.dots).toHaveLength(1);
			const [dot] = board.dots;
			expect(dot.fret).toBeGreaterThanOrEqual(board.from);
			expect(dot.fret).toBeLessThanOrEqual(board.to);
			expect(card.id).toBe(`gen:fret-note:${strings.length - dot.string}:${dot.fret}`);
			const pc = pitchClass(noteAt(TUNINGS.guitar, dot.string, dot.fret));
			expect(text(card.back[0])!.split(' or ')[0]).toBe(NOTE_NAMES_SHARP[pc]);
			expect(figureProblems(board)).toEqual([]);
		}
	});
});

describe('generated ids', () => {
	it('stay the same from one build to the next', () => {
		for (const deck of [TRIAD_DECK, SEVENTH_DECK, KEY_CHORD_DECK, FRET_NOTE_DECK])
			expect(deck.cards().map((card) => card.id)).toEqual(deck.cards().map((card) => card.id));
		expect(TRIAD_DECK.cards()[0].id).toBe('gen:triad:major:C');
		expect(SEVENTH_DECK.cards()[0].id).toBe('gen:seventh:maj7:C');
		expect(KEY_CHORD_DECK.cards()[0].id).toBe('gen:key-chord:C:1');
		expect(FRET_NOTE_DECK.cards()[0].id).toBe('gen:fret-note:6:0');
	});
});
