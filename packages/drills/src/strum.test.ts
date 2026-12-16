import { describe, expect, it } from 'vitest';
import { SIXTEENTH_STEPS, STRUM_PATTERNS, STRUM_STEPS, strumStepLength } from './strum';

describe('STRUM_PATTERNS', () => {
	it('takes the eight-step pattern from the strum rhythm', () => {
		expect(STRUM_PATTERNS.eightStep.strokes).toEqual(['down', 'miss', 'down', 'up', 'miss', 'up', 'down', 'up']);
	});

	it('fills one bar, with downs on the beat and ups between', () => {
		for (const { strokes } of Object.values(STRUM_PATTERNS)) {
			expect([STRUM_STEPS, SIXTEENTH_STEPS]).toContain(strokes.length);
			strokes.forEach((stroke, step) => {
				if (stroke === 'down' || stroke === 'up') expect(stroke).toBe(step % 2 === 0 ? 'down' : 'up');
			});
		}
	});

	it('writes the simpler patterns', () => {
		expect(STRUM_PATTERNS.onTheBeat.strokes.filter((stroke) => stroke === 'down')).toHaveLength(4);
		expect(STRUM_PATTERNS.downDownUp.strokes).toEqual(['down', 'miss', 'down', 'up', 'down', 'miss', 'down', 'up']);
	});

	it('writes a sixteen-step pattern with all four kinds of step', () => {
		const { strokes } = STRUM_PATTERNS.sixteenthsMuted;
		expect(strokes).toEqual([
			...['down', 'miss', 'down', 'up'],
			...['muted', 'miss', 'down', 'up'],
			...['down', 'miss', 'down', 'up'],
			...['muted', 'miss', 'down', 'up']
		]);
		expect(new Set(strokes)).toEqual(new Set(['down', 'up', 'miss', 'muted']));
	});

	it('times a step as an eighth or a sixteenth of a bar', () => {
		expect(strumStepLength(STRUM_PATTERNS.eightStep)).toBe(0.5);
		expect(strumStepLength(STRUM_PATTERNS.sixteenths)).toBe(0.25);
	});
});
