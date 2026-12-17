import { resolve } from '$app/paths';
import type { SearchResult } from './search';
import type { Shortcut } from './shortcuts';
import { resultTail, type ResultRow } from './links';
import { type LibraryAddress, librarySearch } from '../library';

/** The page each shortcut opens. */
const LOOKUP_PAGES: Readonly<Record<Shortcut['page'], string>> = {
	cards: resolve('/(app)/cards'),
	chords: resolve('/(app)/reference/chords'),
	progressions: resolve('/(app)/reference/progressions'),
	scales: resolve('/(app)/reference/scales')
};

export const shortcutHref = (shortcut: Shortcut): string => `${LOOKUP_PAGES[shortcut.page]}${shortcut.search}`;

export const resultHref = (result: SearchResult): string =>
	`${resolve('/(app)/concepts/[id]', { id: result.concept.id })}${resultTail(result)}`;

export const rowHref = (row: ResultRow): string =>
	'shortcut' in row ? shortcutHref(row.shortcut) : resultHref(row.result);

export const libraryHref = (address: LibraryAddress = { q: '' }): string =>
	`${resolve('/(app)/library')}${librarySearch(address)}`;
