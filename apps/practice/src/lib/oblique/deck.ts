import { CARDS } from './cards';

/** One card: its lines, and the slug that names it in the page's address. */
export type Card = { slug: string; lines: readonly string[] };

/** Where in the deck a person is: the shuffled order, by slug, and how many of it have been drawn. */
export type DeckState = { order: string[]; drawn: number };

/** Where the deck is kept in the browser, apart from the practice data. */
export const DECK_KEY = 'fc-oblique';

/** Cards over this many characters are set a size smaller so they fit the face. */
export const LONG_CARD = 80;

/**
 * @example slugOf(['Use fewer notes']) // 'use-fewer-notes'
 * @example slugOf(["Don't break the silence"]) // 'dont-break-the-silence'
 * @example slugOf([]) // 'blank'
 */
export const slugOf = (lines: readonly string[]): string =>
	lines
		.join(' ')
		.toLowerCase()
		.replaceAll(/['’]/g, '')
		.replaceAll(/[^a-z0-9]+/g, '-')
		.replaceAll(/^-|-$/g, '') || 'blank';

export const DECK: readonly Card[] = CARDS.map((lines) => ({ slug: slugOf(lines), lines }));

const BY_SLUG = new Map(DECK.map((card) => [card.slug, card]));

/** The card a slug names, or `undefined` for a missing or unknown one. */
export const cardBySlug = (slug: string | null | undefined): Card | undefined => (slug ? BY_SLUG.get(slug) : undefined);

/** What a screen reader says for a card. */
export const cardLabel = (card: Card): string => (card.lines.length ? card.lines.join(', ') : 'Blank card');

export const isLong = (card: Card): boolean => card.lines.join(' ').length > LONG_CARD;

/** Every slug in a new random order (Fisher–Yates). */
export const shuffle = (random: () => number = Math.random): string[] => {
	const order = DECK.map((card) => card.slug);
	for (let index = order.length - 1; index > 0; index--) {
		const other = Math.floor(random() * (index + 1));
		[order[index], order[other]] = [order[other], order[index]];
	}
	return order;
};

/**
 * The next card and the deck after it. When every card has come up, or there is no deck yet, the deck is shuffled
 * again first. A new shuffle never starts with the card that ended the last one, so no card shows twice in a row.
 */
export const drawCard = (
	state: DeckState | undefined,
	random: () => number = Math.random
): { card: Card; state: DeckState } => {
	let current = state;
	if (!current || current.drawn >= current.order.length) {
		const order = shuffle(random);
		const last = current?.order.at(-1);
		if (order.length > 1 && order[0] === last) [order[0], order[1]] = [order[1], order[0]];
		current = { order, drawn: 0 };
	}
	const card = BY_SLUG.get(current.order[current.drawn]) as Card;
	return { card, state: { order: current.order, drawn: current.drawn + 1 } };
};

type TextStore = Pick<Storage, 'getItem' | 'setItem'>;

/**
 * The saved deck, or `undefined` when there is none or it no longer holds exactly the cards there are now, such as
 * after the list changes.
 */
export const loadDeck = (store: TextStore): DeckState | undefined => {
	let saved: unknown;
	try {
		saved = JSON.parse(store.getItem(DECK_KEY) ?? 'null');
	} catch {
		return undefined;
	}
	if (typeof saved !== 'object' || saved === null) return undefined;
	const { order, drawn } = saved as Record<string, unknown>;
	if (!Array.isArray(order) || !Number.isInteger(drawn)) return undefined;
	const slugs = new Set(order);
	const sameCards = order.length === DECK.length && slugs.size === DECK.length && DECK.every((c) => slugs.has(c.slug));
	if (!sameCards || (drawn as number) < 0 || (drawn as number) > order.length) return undefined;
	return { order: order as string[], drawn: drawn as number };
};

/** Saves the deck. Returns false when the browser refuses, which only means the next visit shuffles again. */
export const saveDeck = (store: TextStore, state: DeckState): boolean => {
	try {
		store.setItem(DECK_KEY, JSON.stringify(state));
		return true;
	} catch {
		return false;
	}
};
