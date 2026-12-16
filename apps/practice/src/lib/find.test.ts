import { buildDrill } from '@fc/drills';
import { describe, expect, it } from 'vitest';
import { findAnnouncement, findDim, findDots, findMoment, findQuestion, placeSentence } from './find';

const notes = buildDrill({
	type: 'find',
	find: [
		{ note: 'G', string: 6 },
		{ note: 'E', string: 1 }
	]
});
const interval = buildDrill({ type: 'find', find: [{ from: { string: 6, fret: 5 }, interval: 7, string: 5 }] });
const names = (midi: number) => notes.names[midi % 12];

describe('findMoment', () => {
	it('asks on beat 1 and shows the place on beat 3', () => {
		expect(findMoment(notes, null, true)).toEqual({ asking: 0, shown: null, before: null });
		expect(findMoment(notes, -2, true)).toEqual({ asking: 0, shown: null, before: null });
		expect(findMoment(notes, 1.9, true)).toEqual({ asking: 0, shown: null, before: null });
		expect(findMoment(notes, 2, true)).toEqual({ asking: 0, shown: 0, before: null });
		expect(findMoment(notes, 4, true)).toEqual({ asking: 1, shown: null, before: 0 });
	});

	it('with the place switched off, shows it only once its bar is over', () => {
		expect(findMoment(notes, 3.9, false)).toEqual({ asking: 0, shown: null, before: null });
		expect(findMoment(notes, 4, false)).toEqual({ asking: 1, shown: null, before: 0 });
		expect(findMoment(notes, 8.5, false)).toEqual({ asking: null, shown: null, before: 1 });
	});
});

describe('find words', () => {
	it('names the question and where to look', () => {
		expect(findQuestion(notes, notes.events[0])).toEqual({ heading: 'Find', name: 'G', where: 'on string 6' });
		expect(findQuestion(interval, interval.events[0])).toEqual({
			heading: 'Find the note a',
			name: 'Fifth up',
			where: 'from A (string 6, fret 5), on string 5'
		});
	});

	it('says every place of the note on its string', () => {
		expect(placeSentence(notes.events[0])).toBe('G is at fret 3 on string 6.');
		expect(placeSentence(notes.events[1])).toBe('E is open and at fret 12 on string 1.');
	});

	it('announces the question when it shows, and the place when it shows', () => {
		expect(findAnnouncement(notes, findMoment(notes, 0, true))).toBe('Find G on string 6.');
		expect(findAnnouncement(notes, findMoment(notes, 2, true))).toBe('G is at fret 3 on string 6.');
		expect(findAnnouncement(interval, findMoment(interval, 0, true))).toBe(
			'Find the note a fifth up from A (string 6, fret 5), on string 5.'
		);
		expect(findAnnouncement(notes, findMoment(notes, 4, false))).toBe(
			'G is at fret 3 on string 6. Find E on string 1.'
		);
	});
});

describe('findDots and findDim', () => {
	it('marks the answer as next and the one before as faded, on the board the right way up', () => {
		expect(findDots(notes, findMoment(notes, 4, true), names)).toEqual([
			{ string: 0, fret: 3, role: 'quiet', label: 'G' }
		]);
		expect(findDots(notes, findMoment(notes, 6, true), names)).toEqual([
			{ string: 0, fret: 3, role: 'quiet', label: 'G' },
			{ string: 5, fret: 0, role: 'next', label: 'E' },
			{ string: 5, fret: 12, role: 'next', label: 'E' }
		]);
	});

	it('shows where an interval starts from the first beat', () => {
		expect(findDots(interval, findMoment(interval, 0, true), () => undefined)).toEqual([
			{ string: 0, fret: 5, role: 'root' }
		]);
	});

	it('dims every string but the ones the question is on', () => {
		expect(findDim(notes, findMoment(notes, 0, true))).toEqual([1, 2, 3, 4, 5]);
		expect(findDim(interval, findMoment(interval, 0, true))).toEqual([2, 3, 4, 5]);
	});
});
