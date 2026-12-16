import { describe, expect, it } from 'vitest';
import { isSwung, STRUM_PATTERNS, STRUM_STEPS, strumStepBeat } from './strum';

describe('STRUM_PATTERNS', () => {
	it('takes the eight-step pattern from the strum rhythm', () => {
		expect(STRUM_PATTERNS.eightStep.strokes).toEqual(['down', 'miss', 'down', 'up', 'miss', 'up', 'down', 'up']);
	});

	it('fills one bar, with downs on the beat and ups between', () => {
		for (const { strokes } of Object.values(STRUM_PATTERNS)) {
			expect(strokes).toHaveLength(STRUM_STEPS);
			strokes.forEach((stroke, step) => {
				if (stroke !== 'miss') expect(stroke).toBe(step % 2 === 0 ? 'down' : 'up');
			});
		}
	});

	it('writes the simpler patterns', () => {
		expect(STRUM_PATTERNS.onTheBeat.strokes.filter((stroke) => stroke === 'down')).toHaveLength(4);
		expect(STRUM_PATTERNS.downDownUp.strokes).toEqual(['down', 'miss', 'down', 'up', 'down', 'miss', 'down', 'up']);
	});
});

describe('swing', () => {
	it('puts a swung off-beat two thirds of the way through its beat, and leaves the beat where it is', () => {
		expect(strumStepBeat(6)).toBe(3);
		expect(strumStepBeat(6, true)).toBe(3);
		expect(strumStepBeat(1)).toBe(0.5);
		expect(strumStepBeat(1, true)).toBeCloseTo(2 / 3, 9);
	});

	it('swings only the shuffle', () => {
		expect(isSwung({ strum: 'shuffle' })).toBe(true);
		expect(isSwung({ strum: 'eightStep' })).toBe(false);
		expect(isSwung({})).toBe(false);
	});
});
