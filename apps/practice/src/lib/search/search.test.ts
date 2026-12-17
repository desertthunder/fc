import { describe, expect, it, vi } from 'vitest';
import { CONCEPTS } from '../concepts';
import { PART_INSTRUMENTS } from '../concepts/types';
import { buildSearchFile, SEARCH_FILE, type SearchFile, SEARCH_OPTIONS } from './build';
import { loadSearchIndex, readSearchFile, type SearchResult, searchConcepts } from './search';

/** The file as the browser gets it: through JSON, as the build writes it. */
const file = JSON.parse(JSON.stringify(buildSearchFile())) as SearchFile;
const index = readSearchFile(file);
const ids = (results: SearchResult[]) => results.map((result) => result.concept.id);
const find = (query: string, filters = {}) => ids(searchConcepts(index, query, filters));
const marked = (result: SearchResult) => result.line.filter((part) => part.marked).map((part) => part.text);

describe('the index file', () => {
	it('has one entry per concept, per section of the idea and of each part, and per drill', () => {
		const expected = CONCEPTS.reduce(
			(sum, concept) =>
				sum +
				1 +
				concept.sections.length +
				concept.ear.length +
				PART_INSTRUMENTS.reduce(
					(count, instrument) =>
						count + (concept.parts[instrument]?.sections.length ?? 0) + (concept.parts[instrument]?.drills.length ?? 0),
					0
				),
			0
		);
		expect(index.search.documentCount).toBe(expected);
		expect(file.concepts.map((concept) => concept.id)).toEqual(CONCEPTS.map((concept) => concept.id));
	});

	it('holds the text of every instrument part', () => {
		expect(searchConcepts(index, 'palm muting')[0]).toMatchObject({ instrument: 'guitar', kind: 'heading' });
		expect(searchConcepts(index, 'flam tap')[0]).toMatchObject({ instrument: 'pad', kind: 'drill' });
		expect(searchConcepts(index, 'E phrygian')[0]).toMatchObject({ instrument: 'keys', kind: 'drill' });
	});

	it('weighs names 10, headings 6, summaries 4, drill titles 3 and body text 1', () => {
		expect(SEARCH_OPTIONS.searchOptions?.boost).toEqual({ names: 10, heading: 6, summary: 4, drill: 3, body: 1 });
		const strum = searchConcepts(index, 'strum');
		expect(strum.slice(0, 2).map((result) => result.kind)).toEqual(['title', 'title']);
		expect(strum.at(-1)?.kind).toBe('text');
	});
});

describe('loadSearchIndex', () => {
	it('fetches the file once, and again only after a failure', async () => {
		const fetcher = vi
			.fn<typeof fetch>()
			.mockResolvedValueOnce(new Response('', { status: 500 }))
			.mockResolvedValue(Response.json(file));
		await expect(loadSearchIndex(SEARCH_FILE, fetcher)).rejects.toThrow('500');
		const first = await loadSearchIndex(SEARCH_FILE, fetcher);
		const second = await loadSearchIndex(SEARCH_FILE, fetcher);
		expect(second).toBe(first);
		expect(fetcher).toHaveBeenCalledTimes(2);
		expect(fetcher).toHaveBeenLastCalledWith(SEARCH_FILE);
		expect(ids(searchConcepts(first, 'aeolian'))).toEqual(['natural-minor']);
	});
});

