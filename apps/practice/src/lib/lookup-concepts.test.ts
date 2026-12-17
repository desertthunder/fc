import { CHORD_QUALITIES, PROGRESSIONS, SCALES } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { CONCEPTS, findConcept } from './concepts';
import type { Concept } from './concepts/types';
import { textParts } from './lesson-text';
import { CHORD_CONCEPTS, lookupLink, PROGRESSION_CONCEPTS, SCALE_CONCEPTS, UNWRITTEN } from './lookup-concepts';

/** Each table, named for the page it serves, with what that page can pick. */
const TABLES = [
	{ page: 'Chords', table: CHORD_CONCEPTS as Readonly<Record<string, string>>, picks: [...CHORD_QUALITIES] },
	{ page: 'Progressions', table: PROGRESSION_CONCEPTS, picks: Object.keys(PROGRESSIONS) },
	{ page: 'Scales', table: SCALE_CONCEPTS, picks: Object.keys(SCALES) }
];

/** Each unwritten concept a lookup page waits for, with the picks it would explain, such as "Sus and add chords: sus2, …". */
const waiting = Object.entries(UNWRITTEN).map(([id, title]) => {
	const picks = TABLES.flatMap(({ page, table }) =>
		Object.entries(table)
			.filter(([, named]) => named === id)
			.map(([pick]) => `${pick || 'major'} on ${page}`)
	);
	return `${title}: ${picks.join(', ')}`;
});

describe('the concept tables', () => {
	it.each(TABLES)('maps every pick on the $page page to one concept', ({ table, picks }) => {
		expect(Object.keys(table).toSorted()).toEqual(picks.toSorted());
	});

	it.each(TABLES)('names only concepts that exist or are planned on the $page page', ({ table }) => {
		for (const [pick, id] of Object.entries(table))
			expect(findConcept(id) ?? UNWRITTEN[id], `${pick || 'major'} names ${id}`).toBeDefined();
	});

	it('drops a planned concept from the waiting list once it is written', () => {
		expect(Object.keys(UNWRITTEN).filter((id) => findConcept(id))).toEqual([]);
	});

	it('uses every planned concept somewhere', () => {
		const used = new Set(TABLES.flatMap(({ table }) => Object.values(table)));
		expect(Object.keys(UNWRITTEN).filter((id) => !used.has(id))).toEqual([]);
	});

	it('links the examples the plan gives', () => {
		expect(CHORD_CONCEPTS.sus4).toBe('sus-and-add-chords');
		expect(SCALE_CONCEPTS.dorian).toBe('modes');
		expect(PROGRESSION_CONCEPTS['251']).toBe('ii-v-i');
		expect(findConcept(CHORD_CONCEPTS.m7)?.title).toBe('Seventh chords');
	});

	// One line in the test report for each concept not written yet, so none is forgotten.
	for (const line of waiting) it.todo(`waiting for ${line}`);
});

describe('lookupLink', () => {
	it('opens a chord on the Chords page and names it', () => {
		expect(lookupLink('chords', 'root=G&type=7')).toEqual({
			page: 'chords',
			search: '?root=G&type=7',
			label: 'G dominant seventh'
		});
	});

	it('opens a progression in a key and names it by its numerals', () => {
		expect(lookupLink('progressions', 'key=C&scale=major&progression=251')).toEqual({
			page: 'progressions',
			search: '?key=C&scale=major&progression=251',
			label: 'ii V I I in C major'
		});
	});

	it('opens a scale and names it with its root', () => {
		expect(lookupLink('scales', 'root=D&scale=dorian')).toEqual({
			page: 'scales',
			search: '?root=D&scale=dorian',
			label: 'D Dorian'
		});
	});

	it('writes an address the page does not know the way the page reads it', () => {
		expect(lookupLink('chords', 'type=nope').search).toBe('?root=C&type=major');
	});
});

describe('links from concept text to lookup pages', () => {
	const links = (concept: Concept) =>
		[...concept.sections, ...Object.values(concept.parts).flatMap((part) => part.sections)]
			.flatMap((section) => section.blocks)
			.flatMap((block) => ('text' in block ? textParts(block.text) : []))
			.flatMap((part) => ('lookup' in part ? [part] : []));

	it('opens exactly what each link names', () => {
		const all = CONCEPTS.flatMap(links);
		for (const link of all) expect(lookupLink(link.lookup, link.query).search).toBe(`?${link.query}`);
		expect(all.length).toBeGreaterThan(0);
	});

	it('links Seventh chords to the Chords page with a seventh picked', () => {
		const seventh = findConcept('seventh-chords');
		expect(seventh && links(seventh).map((link) => lookupLink(link.lookup, link.query).label)).toEqual([
			'C major seventh',
			'C dominant seventh',
			'C minor seventh'
		]);
	});
});
