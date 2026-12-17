import type { SearchResult } from './search';
import type { Shortcut } from './shortcuts';

/** How a result row names the page a shortcut opens. */
export const SHORTCUT_KINDS: Readonly<Record<Shortcut['page'], string>> = {
	cards: 'Page',
	chords: 'Chord',
	progressions: 'Progression',
	scales: 'Scale'
};

/** What follows a concept's path for a result: the part the match is in, and the heading to open at. */
export const resultTail = ({ instrument, heading }: Pick<SearchResult, 'instrument' | 'heading'>): string =>
	`${instrument ? `?on=${instrument}` : ''}${heading ? `#${heading}` : ''}`;

/** One row of results: a lookup page, or a concept. */
export type ResultRow = { shortcut: Shortcut } | { result: SearchResult };

/** How many results the header's list shows. */
export const HEADER_RESULTS = 6;

/** The rows for a search: the shortcuts first, then the concepts, cut to `max`. */
export const resultRows = (
	shortcuts: readonly Shortcut[],
	results: readonly SearchResult[],
	max = Infinity
): ResultRow[] =>
	[...shortcuts.map((shortcut) => ({ shortcut })), ...results.map((result) => ({ result }))].slice(0, max);
