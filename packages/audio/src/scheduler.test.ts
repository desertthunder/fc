import { describe, expect, it } from 'vitest';
import { secondsPerBeat } from './clock';
import { createStepScheduler, secondsPerStep, type Step, type StepSchedulerOptions } from './scheduler';

/** An audio clock and a timer that only move when the test says so. */
const setup = (options: Partial<StepSchedulerOptions> = {}) => {
	const clock = { time: 0 };
	let tick: (() => void) | undefined;
	const steps: Step[] = [];
	const cancelled: number[] = [];
	const scheduler = createStepScheduler({
		now: () => clock.time,
		bpm: 138,
		onStep: (step) => {
			steps.push(step);
			return () => cancelled.push(step.index);
		},
		timer: {
			set: (callback) => {
				tick = callback;
				return 1;
			},
			clear: () => {
				tick = undefined;
			}
		},
		...options
	});
	/** Move the clock forward, waking the scheduler every 25 ms as the interval timer would. */
	const advance = (seconds: number) => {
		const end = clock.time + seconds;
		while (clock.time < end - 1e-9) {
			clock.time = Math.min(end, clock.time + 0.025);
			tick?.();
		}
	};
	return { clock, scheduler, steps, cancelled, advance, ticking: () => tick !== undefined };
};

describe('secondsPerStep', () => {
	it('splits a 4/4 bar into sixteenths by default', () => {
		expect(secondsPerStep(120)).toBe(0.125);
		expect(secondsPerStep(120, 8)).toBe(0.25);
		expect(secondsPerStep(60, 12, 3)).toBe(0.25);
	});
});

describe('createStepScheduler', () => {
	it('schedules 16 steps at 138 bpm at the times the clock maths gives', () => {
		const { scheduler, steps, advance } = setup();
		scheduler.start(0.5);
		advance(2.3);
		const sixteenth = secondsPerBeat(138) / 4;
		expect(steps.slice(0, 16).map((step) => step.time)).toEqual(
			Array.from({ length: 16 }, (_, index) => 0.5 + index * sixteenth)
		);
		expect(steps[15]).toMatchObject({ index: 15, bar: 0, step: 15, duration: sixteenth });
		expect(steps[16]).toMatchObject({ index: 16, bar: 1, step: 0 });
	});

	it('schedules only as far ahead as the look-ahead', () => {
		const { clock, scheduler, steps, advance } = setup({ bpm: 120, lookahead: 0.1 });
		scheduler.start();
		expect(steps.map((step) => step.time)).toEqual([0]);
		advance(0.05);
		expect(steps.map((step) => step.time)).toEqual([0, 0.125]);
		for (let wake = 0; wake < 40; wake++) {
			advance(0.025);
			expect(steps.at(-1)!.time).toBeLessThan(clock.time + 0.1);
			expect(steps.at(-1)!.time + 0.125).toBeGreaterThanOrEqual(clock.time + 0.1);
		}
	});

	it('calls back once per step, in order', () => {
		const { scheduler, steps, advance } = setup();
		scheduler.start();
		advance(4);
		expect(steps.map((step) => step.index)).toEqual(steps.map((_, index) => index));
	});

	it('ignores start while playing', () => {
		const { scheduler, steps, advance } = setup({ bpm: 120 });
		scheduler.start();
		advance(0.3);
		scheduler.start(5);
		advance(0.2);
		expect(steps.map((step) => step.time)).toEqual([0, 0.125, 0.25, 0.375, 0.5]);
	});

	it('refuses a tempo that is not above 0', () => {
		expect(() => setup({ bpm: 0 })).toThrow(RangeError);
		expect(() => setup().scheduler.setTempo(Number.NaN)).toThrow(RangeError);
	});
});

describe('tempo change', () => {
	it('mid-bar, moves only the steps after it', () => {
		const { scheduler, steps, cancelled, advance } = setup({ bpm: 120 });
		scheduler.start();
		advance(0.8);
		expect(steps.at(-1)).toMatchObject({ index: 7, time: 0.875 });
		scheduler.setTempo(60);
		advance(1);
		expect(cancelled).toEqual([7]);
		const times = new Map(steps.map((step) => [step.index, step.time]));
		expect([...times.values()].slice(0, 7)).toEqual([0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75]);
		expect([7, 8, 9].map((index) => times.get(index))).toEqual([1, 1.25, 1.5]);
		expect(steps.at(-1)!.duration).toBe(0.25);
		expect(scheduler.bpm).toBe(60);
	});

	it('takes effect from the next step when nothing is waiting', () => {
		const { scheduler, steps, cancelled, advance } = setup({ bpm: 120 });
		scheduler.start();
		advance(0.9);
		scheduler.setTempo(240);
		advance(0.2);
		expect(cancelled).toEqual([]);
		expect(steps.slice(7, 11).map((step) => step.time)).toEqual([0.875, 0.9375, 1, 1.0625]);
	});

	it('before start, sets the tempo the steps start with', () => {
		const { scheduler, steps, advance } = setup({ bpm: 120 });
		scheduler.setTempo(60);
		scheduler.start();
		advance(0.3);
		expect(steps.map((step) => step.time)).toEqual([0, 0.25]);
	});
});

describe('stop', () => {
	it('cancels steps that were scheduled but not yet played, and no more are scheduled', () => {
		const { scheduler, steps, cancelled, advance, ticking } = setup({ bpm: 120, lookahead: 0.3 });
		scheduler.start();
		advance(0.3);
		expect(steps.map((step) => step.index)).toEqual([0, 1, 2, 3, 4]);
		scheduler.stop();
		expect(cancelled).toEqual([4, 3]);
		expect(scheduler.playing).toBe(false);
		expect(ticking()).toBe(false);
		advance(1);
		expect(steps).toHaveLength(5);
	});

	it('starts again from step 0', () => {
		const { scheduler, steps, advance } = setup({ bpm: 120 });
		scheduler.start();
		advance(0.3);
		scheduler.stop();
		steps.length = 0;
		scheduler.start(2);
		advance(1.8);
		expect(steps[0]).toMatchObject({ index: 0, time: 2 });
	});

	it('accepts a callback that returns nothing', () => {
		const scheduler = createStepScheduler({
			now: () => 0,
			bpm: 120,
			onStep: () => {},
			timer: { set: () => 1, clear: () => {} }
		});
		scheduler.start();
		expect(() => scheduler.stop()).not.toThrow();
	});
});
