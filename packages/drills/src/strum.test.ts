import { describe, expect, it } from 'vitest';
import { isSwung, SIXTEENTH_STEPS, STRUM_PATTERNS, STRUM_STEPS, strumStepBeat } from './strum';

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

	it('times a step as an eighth or a sixteenth of a bar, and swings only eighths', () => {
		expect(strumStepBeat(3)).toBe(1.5);
		expect(strumStepBeat(7, false, SIXTEENTH_STEPS)).toBe(1.75);
		expect(strumStepBeat(5, true, SIXTEENTH_STEPS)).toBe(1.25);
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
