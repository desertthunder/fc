import { secondsPerBeat } from './clock';

/**
 * Length of one step in seconds.
 *
 * @example secondsPerStep(120, 16) // 0.125
 */
export const secondsPerStep = (bpm: number, stepsPerBar = 16, beatsPerBar = 4): number =>
	(secondsPerBeat(bpm) * beatsPerBar) / stepsPerBar;

export type Step = {
	/** Steps since the start, from 0. */
	index: number;
	/** Bar number, from 0. */
	bar: number;
	/** Step inside the bar, from 0. */
	step: number;
	/** When the step sounds, on the audio clock in seconds. */
	time: number;
	/** Length of the step at the tempo it was scheduled with, in seconds. */
	duration: number;
};

/** Called once for each step, ahead of its time. Schedule its sounds at `step.time`. */
export type StepCallback = (step: Step) => void;

export type Timer = { set(tick: () => void, ms: number): unknown; clear(handle: unknown): void };

export type StepSchedulerOptions = {
	/** The audio clock in seconds, such as `engine.now`. */
	now: () => number;
	bpm: number;
	/** Defaults to 16. */
	stepsPerBar?: number;
	/** Defaults to 4. */
	beatsPerBar?: number;
	/** How far ahead of the clock steps are scheduled, in seconds. Defaults to 0.1. */
	lookahead?: number;
	/** How often the scheduler wakes to look ahead, in milliseconds. Defaults to 25. */
	interval?: number;
	onStep: StepCallback;
	/** Wakes the scheduler. Defaults to the global `setInterval` and `clearInterval`. */
	timer?: Timer;
};

export type StepScheduler = {
	readonly playing: boolean;
	readonly bpm: number;
	/** Play from step 0 at `time` on the audio clock. Defaults to now. Does nothing while playing. */
	start(time?: number): void;
	/** Stop scheduling steps. */
	stop(): void;
};

const intervalTimer: Timer = {
	set: (tick, ms) => setInterval(tick, ms),
	clear: (handle) => clearInterval(handle as ReturnType<typeof setInterval>)
};

/**
 * Schedules steps a little ahead of the audio clock, so a busy main thread does not make them late. A timer wakes it
 * every `interval`; each wake schedules every step that falls before `now() + lookahead`.
 *
 * Step times come from the tempo, not from adding step lengths, so they do not drift: at one tempo, step `i` is at
 * `start + i * secondsPerStep(bpm)`.
 */
export const createStepScheduler = (options: StepSchedulerOptions): StepScheduler => {
	const { now, onStep, stepsPerBar = 16, beatsPerBar = 4, lookahead = 0.1, interval = 25 } = options;
	const timer = options.timer ?? intervalTimer;
	const checkTempo = (bpm: number) => {
		if (!(bpm > 0) || !Number.isFinite(bpm)) throw new RangeError(`Tempo must be above 0, not ${bpm}`);
		return bpm;
	};
	const bpm = checkTempo(options.bpm);
	let handle: unknown;
	let playing = false;
	/** The step that the current tempo counts from. */
	let anchor = { index: 0, time: 0 };
	let next = 0;

	const length = () => secondsPerStep(bpm, stepsPerBar, beatsPerBar);
	const timeOf = (index: number) => anchor.time + (index - anchor.index) * length();

	const tick = () => {
		if (!playing) return;
		const clock = now();
		const horizon = clock + lookahead;
		for (let time = timeOf(next); time < horizon; time = timeOf(next)) {
			const step: Step = {
				index: next,
				bar: Math.floor(next / stepsPerBar),
				step: next % stepsPerBar,
				time,
				duration: length()
			};
			onStep(step);
			next++;
		}
	};

	return {
		get playing() {
			return playing;
		},
		get bpm() {
			return bpm;
		},
		start(time = now()) {
			if (playing) return;
			playing = true;
			anchor = { index: 0, time };
			next = 0;
			tick();
			handle = timer.set(tick, interval);
		},
		stop() {
			if (!playing) return;
			playing = false;
			timer.clear(handle);
		}
	};
};
