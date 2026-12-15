import { describe, expect, it } from 'vitest';
import { STRUM_PATTERNS, STRUM_STEPS } from './strum';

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
