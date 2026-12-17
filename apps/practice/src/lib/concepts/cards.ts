import { DECKS, type Deck } from './decks';
import { CONCEPTS, findConcept } from './index';
import type { Card, CardSide, Concept } from './types';
import { isFigure } from '../figures';
import type { Instrument } from '../progress';

let every: readonly Card[] | undefined;

/** Every card: each concept's written cards in the registry's order, then each deck's in the order of `DECKS`. */
export const allCards = (): readonly Card[] =>
	(every ??= [...CONCEPTS.flatMap((concept) => concept.cards), ...DECKS.flatMap((deck) => deck.cards())]);

/** One concept's cards, written and generated, in the order of `allCards`. */
export const conceptCards = (id: string, cards: readonly Card[] = allCards()): Card[] =>
	cards.filter((card) => card.concept === id);

/** Whether a card shows on an instrument: a card of one part only on that part's instrument, any other card always. */
export const cardShows = (card: Card, instrument: Instrument): boolean =>
	!card.instrument || card.instrument === instrument;

/** A side with nothing on it, or only blank text. */
const emptySide = (side: CardSide) => side.every((block) => !isFigure(block) && block.text.trim() === '');

/** Why an id is not in the shape `<concept>:<slug>` or `gen:<deck>:<inputs>`, or undefined when it is. */
const idProblem = (card: Card, decks: readonly Deck[]): string | undefined => {
	const [first, deck, ...rest] = card.id.split(':');
	if (first === 'gen') {
		if (!decks.some((other) => other.id === deck)) return `${card.id} names the unknown deck ${deck}`;
		if (rest.length === 0 || rest.includes('')) return `${card.id} has no inputs after its deck`;
		return undefined;
	}
	if (first !== card.concept || !deck || rest.length > 0) return `${card.id} is not ${card.concept}: and one slug`;
	return undefined;
};

/**
 * What is wrong with the cards: a repeated id, an id out of shape, a concept that does not exist, a written card filed
 * under another concept, an empty side, or an instrument the concept has no part for.
 */
export const cardProblems = (
	cards: readonly Card[],
	concepts: readonly Concept[] = CONCEPTS,
	decks: readonly Deck[] = DECKS
): string[] => {
	const problems: string[] = [];
	const ids = new Set<string>();
	for (const card of cards) {
		if (ids.has(card.id)) problems.push(`${card.id} is used twice`);
		ids.add(card.id);
		const idWrong = idProblem(card, decks);
		if (idWrong) problems.push(idWrong);
		if (emptySide(card.front)) problems.push(`${card.id} has an empty front`);
		if (emptySide(card.back)) problems.push(`${card.id} has an empty back`);
		const concept = findConcept(card.concept, concepts);
		if (!concept) {
			problems.push(`${card.id} belongs to ${card.concept}, which does not exist`);
			continue;
		}
		if (card.instrument && !concept.parts[card.instrument])
			problems.push(`${card.id} is for ${card.instrument}, which ${concept.id} has no part for`);
	}
	for (const concept of concepts)
		for (const card of concept.cards)
			if (card.concept !== concept.id) problems.push(`${card.id} is written in ${concept.id}`);
	return problems;
};
