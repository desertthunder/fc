import { evaluateHaps } from '@fc/strudel/testing';
import { describe, expect, it } from 'vitest';
import { byChapter, type BookExample, exampleNumber, exampleProblems, examples } from './examples.js';

const example = (id: string, chapter: number): BookExample => ({
	id,
	chapter,
	title: `Example ${id}`,
	code: 'note("c3")'
});

describe('examples.json', () => {
	it('has every field on every entry and no id twice', () => {
		expect(exampleProblems(examples)).toEqual([]);
	});

	it.each(examples)('$id plays notes in its first cycle', async ({ code }) => {
		expect(await evaluateHaps(code, 1)).not.toEqual([]);
	});
});

describe('exampleProblems', () => {
	it('reports two examples with one id', () => {
		expect(exampleProblems([example('21-3', 21), example('21-3', 21)])).toEqual([
			'Entry 2 has the id "21-3", which an earlier entry has.'
		]);
	});

	it.each([
		['id', 'string'],
		['chapter', 'number'],
		['title', 'string'],
		['code', 'string']
	])('reports an entry with no %s', (field, type) => {
		const entry: Record<string, unknown> = { ...example('21-3', 21) };
		delete entry[field];
		expect(exampleProblems([entry])).toContain(`Entry 1 has no ${type} \`${field}\`.`);
	});

	it('reports an empty title', () => {
		expect(exampleProblems([{ ...example('21-3', 21), title: '' }])).toEqual(['Entry 1 has no string `title`.']);
	});

	it.each(['21.3', '21-0', '021-3', 'twenty-one'])('reports the id %s', (id) => {
		expect(exampleProblems([{ ...example('21-3', 21), id }])).toEqual([
			`Entry 1 has the id "${id}", which is not <chapter>-<n>.`
		]);
	});

	it('reports an id whose chapter is not the entry’s', () => {
		expect(exampleProblems([example('21-3', 2)])).toEqual(['Entry 1 has the id "21-3" but is in chapter 2.']);
	});
});

describe('byChapter', () => {
	it('orders chapters by number and examples by their number, not as text', () => {
		const list = [example('21-10', 21), example('3-1', 3), example('21-2', 21)];
		expect(byChapter(list).map(({ chapter, examples }) => [chapter, examples.map(({ id }) => id)])).toEqual([
			[3, ['3-1']],
			[21, ['21-2', '21-10']]
		]);
	});
});

describe('exampleNumber', () => {
	it('writes the id as the book prints it', () => {
		expect(exampleNumber(example('21-3', 21))).toBe('21.3');
	});
});
