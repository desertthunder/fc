import { expect, it } from 'vitest';
import { writeChange, writeNext, writeOctave, writePress } from './next-line';
import { note, passageOf } from './testing/songs';

it('names the next two chords by their keys', () => {
	const passage = passageOf([[note(60, 0), note(61, 1), note(64, 1), note(67, 1)]]);
	expect(writeNext(passage, { time: 0, from: 0 })).toEqual({ first: 'C', then: 'C♯, E and G' });
	expect(writeNext(passage, { time: 1, from: 0 })).toEqual({ first: 'C♯, E and G', then: '' });
	expect(writeNext(passage, { time: 2, from: 0 })).toEqual({ first: '', then: '' });
});

it('says once a name that is on two keys', () => {
	expect(writeNext(passageOf([[note(60, 0), note(72, 0)]]), { time: 0, from: 0 }).first).toBe('C');
});

it('writes octave presses', () => {
	expect(writePress({ from: 0, to: 1 })).toBe('OCT +');
	expect(writePress({ from: 1, to: -1 })).toBe('OCT − twice');
	expect(writeChange({ time: 0, from: 0, to: 1, bar: 7, isOnBarLine: true })).toBe('Press OCT + before bar 7.');
	expect(writeChange({ time: 0, from: 0, to: 1, bar: 7, isOnBarLine: false })).toBe('Press OCT + in bar 7.');
	expect([-1, 0, 2].map(writeOctave)).toEqual(['−1', '0', '+2']);
});
