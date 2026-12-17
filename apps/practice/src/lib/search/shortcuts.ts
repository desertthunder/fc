import { parseChordSymbol, parseProgression, parseScale, SCALES } from '@fc/theory';
import { chordSearch, pickedSymbol, ROOT_NAMES } from '../chord-reference';
import { keyName, progressionNumerals, progressionSearch } from '../progression-reference';

/** A page that what was typed opens on, shown above the concepts. */
export type Shortcut = {
	page: 'cards' | 'chords' | 'progressions' | 'scales';
	/** What is opened, such as "Am7", "ii V I" or "D Dorian". */
	label: string;
	/** The search part of the page's address. */
	search: string;
};

/** How a root is written in an address: `#` and `b`, so it types on any keyboard. */
const rootParam = (root: number) => ROOT_NAMES[root].replace('♯', '#').replace('♭', 'b');

const chordShortcut = (text: string): Shortcut | undefined => {
	// Only a capital letter starts a chord, so a word such as "a" or "e" stays a search.
	if (!/^[A-G]/.test(text)) return undefined;
	try {
		const chord = parseChordSymbol(text);
		return { page: 'chords', label: pickedSymbol(chord), search: chordSearch(chord) };
	} catch {
		return undefined;
	}
};

const progressionShortcut = (text: string): Shortcut | undefined => {
	const read = parseProgression(text);
	if (!read) return undefined;
	const { progression, key } = read;
	const said =
		progression === 'blues'
			? 'Twelve-bar blues'
			: progressionNumerals(progression, 'major')
					.split(' ')
					.filter((numeral, index, all) => index === 0 || numeral !== all[index - 1])
					.join(' ');
	if (key === undefined)
		return { page: 'progressions', label: said, search: `?${new URLSearchParams({ progression })}` };
	const picked = { key, scale: 'major' as const, progression };
	return { page: 'progressions', label: `${said} in ${keyName(picked)}`, search: progressionSearch(picked) };
};

const scaleShortcut = (text: string): Shortcut | undefined => {
	const read = parseScale(text);
	if (!read) return undefined;
	return {
		page: 'scales',
		label: `${ROOT_NAMES[read.root]} ${SCALES[read.scale].name}`,
		search: `?${new URLSearchParams({ root: rootParam(read.root), scale: read.scale })}`
	};
};

/** The Cards page, for "cards", "flash cards" or the start of either, from three letters. */
const cardsShortcut = (text: string): Shortcut | undefined => {
	const typed = text.toLowerCase().replace(/\s+/g, ' ');
	const names = ['cards', 'flash cards', 'flashcards'];
	return typed.length >= 3 && names.some((name) => name.startsWith(typed))
		? { page: 'cards', label: 'Cards', search: '' }
		: undefined;
};

/** The Cards, chord, progression and scale shortcuts for what was typed, in that order. Most text has none. */
export const searchShortcuts = (query: string): Shortcut[] => {
	const text = query.trim();
	return [cardsShortcut(text), chordShortcut(text), progressionShortcut(text), scaleShortcut(text)].filter(
		(shortcut) => shortcut !== undefined
	);
};
