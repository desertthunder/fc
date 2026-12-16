import { resolve } from '$app/paths';
import type { SearchResult } from './search';
import type { Shortcut } from './shortcuts';
import { resultTail, type ResultRow } from './links';
import { type LibraryAddress, librarySearch } from '../library';

/**
 * The lookup page each shortcut opens.
 *
 * TODO: add `scales` once the Scales page is at `/reference/scales`. Until then a scale shortcut is not shown.
 */
const LOOKUP_PAGES: Partial<Record<Shortcut['page'], string>> = {
	chords: resolve('/(app)/reference/chords'),
	progressions: resolve('/(app)/reference/progressions')
};

/** Whether a shortcut's page exists yet. */
export const hasLookupPage = (shortcut: Shortcut): boolean => shortcut.page in LOOKUP_PAGES;

export const shortcutHref = (shortcut: Shortcut): string => `${LOOKUP_PAGES[shortcut.page]}${shortcut.search}`;

export const resultHref = (result: SearchResult): string =>
	`${resolve('/(app)/concepts/[id]', { id: result.concept.id })}${resultTail(result)}`;

export const rowHref = (row: ResultRow): string =>
	'shortcut' in row ? shortcutHref(row.shortcut) : resultHref(row.result);

export const libraryHref = (address: LibraryAddress = { q: '' }): string =>
	`${resolve('/(app)/library')}${librarySearch(address)}`;
