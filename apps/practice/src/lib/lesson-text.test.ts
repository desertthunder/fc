import { describe, expect, it } from 'vitest';
import { headingSlug, linkedLessons, textParts } from './lesson-text';

describe('textParts', () => {
	it('keeps text with no links as one part', () => {
		expect(textParts('Plain text.')).toEqual([{ text: 'Plain text.' }]);
	});

	it('splits out each link to a lesson, in order', () => {
		expect(textParts('See [[chords-in-a-key]] and [[major-scale]].')).toEqual([
			{ text: 'See ' },
			{ lesson: 'chords-in-a-key' },
			{ text: ' and ' },
			{ lesson: 'major-scale' },
			{ text: '.' }
		]);
	});

	it('handles a link at the start or the end', () => {
		expect(textParts('[[strumming]]')).toEqual([{ lesson: 'strumming' }]);
		expect(textParts('[[strumming]] next')).toEqual([{ lesson: 'strumming' }, { text: ' next' }]);
	});

	it('splits out a link to a lookup page with its address', () => {
		expect(textParts('Hear [[chords?root=C&type=7]].')).toEqual([
			{ text: 'Hear ' },
			{ lookup: 'chords', query: 'root=C&type=7' },
			{ text: '.' }
		]);
		expect(linkedLessons('[[scales?root=D&scale=dorian]]')).toEqual([]);
	});

	it('leaves a page that is not a lookup page as text', () => {
		expect(textParts('[[library?q=x]]')).toEqual([{ text: '[[library?q=x]]' }]);
	});

	it('splits out a link to a heading inside a page', () => {
		expect(textParts('See [[power-chords#palm-muting]].')).toEqual([
			{ text: 'See ' },
			{ lesson: 'power-chords', heading: 'palm-muting' },
			{ text: '.' }
		]);
	});

	it('leaves a link with a heading that is not a slug as text', () => {
		expect(textParts('[[power-chords#Palm muting]]')).toEqual([{ text: '[[power-chords#Palm muting]]' }]);
		expect(textParts('[[power-chords#]]')).toEqual([{ text: '[[power-chords#]]' }]);
	});

	it('splits out a link to another site, over https only', () => {
		expect(textParts('Open [Tonnetz](https://tntz.functionalcomposer.dev).')).toEqual([
			{ text: 'Open ' },
			{ label: 'Tonnetz', href: 'https://tntz.functionalcomposer.dev' },
			{ text: '.' }
		]);
		expect(textParts('[x](http://a.dev) [y](javascript:alert)')).toEqual([
			{ text: '[x](http://a.dev) [y](javascript:alert)' }
		]);
		expect(linkedLessons('[Tonnetz](https://tntz.functionalcomposer.dev)')).toEqual([]);
	});

	it('leaves brackets that are not a lesson id as text', () => {
		expect(textParts('[[Not An Id]] and [single]')).toEqual([{ text: '[[Not An Id]] and [single]' }]);
	});
});

describe('linkedLessons', () => {
	it('lists the lesson ids a paragraph links to', () => {
		expect(linkedLessons('See [[chords-in-a-key]], then [[strumming]].')).toEqual(['chords-in-a-key', 'strumming']);
		expect(linkedLessons('Nothing here.')).toEqual([]);
	});

	it('leaves out the heading', () => {
		expect(linkedLessons('See [[power-chords#drop-d]].')).toEqual(['power-chords']);
	});
});

describe('headingSlug', () => {
	it('makes the form a link names a heading by', () => {
		expect(headingSlug('Palm muting')).toBe('palm-muting');
		expect(headingSlug('i VI VII in E minor')).toBe('i-vi-vii-in-e-minor');
		expect(headingSlug('Two, five, one')).toBe('two-five-one');
		expect(headingSlug('p, i, m and a')).toBe('p-i-m-and-a');
		expect(headingSlug('Café')).toBe('cafe');
	});
});
