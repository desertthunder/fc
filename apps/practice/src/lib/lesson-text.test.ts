import { describe, expect, it } from 'vitest';
import { linkedLessons, textParts } from './lesson-text';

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

	it('leaves brackets that are not a lesson id as text', () => {
		expect(textParts('[[Not An Id]] and [single]')).toEqual([{ text: '[[Not An Id]] and [single]' }]);
	});
});

describe('linkedLessons', () => {
	it('lists the lesson ids a paragraph links to', () => {
		expect(linkedLessons('See [[chords-in-a-key]], then [[strumming]].')).toEqual(['chords-in-a-key', 'strumming']);
		expect(linkedLessons('Nothing here.')).toEqual([]);
	});
});
