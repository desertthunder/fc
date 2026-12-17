import { describe, expect, it } from 'vitest';
import { recordReview } from './card-progress';
import {
	cardsIn,
	cardTags,
	cardTopics,
	reviewedToday,
	sessionLine,
	sessionMix,
	toggleTopic,
	topicCounts
} from './card-topics';
import { allCards } from './concepts/cards';
import type { Card } from './concepts/types';
import { emptyPractice, type PracticeData } from './progress';

const card = (id: string, concept: string): Card => ({ id, concept, front: [], back: [] });
const DAY = 86_400_000;

describe('cardTopics', () => {
	it('lists only tags that have cards, in tag order, and never Technique', () => {
		const topics = cardTopics(allCards());
		expect(topics).not.toContain('technique');
		for (const tag of topics) expect(allCards().some((each) => cardTags(each).includes(tag))).toBe(true);
		expect(cardTopics([card('intervals:a', 'intervals')])).toEqual(cardTags(card('intervals:a', 'intervals')));
	});
});

describe('cardsIn', () => {
	it('keeps every card for Everything, and a card once when several of its tags are picked', () => {
		const cards = allCards();
		expect(cardsIn(cards, 'all')).toEqual(cards);
		const many = cards.find((each) => cardTags(each).length > 1);
		if (!many) return;
		const kept = cardsIn(cards, [...cardTags(many)]);
		expect(kept.filter((each) => each.id === many.id)).toHaveLength(1);
	});
});

describe('toggleTopic', () => {
	it('clears the tags for Everything and Everything for a tag', () => {
		expect(toggleTopic(['rhythm', 'scales'], 'all')).toBe('all');
		expect(toggleTopic('all', 'chords')).toEqual(['chords']);
	});

	it('adds and removes tags, but keeps the last one on', () => {
		expect(toggleTopic(['rhythm'], 'scales')).toEqual(['rhythm', 'scales']);
		expect(toggleTopic(['rhythm', 'scales'], 'rhythm')).toEqual(['scales']);
		expect(toggleTopic(['scales'], 'scales')).toEqual(['scales']);
	});
});

describe('topicCounts', () => {
	it('counts a reviewed card as learning in each of its topics, the rest as new', () => {
		const cards = allCards().filter((each) => cardTags(each).length > 0);
		const reviewed = cards[0];
		const data = recordReview(emptyPractice(), reviewed.id, 3, 0);
		const topics = cardTopics(cards);
		const before = topicCounts(emptyPractice(), cards, topics, DAY);
		const after = topicCounts(data, cards, topics, DAY);
		for (const tag of topics) {
			const was = before.get(tag);
			const now = after.get(tag);
			expect(was?.learning).toBe(0);
			const moved = cardTags(reviewed).includes(tag) ? 1 : 0;
			expect(now).toEqual({ known: 0, learning: moved, new: (was?.new ?? 0) - moved });
		}
	});
});

describe('sessionMix', () => {
	it('matches what the session would serve', () => {
		const cards = allCards().slice(0, 30);
		let data: PracticeData = emptyPractice();
		for (const each of cards.slice(0, 5)) data = recordReview(data, each.id, 1, 0);
		expect(sessionMix(data, cards, 20, DAY)).toEqual({ learning: 5, new: 10, known: 0 });
		expect(sessionMix(emptyPractice(), cards, 10, DAY)).toEqual({ learning: 0, new: 10, known: 0 });
		expect(sessionMix(emptyPractice(), [], 10, DAY)).toEqual({ learning: 0, new: 0, known: 0 });
	});
});

describe('sessionLine', () => {
	it('says what a session holds, in the order it is served', () => {
		expect(sessionLine({ learning: 14, new: 6, known: 0 })).toBe(
			'20 cards: the 14 you are most likely to have forgotten, then 6 new'
		);
		expect(sessionLine({ learning: 0, new: 10, known: 0 })).toBe('10 new cards');
		expect(sessionLine({ learning: 0, new: 1, known: 0 })).toBe('1 new card');
		expect(sessionLine({ learning: 4, new: 0, known: 16 })).toBe('20 cards you are most likely to have forgotten');
		expect(sessionLine({ learning: 2, new: 10, known: 8 })).toBe(
			'20 cards: the 2 you are most likely to have forgotten, then 10 new, then 8 you know'
		);
		expect(sessionLine({ learning: 0, new: 10, known: 10 })).toBe(
			'20 cards: 10 new, then the 10 you know that you are most likely to forget'
		);
		expect(sessionLine({ learning: 0, new: 0, known: 0 })).toBe('No cards to show in these topics.');
	});
});

describe('reviewedToday', () => {
	it('counts reviews since midnight on this device', () => {
		const midnight = new Date(2026, 11, 17).getTime();
		let data = emptyPractice();
		for (const time of [midnight - 1, midnight, midnight + 3_600_000])
			data = recordReview(data, 'intervals:a', 3, time);
		expect(reviewedToday(data, midnight + 7_200_000)).toBe(2);
		expect(reviewedToday(data, midnight - 1)).toBe(1);
	});
});
