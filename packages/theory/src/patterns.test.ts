import { describe, expect, it } from 'vitest';
import { PATTERNS } from './patterns';

describe('PATTERNS', () => {
	it('runs one octave up and back', () => {
		expect(PATTERNS.upDown1.steps(7)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0]);
		expect(PATTERNS.upDown1.steps(5)).toEqual([0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0]);
	});

	it('runs two octaves up and back', () => {
		const steps = PATTERNS.upDown2.steps(7);
		expect(steps).toHaveLength(29);
		expect(Math.max(...steps)).toBe(14);
		expect(steps).toEqual([...steps].reverse());
	});

	it('climbs and descends in thirds, turning at the octave', () => {
		expect(PATTERNS.thirds.steps(7)).toEqual([
			0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 7, 5, 6, 4, 5, 3, 4, 2, 3, 1, 2, 0
		]);
	});

	it('moves the 1-3-5-3 phrase down a step each bar', () => {
		expect(PATTERNS.sequenceDown.steps(7)).toEqual([0, 2, 4, 2, -1, 1, 3, 1, -2, 0, 2, 0, -3, -1, 1, -1]);
	});

	it('moves the 1-3-5-3 phrase up a third each bar', () => {
		expect(PATTERNS.sequenceUpThirds.steps(7)).toEqual([0, 2, 4, 2, 2, 4, 6, 4, 4, 6, 8, 6, 6, 8, 10, 8]);
	});

	it('puts chord tones on every other note', () => {
		const onBeat = PATTERNS.chordTones.steps(7).filter((_, i) => i % 2 === 0);
		expect(onBeat.every((step) => [0, 2, 4].includes(step))).toBe(true);
	});

	it('starts and ends on the root when running up and down', () => {
		for (const name of ['upDown1', 'upDown2', 'thirds', 'chordTones'] as const) {
			const steps = PATTERNS[name].steps(7);
			expect([steps[0], steps.at(-1)], name).toEqual([0, 0]);
		}
	});
});
