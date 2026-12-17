import { namePitchClass, noteAbove, relativeMinor, SCALES, spellScale } from '@fc/theory';
import { parsePitch } from '@fc/ui';
import { describe, expect, it } from 'vitest';
import {
	INTERVAL_DECK,
	INTERVALS,
	KEY_SIGNATURE_DECK,
	lowerNote,
	MAJOR_KEY_DECK,
	SCALE_DECK,
	STAFF_NOTE_DECK
} from './note-decks';
import type { Card, CardBlock, CardSide } from './types';

const DECKS = [INTERVAL_DECK, KEY_SIGNATURE_DECK, MAJOR_KEY_DECK, SCALE_DECK, STAFF_NOTE_DECK];

const byId = (id: string): Card => {
	const card = DECKS.flatMap((deck) => deck.cards()).find((each) => each.id === id);
	if (!card) throw new Error(`No card ${id}`);
	return card;
};

const texts = (side: CardSide): string[] => side.flatMap((block) => ('text' in block ? [block.text] : []));

const figure = <K extends Exclude<CardBlock, { text: string }>['kind']>(side: CardSide, kind: K) =>
	side.find((block): block is Extract<CardBlock, { kind: K }> => 'kind' in block && block.kind === kind);

describe('ids', () => {
	it('keeps the ids that shipped', () => {
		for (const id of [
			'gen:interval:m3:E',
			'gen:interval:m6:C#',
			'gen:interval:TT:Bb',
			'gen:key-signature:treble:3#',
			'gen:key-signature:bass:7b',
			'gen:key-signature:bass:0',
			'gen:major-key:2b',
			'gen:scale:major:F#',
			'gen:scale:minor:Eb',
			'gen:staff-note:treble:A3',
			'gen:staff-note:bass:E4'
		])
			expect(byId(id).id).toBe(id);
	});

	it('makes the same cards each time', () => {
		for (const deck of DECKS) expect(deck.cards()).toEqual(deck.cards());
	});
});

describe('intervals', () => {
	it('asks with two notes on a treble staff and answers with the name, half steps and Play', () => {
		const card = byId('gen:interval:m3:E');
		expect(texts(card.front)).toEqual(['What interval is this, going up?']);
		expect(figure(card.front, 'staff')).toMatchObject({
			clef: 'treble',
			notes: [{ pitches: ['E4'] }, { pitches: ['G4'] }]
		});
		expect(texts(card.back)).toEqual(['Minor third', '3 half steps: E up to G.']);
		expect(figure(card.back, 'example')?.steps.at(-1)?.notes).toEqual([64, 67]);
	});

	it('spells the upper note on the right letter, with a single sign at most', () => {
		for (const interval of INTERVALS)
			for (let pc = 0; pc < 12; pc++) {
				const lower = lowerNote(pc, interval);
				const card = byId(`gen:interval:${interval.id}:${lower.replace('♯', '#').replace('♭', 'b')}`);
				const [first, second] = figure(card.front, 'staff')!.notes.map((chord) => parsePitch(chord.pitches[0])!);
				expect(namePitchClass(lower)).toBe(pc);
				expect(second.name).toBe(noteAbove(lower, interval.semitones, interval.letters));
				expect(second.step - first.step).toBe(interval.letters);
				const [low, high] = figure(card.back, 'example')!.steps.at(-1)!.notes!;
				expect(high - low).toBe(interval.semitones);
			}
	});

	it('moves the lower note to its other name when the usual one needs a double flat above it', () => {
		expect(
			lowerNote(
				1,
				INTERVALS.find((interval) => interval.id === 'm6')!
			)
		).toBe('C♯');
		expect(
			lowerNote(
				1,
				INTERVALS.find((interval) => interval.id === 'M3')!
			)
		).toBe('D♭');
	});
});

describe('key signatures', () => {
	it('shows the signature on its clef and names the major key and relative minor', () => {
		expect(figure(byId('gen:key-signature:bass:7b').front, 'staff')).toMatchObject({
			clef: 'bass',
			key: -7,
			notes: []
		});
		expect(texts(byId('gen:key-signature:bass:7b').back)[0]).toBe('C♭ major and A♭ minor');
		expect(texts(byId('gen:key-signature:treble:3#').back)[0]).toBe('A major and F♯ minor');
		expect(texts(byId('gen:key-signature:treble:0').back)).toEqual(['C major and A minor', 'No sharps or flats.']);
	});
});

describe('major keys by signature', () => {
	it('asks by count and picks the key on the circle', () => {
		const card = byId('gen:major-key:3#');
		expect(texts(card.front)).toEqual(['Which major key has 3 sharps?']);
		expect(texts(card.back)).toEqual(['A major.']);
		expect(figure(card.back, 'circle')?.picked).toBe('A');
	});

	it('picks the key a seven-sign key sounds the same as', () => {
		const card = byId('gen:major-key:7b');
		expect(texts(card.front)).toEqual(['Which major key has 7 flats?']);
		expect(texts(card.back)).toEqual(['C♭ major. It sounds the same as B major.']);
		expect(figure(card.back, 'circle')?.picked).toBe('B');
	});
});

describe('scales', () => {
	it('spells each scale from @fc/theory and marks it on the keys', () => {
		const card = byId('gen:scale:minor:F#');
		expect(texts(card.front)).toEqual(['Spell F♯ minor']);
		expect(texts(card.back)).toEqual(['F♯ G♯ A B C♯ D E']);
		expect(texts(byId('gen:scale:major:D').back)).toEqual([spellScale('D', SCALES.major.intervals).join(' ')]);
		const keys = figure(card.back, 'keyboard')!;
		expect(keys.notes.map((note) => note.midi)).toEqual([66, 68, 69, 71, 73, 74, 76, 78]);
		expect(keys.notes.filter((note) => note.root).map((note) => note.name)).toEqual(['F♯', 'F♯']);
	});

	it('spells E flat minor with C flat', () => {
		expect(texts(byId('gen:scale:minor:Eb').back)).toEqual(['E♭ F G♭ A♭ B♭ C♭ D♭']);
		expect(relativeMinor('G♭')).toBe('E♭');
	});
});

describe('staff notes', () => {
	it('shows one note and names it', () => {
		const card = byId('gen:staff-note:bass:C2');
		expect(card.concept).toBe('bass-clef');
		expect(figure(card.front, 'staff')).toMatchObject({ clef: 'bass', notes: [{ pitches: ['C2'] }] });
		expect(texts(card.back)[0]).toBe('C');
		expect(byId('gen:staff-note:treble:C6').concept).toBe('staff-and-treble-clef');
	});
});

describe('every card', () => {
	it('writes only notes a staff can draw', () => {
		for (const deck of DECKS)
			for (const card of deck.cards())
				for (const block of [...card.front, ...card.back])
					if ('kind' in block && block.kind === 'staff')
						for (const chord of block.notes) for (const pitch of chord.pitches) expect(parsePitch(pitch)).toBeDefined();
	});
});
