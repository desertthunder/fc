import { describe, expect, it } from 'vitest';
import {
	currentCard,
	gradeCard,
	movedToKnown,
	resultLine,
	sessionDone,
	sessionPool,
	sessionResult,
	sideLine,
	startSession
} from './card-session';
import { allCards } from './concepts/cards';
import { findConcept } from './concepts/index';
import type { Card } from './concepts/types';
import { recordReview } from './card-progress';
import { emptyPractice, type Grade } from './progress';

const card = (id: string, concept = 'intervals'): Card => ({ id, concept, front: [], back: [] });
const ids = (cards: readonly Card[]) => cards.map((each) => each.id);
const grade = (grades: Grade[], cards: Card[]) => grades.reduce(gradeCard, startSession(cards));

const five = ['a', 'b', 'c', 'd', 'e'].map((id) => card(id));

describe('gradeCard', () => {
	it('moves to the next card and keeps every grade in order', () => {
		const session = grade([3, 3], five);
		expect(currentCard(session)?.id).toBe('c');
		expect(session.answers.map(({ card, grade }) => [card.id, grade])).toEqual([
			['a', 3],
			['b', 3]
		]);
	});

	it('brings a missed card back three cards later', () => {
		const session = grade([1], five);
		expect(ids(session.queue)).toEqual(['a', 'b', 'c', 'd', 'a', 'e']);
	});

	it('brings a missed card back last when fewer than three are left', () => {
		const session = grade([3, 3, 3, 1], five);
		expect(ids(session.queue)).toEqual(['a', 'b', 'c', 'd', 'e', 'd']);
	});

	it('brings a card back only once, and records its second grade', () => {
		const session = grade([1, 3, 3, 3, 1, 3], five);
		expect(ids(session.queue)).toEqual(['a', 'b', 'c', 'd', 'a', 'e']);
		expect(session.answers.filter((answer) => answer.card.id === 'a').map((answer) => answer.grade)).toEqual([1, 1]);
		expect(sessionDone(session)).toBe(true);
	});

	it('does nothing once every card is graded', () => {
		const done = grade([3], [card('a')]);
		expect(sessionDone(done)).toBe(true);
		expect(gradeCard(done, 3)).toBe(done);
	});
});

describe('sessionResult', () => {
	it('counts every grade and lists each missed card once', () => {
		const result = sessionResult(grade([1, 3, 1, 3, 1], five));
		expect(result).toMatchObject({ got: 2, missed: 3 });
		expect(ids(result.missedCards)).toEqual(['a', 'c']);
		expect(resultLine(result)).toBe('5 cards: 2 got, 3 missed.');
	});

	it('says one card in the singular', () => {
		expect(resultLine({ got: 1, missed: 0, missedCards: [] })).toBe('1 card: 1 got, 0 missed.');
	});
});

describe('sessionPool', () => {
	const cards = [
		card('i1', 'intervals'),
		{ ...card('t1', 'triads'), instrument: 'guitar' as const },
		card('t2', 'triads')
	];

	it('takes one concept’s cards when a concept is named', () => {
		expect(ids(sessionPool(cards, 'guitar', { concept: 'triads' }))).toEqual(['t1', 't2']);
	});

	it('leaves out cards for another instrument', () => {
		expect(ids(sessionPool(cards, 'keys', { concept: 'triads' }))).toEqual(['t2']);
		expect(ids(sessionPool(cards, 'keys', { topics: 'all' }))).toEqual(['i1', 't2']);
	});

	it('finds nothing for a concept with no cards', () => {
		expect(sessionPool(cards, 'keys', { concept: 'no-such-concept' })).toEqual([]);
	});
});

describe('sideLine', () => {
	const names = (id: string) => ({ triads: 'Triads' })[id];

	it('reads the first paragraph with its links as names', () => {
		expect(sideLine([{ text: 'Spell a [[triads]] in [[chords?root=C&type=m]]' }], names)).toBe(
			'Spell a Triads in C minor'
		);
	});

	it('names the first figure when a side has no text', () => {
		const side = [{ kind: 'example' as const, title: 'E up to G', detail: '', steps: [] }];
		expect(sideLine(side, names)).toBe('E up to G');
	});

	it('gives a line for every real card’s front and back', () => {
		for (const each of allCards()) {
			expect(
				sideLine(each.front, (id) => findConcept(id)?.title),
				each.id
			).not.toBe('');
			expect(
				sideLine(each.back, (id) => findConcept(id)?.title),
				each.id
			).not.toBe('');
		}
	});
});

describe('movedToKnown', () => {
	const DAY = 24 * 60 * 60 * 1000;
	const start = Date.UTC(2026, 11, 1, 12);
	const once = recordReview(emptyPractice(), 'a', 3, start);

	it('counts a card that became Known, once however often it was graded', () => {
		const twice = recordReview(once, 'a', 3, start + DAY);
		const moved = movedToKnown(
			[card('a'), card('a'), card('b')],
			{ data: once, now: start + DAY },
			{ data: twice, now: start + DAY }
		);
		expect(moved).toBe(1);
	});

	it('does not count a card that was already Known or is not Known yet', () => {
		const twice = recordReview(once, 'a', 3, start + DAY);
		const thrice = recordReview(twice, 'a', 3, start + 2 * DAY);
		const now = start + 2 * DAY;
		expect(movedToKnown([card('a')], { data: twice, now }, { data: thrice, now })).toBe(0);
		expect(movedToKnown([card('a')], { data: emptyPractice(), now }, { data: once, now })).toBe(0);
	});
});
