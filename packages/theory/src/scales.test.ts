import { describe, expect, it } from 'vitest';
import { degreeLabel, parentIntervals, SCALES, type ScaleName, stepToSemitones } from './scales';

const names = Object.keys(SCALES) as ScaleName[];

describe('SCALES', () => {
	it('starts every scale on the root and stays inside one octave, rising', () => {
		for (const name of names) {
			const { intervals } = SCALES[name];
			expect(intervals[0], name).toBe(0);
			expect(
				[...intervals].sort((a, b) => a - b),
				name
			).toEqual(intervals);
			expect(intervals.at(-1), name).toBeLessThan(12);
		}
	});

	it('builds each mode by rotating the major scale', () => {
		const major = SCALES.major.intervals;
		const rotate = (from: number) => major.map((_, i) => (major[(i + from) % 7] - major[from] + 12) % 12);
		expect(rotate(1)).toEqual(SCALES.dorian.intervals);
		expect(rotate(2)).toEqual(SCALES.phrygian.intervals);
		expect(rotate(3)).toEqual(SCALES.lydian.intervals);
		expect(rotate(4)).toEqual(SCALES.mixolydian.intervals);
		expect(rotate(5)).toEqual(SCALES.minor.intervals);
		expect(rotate(6)).toEqual(SCALES.locrian.intervals);
	});
});

describe('stepToSemitones', () => {
	it('returns the scale intervals for steps inside the first octave', () => {
		expect(SCALES.major.intervals.map((_, step) => stepToSemitones('major', step))).toEqual([0, 2, 4, 5, 7, 9, 11]);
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

describe('parentIntervals', () => {
	it('returns a seven-note scale for every scale', () => {
		for (const name of names) expect(parentIntervals(name), name).toHaveLength(7);
	});

	it('contains every note of a pentatonic scale, and all but the blue note of the blues scale', () => {
		expect(parentIntervals('majorPentatonic')).toEqual(expect.arrayContaining([...SCALES.majorPentatonic.intervals]));
		expect(parentIntervals('minorPentatonic')).toEqual(expect.arrayContaining([...SCALES.minorPentatonic.intervals]));
		expect(SCALES.blues.intervals.filter((i) => !parentIntervals('blues').includes(i))).toEqual([6]);
	});
});

describe('degreeLabel', () => {
	it('labels notes by their distance from the root', () => {
		expect(SCALES.minor.intervals.map((i) => degreeLabel('minor', i))).toEqual(['1', '2', '♭3', '4', '5', '♭6', '♭7']);
	});

	it('calls the raised fourth of lydian ♯4 and the blue note ♭5', () => {
		expect(degreeLabel('lydian', 6)).toBe('♯4');
		expect(degreeLabel('blues', 6)).toBe('♭5');
	});

	it('ignores the octave', () => {
		expect(degreeLabel('major', 16)).toBe('3');
		expect(degreeLabel('major', -5)).toBe('5');
	});
});
