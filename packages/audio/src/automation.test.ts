import { describe, expect, it } from 'vitest';
import { createControl, type ControlOptions } from './automation';

const setup = (overrides: Partial<ControlOptions> = {}) => {
	const calls: [string, ...number[]][] = [];
	const clock = { time: 0 };
	const param = {
		setValueAtTime: (value: number, time: number) => calls.push(['set', value, time]),
		linearRampToValueAtTime: (value: number, time: number) => calls.push(['linear', value, time]),
		exponentialRampToValueAtTime: (value: number, time: number) => calls.push(['exponential', value, time]),
		cancelScheduledValues: (time: number) => calls.push(['cancel', time])
	} as unknown as ControlOptions['param'];
	const control = createControl({
		param,
		now: () => clock.time,
		initial: 1,
		curve: 'linear',
		min: 0,
		max: 10,
		...overrides
	});
	calls.length = 0;
	return { control, calls, clock };
};

describe('controls', () => {
	it('holds the starting value until something is scheduled', () => {
		const { control } = setup({ initial: 4 });
		expect(control.valueAt(0)).toBe(4);
		expect(control.valueAt(100)).toBe(4);
	});

	it('ramps in a line from the value at the start time', () => {
		const { control, calls } = setup();
		control.rampTo(5, 6, 2);
		expect(calls).toEqual([
			['cancel', 2],
			['set', 1, 2],
			['linear', 5, 6]
		]);
		expect(control.valueAt(1)).toBe(1);
		expect(control.valueAt(4)).toBe(3);
		expect(control.valueAt(6)).toBe(5);
		expect(control.valueAt(9)).toBe(5);
	});

	it('ramps by an even ratio when the curve is exponential', () => {
		const { control } = setup({ initial: 100, max: 10_000, min: 20, curve: 'exponential' });
		control.rampTo(10_000, 2, 0);
		expect(control.valueAt(1)).toBeCloseTo(1000);
	});

	it('starts a ramp now when no start time is given', () => {
		const { control, calls, clock } = setup();
		clock.time = 3;
		control.rampTo(7, 5);
		expect(calls[1]).toEqual(['set', 1, 3]);
		expect(control.valueAt(4)).toBe(4);
	});

	it('picks up from partway through an earlier ramp', () => {
		const { control, calls } = setup();
		control.rampTo(9, 8, 0);
		calls.length = 0;
		control.rampTo(1, 6, 4);
		expect(calls).toEqual([
			['cancel', 4],
			['linear', 5, 4],
			['set', 5, 4],
			['linear', 1, 6]
		]);
		expect(control.valueAt(2)).toBe(3);
		expect(control.valueAt(5)).toBe(3);
		expect(control.valueAt(8)).toBe(1);
	});

	it('cancels a later ramp when set', () => {
		const { control } = setup();
		control.rampTo(9, 8, 0);
		control.set(2, 4);
		expect(control.valueAt(3)).toBe(4);
		expect(control.valueAt(4)).toBe(2);
		expect(control.valueAt(8)).toBe(2);
	});

	it('jumps when a ramp ends no later than it starts', () => {
		const { control, calls } = setup();
		control.rampTo(6, 2, 2);
		expect(calls).toEqual([
			['cancel', 2],
			['set', 6, 2]
		]);
	});

	it('keeps values inside its range', () => {
		const { control } = setup();
		control.set(50, 0);
		expect(control.valueAt(0)).toBe(10);
		control.rampTo(-3, 2, 1);
		expect(control.valueAt(2)).toBe(0);
	});
});