describe('searchConcepts', () => {
	it('needs every word typed to match', () => {
		expect(find('palm muting')).toEqual(['power-chords']);
		expect(find('palm zebra')).toEqual([]);
		expect(find('   ')).toEqual([]);
	});

	it('matches the start of a word', () => {
		expect(find('penta')[0]).toBe('pentatonic-scales');
		expect(find('paradid')).toContain('diddles-and-rolls');
	});

	it('allows one wrong letter in a word of five letters or more, and none in a shorter one', () => {
		expect(find('pentatonc')[0]).toBe('pentatonic-scales');
		expect(find('chard')).toContain('triads');
		expect(find('chrd')).toEqual([]);
	});

	it('finds the same things whatever way a sharp, a flat or a degree is spelled', () => {
		expect(find('F#')).toEqual(find('F sharp'));
		expect(find('F♯')).toEqual(find('F sharp'));
		expect(find('F sharp')).toContain('harmonic-and-melodic-minor');
		expect(find('B♭')).toEqual(find('Bb'));
		expect(find('B flat')).toEqual(find('Bb'));
		expect(find('ii-V-I')).toEqual(find('2 5 1'));
		expect(find('ii V I')).toEqual(find('2 5 1'));
		expect(find('hammer-ons')).toEqual(find('hammer ons'));
		expect(find('AEOLIAN')).toEqual(find('aéolian'));
	});

	it('gives the concept, its main tag and instruments, what matched and the line with its words marked', () => {
		const [result] = searchConcepts(index, 'palm muting');
		expect(result).toMatchObject({
			concept: { id: 'power-chords', title: 'Power chords' },
			tag: 'chords',
			instruments: ['guitar'],
			kind: 'heading',
			heading: 'palm-muting'
		});
		expect(marked(result)).toEqual(['Palm', 'muting']);
	});

	it('names the kind of text matched, and a heading only for text under one', () => {
		const title = searchConcepts(index, 'aeolian')[0];
		expect(title).toMatchObject({ kind: 'title', heading: undefined });
		expect(marked(title)).toEqual(['Aeolian']);
		const drill = searchConcepts(index, 'double paradiddle').find((result) => result.kind === 'drill');
		expect(drill?.concept.id).toBe('diddles-and-rolls');
		const text = searchConcepts(index, 'bony side')[0];
		expect(text).toMatchObject({
			concept: { id: 'barre-chords' },
			kind: 'text',
			heading: 'where-the-index-finger-lies'
		});
		expect(marked(text)).toEqual(['bony', 'side,', 'side']);
	});

	it('lists each concept once, best first, with ties by title', () => {
		const results = searchConcepts(index, 'scale');
		expect(new Set(ids(results)).size).toBe(results.length);
		for (const [at, result] of results.entries()) {
			const before = results[at - 1];
			if (!before) continue;
			expect(before.score).toBeGreaterThanOrEqual(result.score);
			if (before.score === result.score)
				expect(before.concept.title.localeCompare(result.concept.title)).toBeLessThan(0);
		}
		const grid = file.concepts.find((concept) => concept.id === 'sixteenth-note-grid')!;
		const twin = { ...grid, id: 'twin', title: 'A twin' };
		const tied = readSearchFile({ ...file, concepts: [...file.concepts, twin] });
		tied.search.add({ id: -1, concept: 'twin', names: grid.title });
		tied.search.add({ id: -2, concept: grid.id, names: grid.title });
		const [first, second] = searchConcepts(tied, grid.title);
		expect(first.score).toBe(second.score);
		expect([first.concept.title, second.concept.title]).toEqual(['A twin', grid.title]);
	});

	it('narrows to a tag', () => {
		expect(find('pentatonic')).toContain('pentatonic-scales');
		const technique = find('pentatonic', { tag: 'technique' });
		expect(technique).not.toContain('pentatonic-scales');
		expect(technique).toContain('bends-and-vibrato');
	});

	it('narrows to concepts with a part on an instrument, and to matches in the idea or that part', () => {
		const keys = find('pentatonic', { instrument: 'keys' });
		expect(keys).toContain('pentatonic-scales');
		expect(keys).not.toContain('bends-and-vibrato');
		expect(find('palm muting', { instrument: 'keys' })).toEqual([]);
		expect(find('roll', { instrument: 'pad' })[0]).toBe('diddles-and-rolls');
	});

	it('keeps a concept with no part on every instrument', () => {
		for (const instrument of ['keys', 'guitar', 'pad'] as const)
			expect(find('chorus', { instrument }), instrument).toContain('song-sections');
	});
});
