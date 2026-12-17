import { describe, expect, it } from 'vitest';
import { allCards, cardProblems, cardShows, conceptCards } from './cards';
import { CONCEPTS } from '.';
import { generatedId } from './card-ids';
import type { Card, Concept } from './types';
import { textCard, written } from './written';

const concept = (id: string, parts: Concept['parts'] = {}, cards: Card[] = []): Concept => ({
	id,
	title: id,
	aka: [],
	summary: '',
	tags: ['notes'],
	sections: [],
	parts,
	ear: [],
	cards,
	buildsOn: [],
	sources: []
});

const card = (id: string, extra: Partial<Card> = {}): Card => ({
	id,
	concept: id.split(':')[0],
	front: [{ text: 'Which interval is six half steps?' }],
	back: [{ text: 'The tritone.' }],
	...extra
});

const CONCEPTS_HERE = [concept('intervals', { guitar: { sections: [], drills: [] } }), concept('triads')];
const DECKS_HERE = [{ id: 'interval', cards: () => [] }];
const problems = (cards: Card[], concepts = CONCEPTS_HERE) => cardProblems(cards, concepts, DECKS_HERE);

describe('every card', () => {
	it('has a unique id in shape, a concept that exists, two filled sides and a part for its instrument', () => {
		expect(cardProblems(allCards())).toEqual([]);
	});

	it('is in allCards when a concept has it', () => {
		const ids = new Set(allCards().map((card) => card.id));
		for (const card of CONCEPTS.flatMap((concept) => concept.cards)) expect(ids).toContain(card.id);
	});
});

describe('cardProblems', () => {
	it('passes written and generated cards that are right', () => {
		const generated = card(generatedId('interval', 'm3', 'E'), { concept: 'intervals' });
		expect(problems([card('intervals:tritone'), generated, card('intervals:frets', { instrument: 'guitar' })])).toEqual(
			[]
		);
	});

	it('finds a repeated id', () => {
		expect(problems([card('intervals:tritone'), card('intervals:tritone')])).toEqual([
			'intervals:tritone is used twice'
		]);
	});

	it('finds a concept that does not exist', () => {
		expect(problems([card('chord-scales:lydian')])).toEqual([
			'chord-scales:lydian belongs to chord-scales, which does not exist'
		]);
	});

	it('finds an empty side, or one with only blank text', () => {
		expect(problems([card('intervals:a', { front: [] }), card('intervals:b', { back: [{ text: ' ' }] })])).toEqual([
			'intervals:a has an empty front',
			'intervals:b has an empty back'
		]);
	});

	it('takes a side holding only a figure as filled', () => {
		const back: Card['back'] = [{ kind: 'circle', description: 'The circle of fifths', caption: '' }];
		expect(problems([card('intervals:a', { back })])).toEqual([]);
	});

	it('finds an instrument the concept has no part for', () => {
		expect(problems([card('triads:shapes', { instrument: 'guitar' })])).toEqual([
			'triads:shapes is for guitar, which triads has no part for'
		]);
	});

	it('finds an id out of shape', () => {
		expect(
			problems([
				card('triads:a', { concept: 'intervals' }),
				card('intervals:a:b'),
				card('gen:chord:C', { concept: 'triads' }),
				card('gen:interval', { concept: 'intervals' })
			])
		).toEqual([
			'triads:a is not intervals: and one slug',
			'intervals:a:b is not intervals: and one slug',
			'gen:chord:C names the unknown deck chord',
			'gen:interval has no inputs after its deck'
		]);
	});

	it('finds a written card filed under another concept', () => {
		const misfiled = card('intervals:tritone');
		const concepts = [...CONCEPTS_HERE, concept('scales', {}, [misfiled])];
		expect(problems([], concepts)).toEqual(['intervals:tritone is written in scales']);
	});
});

describe('written cards', () => {
	it('take their id from the concept and the slug, and the concept from the concept', () => {
		const made = written({
			id: 'intervals',
			title: 'Intervals',
			summary: '',
			tags: ['notes'],
			buildsOn: [],
			sources: [],
			drills: [],
			cards: [{ slug: 'tritone', front: [{ text: 'Six half steps?' }], back: [{ text: 'A tritone.' }] }]
		});
		expect(made.cards).toEqual([
			{
				id: 'intervals:tritone',
				concept: 'intervals',
				front: [{ text: 'Six half steps?' }],
				back: [{ text: 'A tritone.' }]
			}
		]);
	});

	it('can be one line of text on each side', () => {
		expect(textCard('tritone', 'Six half steps?', 'A tritone.')).toEqual({
			slug: 'tritone',
			front: [{ text: 'Six half steps?' }],
			back: [{ text: 'A tritone.' }]
		});
	});

	it('are empty when a concept writes none', () => {
		expect(
			written({ id: 'x', title: 'X', summary: '', tags: ['notes'], buildsOn: [], sources: [], drills: [] }).cards
		).toEqual([]);
	});
});

describe('conceptCards', () => {
	const cards = [card('intervals:a'), card('triads:a'), card('intervals:b')];

	it('returns only that concept’s cards, in order', () => {
		expect(conceptCards('intervals', cards).map((one) => one.id)).toEqual(['intervals:a', 'intervals:b']);
	});

	it('returns nothing for a concept with no cards', () => {
		expect(conceptCards('modes', cards)).toEqual([]);
	});
});

describe('cardShows', () => {
	it('shows a card of one part only on that instrument', () => {
		const frets = card('intervals:frets', { instrument: 'guitar' });
		expect(cardShows(frets, 'guitar')).toBe(true);
		expect(cardShows(frets, 'keys')).toBe(false);
	});

	it('shows a card with no instrument on every instrument', () => {
		for (const instrument of ['keys', 'guitar', 'pad', 'ukulele'] as const)
			expect(cardShows(card('intervals:tritone'), instrument)).toBe(true);
	});
});

describe('generatedId', () => {
	it('joins the deck and its inputs after gen', () => {
		expect(generatedId('interval', 'm3', 'E')).toBe('gen:interval:m3:E');
	});
});
