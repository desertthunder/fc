import { expect, it } from 'vitest';
import { nextTakeName, takeFileName, writeLength, writeNoteCount, writeSize, writeWhen } from './take-text';

it('numbers a new take after the highest number in use', () => {
	expect(nextTakeName([])).toBe('Take 1');
	expect(nextTakeName([{ name: 'Pad idea in F' }, { name: 'Take 3' }, { name: 'Take 1' }])).toBe('Take 4');
});

it('writes a length as a clock does', () => {
	expect([0, 9.9, 72, 3725].map(writeLength)).toEqual(['0:00', '0:09', '1:12', '1:02:05']);
});

it('writes when a take was recorded', () => {
	const now = new Date(2027, 0, 1, 12);
	const when = (...date: [number, number, number, number, number]) =>
		writeWhen(new Date(...date).getTime(), now, 'en-US').replaceAll('\u202F', ' ');
	expect(when(2027, 0, 1, 9, 5)).toBe('Today, 9:05 AM');
	expect(when(2026, 11, 31, 21, 58)).toBe('Yesterday, 9:58 PM');
	expect(when(2026, 11, 3, 21, 58)).toBe('Dec 3, 2026, 9:58 PM');
});

it('writes sizes', () => {
	expect([44, 2_540_000, 41_200_000, 1_250_000_000].map(writeSize)).toEqual(['0.1 MB', '2.5 MB', '41 MB', '1.3 GB']);
});

it('writes how many notes a take has', () => {
	expect([0, 1, 214].map(writeNoteCount)).toEqual(['no notes', '1 note', '214 notes']);
});

it('makes a file name any system takes', () => {
	expect(takeFileName('Pad idea in F', 'wav')).toBe('Pad idea in F.wav');
	expect(takeFileName('verse/chorus: 2?', 'mid')).toBe('verse-chorus- 2-.mid');
	expect(takeFileName('..', 'wav')).toBe('Take.wav');
});
