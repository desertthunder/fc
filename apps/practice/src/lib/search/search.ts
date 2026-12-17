import MiniSearch, { type SearchResult as Hit } from 'minisearch';
import type { PartInstrument, Tag } from '../concepts/types';
import { headingSlug } from '../lesson-text';
import { type ConceptCard, SEARCH_FILE, SEARCH_OPTIONS, type SearchDoc, type SearchFile } from './build';
import { type LinePart, markLine, searchWords } from './text';

/** The index once loaded in the browser. */
export type SearchIndex = { search: MiniSearch<SearchDoc>; concepts: ReadonlyMap<string, ConceptCard> };

/** Which kind of text matched. */
export type MatchKind = 'title' | 'heading' | 'drill' | 'text';

export type SearchResult = {
	concept: ConceptCard;
	/** The concept's main tag. */
	tag: Tag;
	instruments: PartInstrument[];
	kind: MatchKind;
	/** The line that matched, with the matching words marked. */
	line: LinePart[];
	/** The part the match is in, when it is not in the idea. */
	instrument?: PartInstrument;
	/** The slug of the heading to open at, when the match is a heading or text under one. */
	heading?: string;
	score: number;
};

export type SearchFilters = { tag?: Tag; instrument?: PartInstrument };

export const readSearchFile = (file: SearchFile): SearchIndex => ({
	search: MiniSearch.loadJS(file.index, SEARCH_OPTIONS),
	concepts: new Map(file.concepts.map((concept) => [concept.id, concept]))
});

let loading: Promise<SearchIndex> | undefined;

/**
 * Fetch and load the index, once: later calls get the same promise. A failed fetch is forgotten, so the next call
 * tries again.
 *
 * @param url The file's address, with the site's base, such as `asset(SEARCH_FILE)`.
 */
export const loadSearchIndex = (url = SEARCH_FILE, fetcher: typeof fetch = fetch): Promise<SearchIndex> =>
	(loading ??= fetcher(url)
		.then((response) => {
			if (!response.ok) throw new Error(`Search index: ${response.status} ${response.statusText}`);
			return response.json() as Promise<SearchFile>;
		})
		.then(readSearchFile)
		.catch((error: unknown) => {
			loading = undefined;
			throw error;
		}));

/** The line of `text` holding the most matched words: a line of names, or a sentence of prose. */
const bestLine = (text: string, matched: ReadonlySet<string>): string => {
	const lines = text.split(/\n|(?<=[.!?])\s+/).filter((line) => line.trim());
	const count = (line: string) => new Set(searchWords(line).filter((word) => matched.has(word))).size;
	return lines.reduce((best, line) => (count(line) > count(best) ? line : best), lines[0] ?? '');
};

/** A hit with the fields the index stores, which MiniSearch types loosely. */
type DocHit = Hit & Omit<SearchDoc, 'id'>;

/** What a hit shows: the kind of text it matched on, best first, and its line. */
const describeHit = (doc: DocHit): Pick<SearchResult, 'kind' | 'line' | 'heading' | 'instrument'> => {
	const fields = new Set(Object.values(doc.match).flat());
	const matched = new Set(doc.terms);
	const [kind, text]: [MatchKind, string] = fields.has('names')
		? ['title', doc.names ?? '']
		: fields.has('heading')
			? ['heading', doc.heading ?? '']
			: fields.has('drill')
				? ['drill', doc.drill ?? '']
				: ['text', [doc.summary, doc.body].filter(Boolean).join('\n')];
	return {
		kind,
		line: markLine(bestLine(text, matched), matched),
		instrument: doc.instrument,
		heading: doc.heading && (kind === 'heading' || kind === 'text') ? headingSlug(doc.heading) : undefined
	};
};

/**
 * Search the concepts. Every word typed must match, at the start of a word, with one letter wrong allowed in a word
 * of five letters or more. Each concept appears once, as its best match, best first and ties by title.
 */
export const searchConcepts = (index: SearchIndex, query: string, filters: SearchFilters = {}): SearchResult[] => {
	if (searchWords(query).length === 0) return [];
	const hits = index.search.search(query, {
		filter: (result) => {
			const hit = result as DocHit;
			const concept = index.concepts.get(hit.concept);
			if (!concept) return false;
			if (filters.tag && !concept.tags.includes(filters.tag)) return false;
			if (!filters.instrument) return true;
			return (
				(concept.instruments.length === 0 || concept.instruments.includes(filters.instrument)) &&
				(!hit.instrument || hit.instrument === filters.instrument)
			);
		}
	});
	const best = new Map<string, DocHit>();
	for (const hit of hits as DocHit[]) if (!best.has(hit.concept)) best.set(hit.concept, hit);
	return [...best.values()]
		.map((hit): SearchResult => {
			const concept = index.concepts.get(hit.concept) as ConceptCard;
			return { concept, tag: concept.tags[0], instruments: concept.instruments, score: hit.score, ...describeHit(hit) };
		})
		.sort((a, b) => b.score - a.score || a.concept.title.localeCompare(b.concept.title));
};
