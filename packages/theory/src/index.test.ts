import { describe, expect, it } from 'vitest';
import { SCALES, stepToSemitones } from './index';

describe('stepToSemitones', () => {
	it('returns the scale intervals for steps inside the first octave', () => {
		expect(SCALES.major.map((_, step) => stepToSemitones('major', step))).toEqual([0, 2, 4, 5, 7, 9, 11]);
	});

	it('continues into higher octaves', () => {
		expect(stepToSemitones('major', 7)).toBe(12);
		expect(stepToSemitones('minorPentatonic', 6)).toBe(15);
	});

	it('continues into lower octaves', () => {
		expect(stepToSemitones('major', -1)).toBe(-1);
		expect(stepToSemitones('minor', -7)).toBe(-12);
	});
});
