import { describe, expect, it } from 'vitest';
import {
	cardBySlug,
	cardLabel,
	DECK,
	DECK_KEY,
	type DeckState,
	drawCard,
	isLong,
	loadDeck,
	saveDeck,
	slugOf
} from './deck';

const fakeStorage = (initial: Record<string, string> = {}) => {
	const items = new Map(Object.entries(initial));
	return {
		items,
		getItem: (key: string) => items.get(key) ?? null,
		setItem: (key: string, value: string) => void items.set(key, value)
	};
};

/** A repeatable stand-in for `Math.random`. */
const seeded = (seed: number) => () => {
	seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
	return seed / 2_147_483_648;
};

/** Draws `times` cards in a row, returning their slugs and the deck after them. */
const drawMany = (times: number, state?: DeckState, random = seeded(7)) => {
	const slugs: string[] = [];
	let deck = state;
	for (let index = 0; index < times; index++) {
		const next = drawCard(deck, random);
		slugs.push(next.card.slug);
		deck = next.state;
	}
	return { slugs, deck };
};

describe('the cards', () => {
	it('gives every card its own slug', () => {
		expect(new Set(DECK.map((card) => card.slug)).size).toBe(DECK.length);
	});

	it('turns lines into a slug for the address', () => {
		expect(slugOf(['Use fewer notes'])).toBe('use-fewer-notes');
		expect(slugOf(['What would your closest friend do?'])).toBe('what-would-your-closest-friend-do');
		expect(slugOf(["Don't break the silence"])).toBe('dont-break-the-silence');
		expect(slugOf([])).toBe('blank');
	});

	it('keeps a dashed card as one card with a line for each item', () => {
		expect(cardBySlug('lowest-common-denominator-check-single-beat-single-note-single-riff')?.lines).toEqual([
			'Lowest common denominator check',
			'single beat',
			'single note',
			'single riff'
		]);
	});

	it('fixes the spacing and quotes of the source list', () => {
		const text = DECK.flatMap((card) => card.lines);
		expect(text).toContain('Into the impossible');
		expect(text).toContain('Define an area as "safe" and use it as an anchor');
		expect(text.filter((line) => /\s{2}|`|^-/.test(line))).toEqual([]);
	});

	it('says "Blank card" for the blank card and the lines for any other', () => {
		expect(cardLabel({ slug: 'blank', lines: [] })).toBe('Blank card');
		expect(cardLabel({ slug: 'bridges-build-burn', lines: ['Bridges', 'build', 'burn'] })).toBe('Bridges, build, burn');
	});

	it('marks a card over 80 characters as long', () => {
		expect(isLong({ slug: 'a', lines: ['x'.repeat(80)] })).toBe(false);
		expect(isLong({ slug: 'a', lines: ['x'.repeat(81)] })).toBe(true);
	});
});

describe('cardBySlug', () => {
	it('finds a card by its slug', () => {
		expect(cardBySlug('use-fewer-notes')?.lines).toEqual(['Use fewer notes']);
		expect(cardBySlug('blank')?.lines).toEqual([]);
	});

	it('finds nothing for an unknown or missing slug', () => {
		expect(cardBySlug('no-such-card')).toBeUndefined();
		expect(cardBySlug(null)).toBeUndefined();
		expect(cardBySlug('')).toBeUndefined();
	});
});

describe('drawing', () => {
	it('brings every card up once before any repeats', () => {
		const { slugs } = drawMany(DECK.length);
		expect(slugs.toSorted()).toEqual(DECK.map((card) => card.slug).toSorted());
	});

	it('shuffles again once every card has come up, without repeating the last card first', () => {
		for (const seed of [1, 2, 3, 4, 5]) {
			const { slugs, deck } = drawMany(DECK.length, undefined, seeded(seed));
			const after = drawCard(deck, seeded(seed + 10));
			expect(after.state.drawn).toBe(1);
			expect(after.card.slug).not.toBe(slugs.at(-1));
		}
	});

	it('carries on from a stored deck after a reload instead of starting over', () => {
		const store = fakeStorage();
		const first = drawMany(5);
		saveDeck(store, first.deck as DeckState);

		const reloaded = loadDeck(store);
		expect(reloaded).toEqual(first.deck);

		const rest = drawMany(DECK.length - 5, reloaded);
		expect(new Set([...first.slugs, ...rest.slugs]).size).toBe(DECK.length);
	});

	it('keeps the deck under its own key', () => {
		const store = fakeStorage();
		saveDeck(store, drawCard(undefined).state);
		expect([...store.items.keys()]).toEqual([DECK_KEY]);
	});
});

describe('loadDeck', () => {
	it('finds nothing when no deck is stored', () => {
		expect(loadDeck(fakeStorage())).toBeUndefined();
	});

	it('drops a stored deck that is not JSON or not a deck', () => {
		for (const text of ['{', '[]', '{"order":"x","drawn":0}', '{"order":[],"drawn":0}']) {
			expect(loadDeck(fakeStorage({ [DECK_KEY]: text }))).toBeUndefined();
		}
	});

	it('drops a stored deck that no longer holds the same cards', () => {
		const { order } = drawCard(undefined).state;
		const swapped = [...order.slice(1), 'a-card-that-was-removed'];
		expect(loadDeck(fakeStorage({ [DECK_KEY]: JSON.stringify({ order: swapped, drawn: 0 }) }))).toBeUndefined();
		const twice = [order[0], ...order.slice(0, -1)];
		expect(loadDeck(fakeStorage({ [DECK_KEY]: JSON.stringify({ order: twice, drawn: 0 }) }))).toBeUndefined();
	});

	it('drops a stored position outside the deck', () => {
		const { order } = drawCard(undefined).state;
		expect(loadDeck(fakeStorage({ [DECK_KEY]: JSON.stringify({ order, drawn: -1 }) }))).toBeUndefined();
		expect(loadDeck(fakeStorage({ [DECK_KEY]: JSON.stringify({ order, drawn: order.length + 1 }) }))).toBeUndefined();
	});
});

describe('saveDeck', () => {
	it('reports a browser that refuses to save', () => {
		const refusing = {
			getItem: () => null,
			setItem: () => {
				throw new Error('QuotaExceededError');
			}
		};
		expect(saveDeck(refusing, drawCard(undefined).state)).toBe(false);
	});
});
