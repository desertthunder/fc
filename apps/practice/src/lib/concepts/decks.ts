import { FRET_NOTE_DECK, KEY_CHORD_DECK, SEVENTH_DECK, TRIAD_DECK } from './chord-decks';
import { INTERVAL_DECK, KEY_SIGNATURE_DECK, MAJOR_KEY_DECK, SCALE_DECK, STAFF_NOTE_DECK } from './note-decks';
import type { Card } from './types';

/** A deck of cards made from `@fc/theory` rather than written by hand, so each card is right by construction. */
export type Deck = {
	/** The middle of each card's id, such as `interval` in `gen:interval:m3:E`. Never change one that has shipped. */
	id: string;
	/** Every card in the deck. Called once, the first time any card is asked for. */
	cards: () => Card[];
};

/** Every generated deck. A new deck is one line here. */
export const DECKS: readonly Deck[] = [
	INTERVAL_DECK,
	KEY_SIGNATURE_DECK,
	MAJOR_KEY_DECK,
	SCALE_DECK,
	STAFF_NOTE_DECK,
	TRIAD_DECK,
	SEVENTH_DECK,
	KEY_CHORD_DECK,
	FRET_NOTE_DECK
];
