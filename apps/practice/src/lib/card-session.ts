/**
 * One run through a set of flash cards: which card is up, what each was graded and which come back.
 *
 * Grades are saved to practice data as they are given, by the page. This module only keeps the order, so ending a
 * session early loses nothing.
 */

import { cardMemories, cardStatus } from './card-progress';
import { cardsIn } from './card-topics';
import { cardShows, conceptCards } from './concepts/cards';
import type { Card, CardSide, Tag } from './concepts/types';
import { figureName, isFigure } from './figures';
import { textParts } from './lesson-text';
import { lookupLink } from './lookup-concepts';
import type { Grade, Instrument, PracticeData } from './progress';

/** A card graded Missed it comes back after this many other cards, or last if fewer are left. */
export const MISSED_COMES_BACK_AFTER = 3;

export type SessionAnswer = { card: Card; grade: Grade };

export type CardSession = {
	/** The cards in the order they are shown. A missed card is in it twice. */
	queue: readonly Card[];
	/** The index in `queue` of the card that is up. Equal to the queue's length once every card is graded. */
	at: number;
	/** Every grade given, in order. */
	answers: readonly SessionAnswer[];
};

export const startSession = (cards: readonly Card[]): CardSession => ({ queue: [...cards], at: 0, answers: [] });

export const currentCard = (session: CardSession): Card | undefined => session.queue[session.at];

export const sessionDone = (session: CardSession): boolean => session.at >= session.queue.length;

/**
 * Grade the card that is up and move to the next. A card missed for the first time in this session is put back
 * `MISSED_COMES_BACK_AFTER` cards later; a card that already came back is not put back again.
 */
export const gradeCard = (session: CardSession, grade: Grade): CardSession => {
	const card = currentCard(session);
	if (!card) return session;
	const queue = [...session.queue];
	const comesBack = grade === 1 && queue.filter((other) => other.id === card.id).length === 1;
	if (comesBack) queue.splice(Math.min(session.at + 1 + MISSED_COMES_BACK_AFTER, queue.length), 0, card);
	return { queue, at: session.at + 1, answers: [...session.answers, { card, grade }] };
};

export type SessionResult = { got: number; missed: number; missedCards: Card[] };

/** How the session went. Each grade counts, so a card that came back counts twice. Missed cards are listed once. */
export const sessionResult = (session: CardSession): SessionResult => {
	const got = session.answers.filter((answer) => answer.grade === 3).length;
	const missedCards = [
		...new Map(session.answers.filter((answer) => answer.grade === 1).map(({ card }) => [card.id, card])).values()
	];
	return { got, missed: session.answers.length - got, missedCards };
};

/**
 * The line under the score.
 *
 * @example resultLine({ got: 16, missed: 4, missedCards: [] }) // '20 cards: 16 got, 4 missed.'
 */
export const resultLine = ({ got, missed }: SessionResult): string =>
	`${got + missed} ${got + missed === 1 ? 'card' : 'cards'}: ${got} got, ${missed} missed.`;

/**
 * The cards a session draws from: one concept's, or every card in the picked topics. Only cards shown on the
 * instrument the site is on are included.
 */
export const sessionPool = (
	cards: readonly Card[],
	instrument: Instrument,
	from: { concept: string } | { topics: readonly Tag[] | 'all' }
): Card[] => {
	const picked = 'concept' in from ? conceptCards(from.concept, cards) : cardsIn(cards, from.topics);
	return picked.filter((card) => cardShows(card, instrument));
};

/**
 * One side of a card as one line of plain text, for a list: its first paragraph, with links read as their names, or
 * the name of its first figure when it has no text.
 */
export const sideLine = (side: CardSide, linkName: (id: string) => string | undefined): string => {
	const text = side.find((block) => !isFigure(block));
	if (text && !isFigure(text))
		return textParts(text.text)
			.map((part) => {
				if ('text' in part) return part.text;
				if ('label' in part) return part.label;
				if ('lookup' in part) return lookupLink(part.lookup, part.query).label;
				return linkName(part.lesson) ?? '';
			})
			.join('');
	const figure = side.find(isFigure);
	return figure && isFigure(figure) ? figureName(figure) : '';
};

/** How many of `cards` were not Known in `before` and are Known in `after`. */
export const movedToKnown = (
	cards: readonly Card[],
	before: { data: PracticeData; now: number },
	after: { data: PracticeData; now: number }
): number => {
	const was = cardMemories(before.data);
	const is = cardMemories(after.data);
	const ids = new Set(cards.map((card) => card.id));
	return [...ids].filter(
		(id) => cardStatus(was.get(id), before.now) !== 'known' && cardStatus(is.get(id), after.now) === 'known'
	).length;
};
