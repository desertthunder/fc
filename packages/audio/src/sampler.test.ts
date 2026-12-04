import { describe, expect, it } from 'vitest';
import { pickSample } from './sampler';

describe('pickSample', () => {
	const piano = [57, 60, 63, 66];

	it('plays a recorded note as it is', () => {
		expect(pickSample(60, piano)).toEqual({ midi: 60, rate: 1 });
	});

	it('speeds the nearest recording up or down to reach the note', () => {
		expect(pickSample(61, piano)?.midi).toBe(60);
		expect(pickSample(61, piano)?.rate).toBeCloseTo(2 ** (1 / 12));
		expect(pickSample(62, piano)?.midi).toBe(63);
		expect(pickSample(62, piano)?.rate).toBeCloseTo(2 ** (-1 / 12));
	});

	it('gives up when nothing is near enough', () => {
		expect(pickSample(72, piano)).toBeNull();
		expect(pickSample(60, [])).toBeNull();
		expect(pickSample(69, piano, 3)?.midi).toBe(66);
	});
});
