import { describe, expect, it } from 'vitest';
import { secondsPerBeat } from './clock';
import { createStepScheduler, secondsPerStep, type Step, type StepSchedulerOptions } from './scheduler';

/** An audio clock and a timer that only move when the test says so. */
const setup = (options: Partial<StepSchedulerOptions> = {}) => {
	const clock = { time: 0 };
	let tick: (() => void) | undefined;
	const steps: Step[] = [];
	const scheduler = createStepScheduler({
		now: () => clock.time,
		bpm: 138,
		onStep: (step) => {
			steps.push(step);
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
	return { clock, scheduler, steps, advance, ticking: () => tick !== undefined };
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
		expect(() => setup({ bpm: Number.NaN })).toThrow(RangeError);
	});
});
