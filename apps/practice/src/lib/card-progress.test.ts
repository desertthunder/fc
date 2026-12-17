import { describe, expect, it } from 'vitest';
import {
	cardCounts,
	cardMemories,
	cardStatus,
	knownLine,
	NEW_PER_SESSION,
	pickSession,
	recallChance,
	recordReview,
	replay
} from './card-progress';
import type { Card } from './concepts/types';
import { emptyPractice, type Grade, type PracticeData, type Review, REVIEWS_KEPT } from './progress';

/** Noon on 2026-12-01, and whole days after it. Every time here is fixed, so recall chances never drift. */
const START = Date.UTC(2026, 11, 1, 12);
const DAY = 24 * 60 * 60 * 1000;
const day = (n: number) => START + n * DAY;

const card = (id: string): Card => ({ id, concept: 'intervals', front: [], back: [] });
const cards = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => card(`${prefix}${i}`));

const answer = (data: PracticeData, [id, grade, time]: [string, Grade, number]) => recordReview(data, id, grade, time);
const answers = (...list: [string, Grade, number][]) => list.reduce(answer, emptyPractice());

describe('replay', () => {
	it('rebuilds a card from its reviews in order', () => {
		const memory = replay(undefined, [
			{ card: 'a', time: day(0), grade: 3 },
			{ card: 'a', time: day(1), grade: 1 },
			{ card: 'a', time: day(3), grade: 3 }
		]);
		expect(memory).toMatchObject({ reps: 3, gotIt: 2, last: day(3) });
		expect(memory?.lapses).toBeGreaterThanOrEqual(0);
		expect(replay(undefined, [])).toBeUndefined();
	});

	it('remembers a card answered Got it longer than one answered Missed it', () => {
		const got = replay(undefined, [{ card: 'a', time: day(0), grade: 3 }])!;
		const missed = replay(undefined, [{ card: 'a', time: day(0), grade: 1 }])!;
		expect(got.stability).toBeGreaterThan(missed.stability);
		expect(recallChance(got, day(5))).toBeGreaterThan(recallChance(missed, day(5)));
	});

	it('gives the same memory replayed in two parts as in one', () => {
		const reviews: Review[] = [0, 1, 3, 8, 20].map((n, i) => ({ card: 'a', time: day(n), grade: i === 2 ? 1 : 3 }));
		expect(replay(replay(undefined, reviews.slice(0, 2)), reviews.slice(2))).toEqual(replay(undefined, reviews));
	});

	it('counts a review timed before the one ahead of it as given at the same moment', () => {
		const memory = replay(undefined, [
			{ card: 'a', time: day(2), grade: 3 },
			{ card: 'a', time: day(1), grade: 3 }
		]);
		expect(memory?.last).toBe(day(2));
	});
});

describe('card status', () => {
	it('is new with no reviews, and learning after one Got it', () => {
		const data = answers(['a', 3, day(0)]);
		const memories = cardMemories(data);
		expect(cardStatus(memories.get('b'), day(0))).toBe('new');
		expect(cardStatus(memories.get('a'), day(0))).toBe('learning');
	});

	it('is known after two Got its while recall stays at 0.9 or more', () => {
		const data = answers(['a', 3, day(0)], ['a', 3, day(1)]);
		const memory = cardMemories(data).get('a');
		expect(cardStatus(memory, day(1))).toBe('known');
		expect(cardStatus(memory, day(365))).toBe('learning');
	});

	it('stays learning when the last answer was Missed it', () => {
		const data = answers(['a', 3, day(0)], ['a', 3, day(1)], ['a', 1, day(2)]);
		expect(cardStatus(cardMemories(data).get('a'), day(2))).toBe('learning');
	});

	it('counts known, learning and new cards among those asked about', () => {
		const data = answers(['a', 3, day(0)], ['a', 3, day(1)], ['b', 1, day(1)], ['z', 3, day(1)]);
		expect(cardCounts(data, [card('a'), card('b'), card('c'), card('d')], day(1))).toEqual({
			known: 1,
			learning: 1,
			new: 2
		});
	});

	it('says how many of the cards are known, counting learning and new cards in the total', () => {
		expect(knownLine({ known: 3, learning: 1, new: 0 })).toBe('3 of 4 known');
		expect(knownLine({ known: 0, learning: 0, new: 2 })).toBe('0 of 2 known');
	});
});

