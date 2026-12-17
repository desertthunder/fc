/**
 * How well a person knows each flash card, from the reviews in their practice data.
 *
 * Reviews are the record. A card's memory is rebuilt by replaying its reviews through FSRS-6 (`ts-fsrs`) with the
 * default parameters, desired retention 0.9 and fuzz off. Nothing here has a due date: FSRS only says how likely a
 * card is to be recalled now, and sessions serve the least likely first.
 */

import { type Card as FsrsCard, createEmptyCard, fsrs, generatorParameters, Rating } from 'ts-fsrs';
import type { Card } from './concepts/types';
import { type CardMemory, type Grade, type PracticeData, type Review, REVIEWS_KEPT } from './progress';

/** The most new cards one session shows, so a big deck never floods anyone. */
export const NEW_PER_SESSION = 10;
/**
 * A card is Known from this recall chance, once it has been graded Got it at least `KNOWN_AFTER` times and its last
 * answer was Got it. FSRS counts recall in whole days, so a card missed a moment ago still has a recall chance of 1.
 */
export const KNOWN_RECALL = 0.9;
export const KNOWN_AFTER = 2;

export type CardStatus = 'known' | 'learning' | 'new';
export type CardCounts = Record<CardStatus, number>;

const scheduler = fsrs(generatorParameters({ request_retention: 0.9, enable_fuzz: false }));

const toFsrs = (memory: CardMemory): FsrsCard => ({
	due: new Date(memory.last),
	stability: memory.stability,
	difficulty: memory.difficulty,
	elapsed_days: 0,
	scheduled_days: 0,
	learning_steps: memory.steps,
	reps: memory.reps,
	lapses: memory.lapses,
	state: memory.state,
	last_review: new Date(memory.last)
});

/**
 * Replay reviews of one card, oldest first, from what came before them. A review timed before the one ahead of it,
 * as after a clock change, counts as given at the same moment.
 */
export const replay = (base: CardMemory | undefined, reviews: readonly Review[]): CardMemory | undefined => {
	let memory = base;
	for (const review of reviews) {
		const time = Math.max(review.time, memory?.last ?? review.time);
		const before = memory ? toFsrs(memory) : createEmptyCard(new Date(time));
		const after = scheduler.next(before, new Date(time), review.grade === 1 ? Rating.Again : Rating.Good).card;
		memory = {
			stability: after.stability,
			difficulty: after.difficulty,
			state: after.state as CardMemory['state'],
			steps: after.learning_steps,
			reps: after.reps,
			lapses: after.lapses,
			last: time,
			gotIt: (memory?.gotIt ?? 0) + (review.grade === 3 ? 1 : 0),
			lastGrade: review.grade
		};
	}
	return memory;
};

/** Reviews by card id, each card's oldest first. */
const byCard = (reviews: readonly Review[]): Map<string, Review[]> => {
	const groups = new Map<string, Review[]>();
	for (const review of reviews) {
		const group = groups.get(review.card);
		if (group) group.push(review);
		else groups.set(review.card, [review]);
	}
	return groups;
};

/** Every reviewed card's memory, by card id. A card never reviewed has none. */
export const cardMemories = (data: PracticeData): Map<string, CardMemory> => {
	const memories = new Map<string, CardMemory>();
	const groups = byCard(data.reviews);
	for (const [card, base] of Object.entries(data.cardBase)) if (!groups.has(card)) memories.set(card, base);
	for (const [card, reviews] of groups) {
		const memory = replay(data.cardBase[card], reviews);
		if (memory) memories.set(card, memory);
	}
	return memories;
};

/** Save an answer to a card. Past `REVIEWS_KEPT` reviews, the oldest fold into `cardBase`. */
export const recordReview = (data: PracticeData, card: string, grade: Grade, time: number): PracticeData => {
	const reviews = [...data.reviews, { card, time, grade }];
	const excess = reviews.length - REVIEWS_KEPT;
	if (excess <= 0) return { ...data, reviews };
	const cardBase = { ...data.cardBase };
	for (const [id, folded] of byCard(reviews.slice(0, excess))) {
		const memory = replay(cardBase[id], folded);
		if (memory) cardBase[id] = memory;
	}
	return { ...data, reviews: reviews.slice(excess), cardBase };
};

/** The chance, 0 to 1, that a card is recalled at `now`. */
export const recallChance = (memory: CardMemory, now: number): number =>
	scheduler.get_retrievability(toFsrs(memory), new Date(Math.max(now, memory.last)), false);

/** Known, learning or new, from a card's memory, or its lack of one. */
export const cardStatus = (memory: CardMemory | undefined, now: number): CardStatus => {
	if (!memory) return 'new';
	const known = memory.lastGrade === 3 && memory.gotIt >= KNOWN_AFTER && recallChance(memory, now) >= KNOWN_RECALL;
	return known ? 'known' : 'learning';
};

/** How many of `cards` are known, learning and new. */
export const cardCounts = (data: PracticeData, cards: readonly Card[], now: number): CardCounts => {
	const memories = cardMemories(data);
	const counts: CardCounts = { known: 0, learning: 0, new: 0 };
	for (const card of cards) counts[cardStatus(memories.get(card.id), now)]++;
	return counts;
};

/**
 * How many cards are known, in words.
 *
 * @example knownLine({ known: 3, learning: 1, new: 0 }) // '3 of 4 known'
 */
export const knownLine = ({ known, learning, new: fresh }: CardCounts): string =>
	`${known} of ${known + learning + fresh} known`;

/**
 * The cards for one session of `size`, weakest first. Cards still learning come first, the lowest recall chance
 * first; then up to `NEW_PER_SESSION` new cards in the order of `cards`, which is concept order then deck order when
 * it comes from `allCards`; then known cards, the lowest recall chance first, fill what is left.
 */
export const pickSession = (data: PracticeData, cards: readonly Card[], size: number, now: number): Card[] => {
	const memories = cardMemories(data);
	const learning: { card: Card; recall: number }[] = [];
	const known: { card: Card; recall: number }[] = [];
	const fresh: Card[] = [];
	for (const card of cards) {
		const memory = memories.get(card.id);
		if (!memory) fresh.push(card);
		else (cardStatus(memory, now) === 'known' ? known : learning).push({ card, recall: recallChance(memory, now) });
	}
	const weakest = (list: typeof learning) => list.sort((a, b) => a.recall - b.recall).map(({ card }) => card);
	const session = weakest(learning).slice(0, size);
	session.push(...fresh.slice(0, Math.min(NEW_PER_SESSION, size - session.length)));
	session.push(...weakest(known).slice(0, size - session.length));
	return session;
};
