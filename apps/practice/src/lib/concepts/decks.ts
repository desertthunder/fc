import type { Card } from './types';

/** A deck of cards made from `@fc/theory` rather than written by hand, so each card is right by construction. */
export type Deck = {
	/** The middle of each card's id, such as `interval` in `gen:interval:m3:E`. Never change one that has shipped. */
	id: string;
	/** Every card in the deck. Called once, the first time any card is asked for. */
	cards: () => Card[];
};

/** The id of a generated card: its deck, then the inputs it was made from, such as `gen:interval:m3:E`. */
export const generatedId = (deck: string, ...inputs: readonly (string | number)[]): string =>
	['gen', deck, ...inputs].join(':');

/** Every generated deck. A new deck is one line here. */
export const DECKS: readonly Deck[] = [];