describe('pickSession', () => {
	it('serves the cards still learning first, the least likely to be recalled first', () => {
		const data = answers(['steady', 3, day(0)], ['shaky', 1, day(0)], ['steady', 3, day(2)], ['old', 3, day(-30)]);
		const picked = pickSession(data, [card('steady'), card('old'), card('shaky')], 2, day(3)).map(({ id }) => id);
		const memories = cardMemories(data);
		const recall = (id: string) => recallChance(memories.get(id)!, day(3));
		expect(picked).toHaveLength(2);
		expect(recall(picked[0])).toBeLessThanOrEqual(recall(picked[1]));
		expect(picked).not.toContain('steady');
	});

	it('adds at most ten new cards, in the order given', () => {
		const fresh = cards('new', 30);
		expect(pickSession(emptyPractice(), fresh, 40, day(0))).toEqual(fresh.slice(0, NEW_PER_SESSION));
		expect(pickSession(emptyPractice(), fresh, 10, day(0))).toEqual(fresh.slice(0, 10));
	});

	it('fills a session with learning cards before new ones', () => {
		const learning = cards('learning', 12);
		const data = answers(...learning.map(({ id }): [string, Grade, number] => [id, 1, day(0)]));
		const picked = pickSession(data, [...cards('new', 20), ...learning], 20, day(1)).map(({ id }) => id);
		expect(picked.slice(0, 12).every((id) => id.startsWith('learning'))).toBe(true);
		expect(picked.slice(12)).toEqual(cards('new', 8).map(({ id }) => id));
	});

	it('serves new cards before known ones, and known ones fill what is left', () => {
		const known = cards('known', 15);
		const data = answers(
			...known.flatMap(({ id }): [string, Grade, number][] => [
				[id, 3, day(0)],
				[id, 3, day(1)]
			])
		);
		const picked = pickSession(data, [...known, ...cards('new', 15)], 20, day(1)).map(({ id }) => id);
		expect(picked.slice(0, 10)).toEqual(cards('new', 10).map(({ id }) => id));
		expect(picked.slice(10).every((id) => id.startsWith('known'))).toBe(true);
		expect(new Set(picked).size).toBe(20);
	});

	it('picks nothing that was not asked about', () => {
		const data = answers(['elsewhere', 1, day(0)]);
		expect(pickSession(data, [card('here')], 20, day(1))).toEqual([card('here')]);
	});
});

describe('recordReview', () => {
	it('keeps reviews oldest first', () => {
		const data = answers(['a', 3, day(0)], ['b', 1, day(1)]);
		expect(data.reviews).toEqual([
			{ card: 'a', time: day(0), grade: 3 },
			{ card: 'b', time: day(1), grade: 1 }
		]);
	});

	it('folds the oldest reviews into the card base past the cap, keeping every memory the same', () => {
		const first: Review[] = [
			{ card: 'a', time: day(0), grade: 3 },
			{ card: 'a', time: day(2), grade: 1 }
		];
		const filler = Array.from({ length: REVIEWS_KEPT - first.length }, (_, i): Review => ({
			card: `f${i % 50}`,
			time: day(3) + i,
			grade: 3
		}));
		const full: PracticeData = { ...emptyPractice(), reviews: [...first, ...filler] };
		const before = cardMemories(full);
		const folded = recordReview(recordReview(full, 'a', 3, day(9)), 'b', 3, day(9));

		expect(folded.reviews).toHaveLength(REVIEWS_KEPT);
		expect(folded.reviews[0]).toEqual(filler[0]);
		expect(folded.cardBase).toEqual({ a: before.get('a') });
		expect(cardMemories(folded).get('a')).toEqual(replay(undefined, [...first, { card: 'a', time: day(9), grade: 3 }]));
	});
});
