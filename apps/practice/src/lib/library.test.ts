import { describe, expect, it } from 'vitest';
import { CONCEPTS, findConcept, mainTag } from './concepts';
import { TAGS } from './concepts/types';
import { countConcepts, libraryTopics, librarySearch, readLibraryAddress } from './library';

describe('the Library address', () => {
	it('reads the search and both filters, and ignores a tag or instrument the site does not have', () => {
		expect(readLibraryAddress(new URLSearchParams('q=minor&tag=scales&on=guitar'))).toEqual({
			q: 'minor',
			tag: 'scales',
			on: 'guitar'
		});
		expect(readLibraryAddress(new URLSearchParams('tag=lessons&on=ukulele'))).toEqual({ q: '' });
	});

	it('writes only what is set, and reads back what it wrote', () => {
		expect(librarySearch({ q: '' })).toBe('');
		expect(librarySearch({ q: 'ii V I', on: 'keys' })).toBe('?q=ii+V+I&on=keys');
		const address = { q: 'F#', tag: 'chords', on: 'pad' } as const;
		expect(readLibraryAddress(new URLSearchParams(librarySearch(address)))).toEqual(address);
	});
});

describe('libraryTopics', () => {
	it('lists every concept once, under its main tag, in the order of the tags and of the registry', () => {
		const topics = libraryTopics({});
		expect(topics.flatMap((topic) => topic.concepts)).toHaveLength(CONCEPTS.length);
		for (const topic of topics) {
			expect(topic.concepts.every((concept) => mainTag(concept) === topic.tag)).toBe(true);
			const order = topic.concepts.map((concept) => CONCEPTS.indexOf(concept));
			expect(order).toEqual([...order].sort((a, b) => a - b));
		}
		const tagOrder = TAGS.map((tag) => tag.id);
		const shown = topics.map((topic) => tagOrder.indexOf(topic.tag));
		expect(shown).toEqual([...shown].sort((a, b) => a - b));
	});

	it('with one tag picked shows one section of every concept with that tag, main or not', () => {
		const topics = libraryTopics({ tag: 'scales' });
		expect(topics.map((topic) => topic.tag)).toEqual(['scales']);
		expect(topics[0].concepts).toContain(findConcept('thirds-and-sixths'));
		expect(topics[0].concepts.every((concept) => concept.tags.includes('scales'))).toBe(true);
	});

	it('with an instrument picked keeps concepts with a part for it or with no part, and drops empty sections', () => {
		const topics = libraryTopics({ on: 'pad' });
		const concepts = topics.flatMap((topic) => topic.concepts);
		expect(concepts.length).toBeGreaterThan(0);
		expect(concepts.every((concept) => concept.parts.pad || Object.keys(concept.parts).length === 0)).toBe(true);
		expect(concepts).toContain(findConcept('song-sections'));
		expect(topics.every((topic) => topic.concepts.length > 0)).toBe(true);
		expect(libraryTopics({ tag: 'scales', on: 'pad' })).toEqual([]);
	});

	it('counts concepts in words', () => {
		expect([countConcepts(1), countConcepts(8)]).toEqual(['1 concept', '8 concepts']);
	});
});
