import { describe, expect, it } from 'vitest';
import { GUITAR_DAMP, guitarLength, STRUM_SPREAD, strumOffsets } from './guitar';

describe('strumOffsets', () => {
	it('starts a down strum on the first note given and an up strum on the last', () => {
		expect(strumOffsets(3)).toEqual([0, STRUM_SPREAD, 2 * STRUM_SPREAD]);
		expect(strumOffsets(3, { direction: 'up', spread: 0.01 })).toEqual([0.02, 0.01, 0]);
	});

	it('strikes every string at once with no spread', () => {
		expect(strumOffsets(4, { spread: 0 })).toEqual([0, 0, 0, 0]);
	});
});

describe('guitarLength', () => {
	it('rings longer on a low string than a high one', () => {
		expect(guitarLength(40)).toBeGreaterThan(guitarLength(88));
	});

	it('stops a damped string its damping time after its duration', () => {
		expect(guitarLength(40, { duration: 0.5 })).toBeCloseTo(0.5 + GUITAR_DAMP);
	});

	it('never rings past the natural end of the string', () => {
		expect(guitarLength(88, { duration: 30 })).toBe(guitarLength(88));
	});
});
