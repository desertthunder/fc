import { describe, expect, it } from 'vitest';
import { hearKey, type KeySetup, NEW_SETUP } from './key-setup';

const hear = (pitches: number[], start: KeySetup = NEW_SETUP): KeySetup =>
	pitches.reduce((setup, pitch) => hearKey(setup, pitch, 'FM-1'), start);

describe('hearKey', () => {
	it('learns the lowest note and what OCT + does', () => {
		expect(hear([53, 79, 65]).map).toEqual({ lowestNote: 53, octaveStep: 12, octavePresses: 3 });
	});

	it('learns that the octave buttons do not move the notes', () => {
		expect(hear([53, 79, 53])).toMatchObject({ step: 'done', map: { octaveStep: 0 } });
	});

	it('asks for a press again when it was another key, and goes on after the right one', () => {
		const wrong = hear([53, 77]);
		expect(wrong.step).toBe(2);
		expect(wrong.problem).toContain('Heard F5, but the highest key should send G5.');
		expect(hear([79], wrong)).toEqual({ step: 3, device: 'FM-1', lowest: 53 });
		const third = hear([53, 79, 67]);
		expect(third.step).toBe(3);
		expect(third.problem).toContain('should send F4 now, or still F3.');
		expect(hear([65], third).step).toBe('done');
	});

	it('leaves out a press that arrives twice, and other devices', () => {
		const second = hear([53, 53]);
		expect(second).toEqual({ step: 2, device: 'FM-1', lowest: 53 });
		expect(hearKey(second, 79, 'Launchkey')).toBe(second);
		expect(hear([79, 79], second)).toEqual({ step: 3, device: 'FM-1', lowest: 53 });
	});
});
