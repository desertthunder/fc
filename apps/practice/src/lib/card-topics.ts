/**
 * What the Cards page works out from the cards and the practice data: which topics have cards, how well each is known,
 * which topics are picked, and what Start would serve.
 */

import { type CardCounts, cardMemories, cardStatus, pickSession } from './card-progress';
import { CONCEPTS } from './concepts';
import { type Card, TAGS, type Tag } from './concepts/types';
import type { PracticeData } from './progress';

/** Practiced in drills, never recalled, so it never has cards. */
export const NO_CARDS_TAG: Tag = 'technique';

const conceptTags = new Map(CONCEPTS.map((concept) => [concept.id, concept.tags]));

/** The tags of the concept a card belongs to. */
export const cardTags = (card: Card): readonly Tag[] => conceptTags.get(card.concept) ?? [];

/** The tags that have cards, in the order of `TAGS`. */
export const cardTopics = (cards: readonly Card[]): Tag[] =>
	TAGS.map((tag) => tag.id).filter((tag) => tag !== NO_CARDS_TAG && cards.some((card) => cardTags(card).includes(tag)));

/** The cards in the picked topics. A card counts once, however many of them its concept is in. */
export const cardsIn = (cards: readonly Card[], topics: readonly Tag[] | 'all'): Card[] =>
	topics === 'all' ? [...cards] : cards.filter((card) => cardTags(card).some((tag) => topics.includes(tag)));

/** Known, learning and new counts for each topic, from one replay of the reviews. */
export const topicCounts = (
	data: PracticeData,
	cards: readonly Card[],
	topics: readonly Tag[],
	now: number
): Map<Tag, CardCounts> => {
	const memories = cardMemories(data);
	const counts = new Map<Tag, CardCounts>(topics.map((tag) => [tag, { known: 0, learning: 0, new: 0 }]));
	for (const card of cards) {
		const status = cardStatus(memories.get(card.id), now);
		for (const tag of cardTags(card)) {
			const row = counts.get(tag);
			if (row) row[status]++;
		}
	}
	return counts;
};

/**
 * The topics after a chip is pressed. Everything clears the rest; a tag clears Everything; and the last tag on stays
 * on, so a session always has something to draw from.
 */
export const toggleTopic = (picked: readonly Tag[] | 'all', pressed: Tag | 'all'): Tag[] | 'all' => {
	if (pressed === 'all') return 'all';
	if (picked === 'all') return [pressed];
	if (!picked.includes(pressed)) return [...picked, pressed];
	const rest = picked.filter((tag) => tag !== pressed);
	return rest.length ? rest : [...picked];
};

/** How many of each kind a session holds, in the order it serves them. */
export type SessionMix = { learning: number; new: number; known: number };

/** What Start would serve: the same pick as the session, counted by kind. */
export const sessionMix = (data: PracticeData, cards: readonly Card[], size: number, now: number): SessionMix => {
	const memories = cardMemories(data);
	const mix: SessionMix = { learning: 0, new: 0, known: 0 };
	for (const card of pickSession(data, cards, size, now)) mix[cardStatus(memories.get(card.id), now)]++;
	return mix;
};

const cardsWord = (count: number) => `${count} ${count === 1 ? 'card' : 'cards'}`;

/**
 * The line beside Start.
 *
 * @example sessionLine({ learning: 14, new: 6, known: 0 }) // '20 cards: the 14 you are most likely to have forgotten, then 6 new'
 */
export const sessionLine = (mix: SessionMix): string => {
	const total = mix.learning + mix.new + mix.known;
	if (total === 0) return 'No cards to show in these topics.';
	if (mix.new === total) return `${mix.new} new ${total === 1 ? 'card' : 'cards'}`;
	const reviewed = mix.learning + mix.known;
	if (mix.new === 0) return `${cardsWord(total)} you are most likely to have forgotten`;
	const parts =
		mix.learning && mix.known
			? [`the ${mix.learning} you are most likely to have forgotten`, `${mix.new} new`, `${mix.known} you know`]
			: mix.learning
				? [`the ${reviewed} you are most likely to have forgotten`, `${mix.new} new`]
				: [`${mix.new} new`, `the ${reviewed} you know that you are most likely to forget`];
	return `${cardsWord(total)}: ${parts.join(', then ')}`;
};

/** Reviews given since midnight on this device. */
export const reviewedToday = (data: PracticeData, now: number): number => {
	const midnight = new Date(now);
	midnight.setHours(0, 0, 0, 0);
	const from = midnight.getTime();
	return data.reviews.filter((review) => review.time >= from && review.time <= now).length;
};
