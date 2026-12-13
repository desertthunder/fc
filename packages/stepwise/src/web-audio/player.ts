import { createAudioEngine, createStepScheduler, type Step, type StepScheduler, type Timer } from '@fc/audio';
import { buildEventsAt, buildStart, dropStep, rollsAt } from '../build';
import { rowMidi } from '../grid';
import { createPatch, type Patch } from './patch';
import type { Player } from '../player';
import { eventsAt, type Song, type Sound } from '../song';

/** Thrown by `play` when the browser gives no audio: no Web Audio, or a context that will not start. */
export class NoSoundError extends Error {
	constructor() {
		super('No sound can play');
		this.name = 'NoSoundError';
	}
}

/** The parts of an `AudioEngine` from `@fc/audio` the player uses. */
export type PlayerOutput = {
	readonly ready: boolean;
	readonly context: BaseAudioContext | null;
	unlock(): boolean;
	now(): number;
	bus(): { readonly node: AudioNode };
};

export type WebAudioPlayerOptions = {
	/** Defaults to a new engine from `@fc/audio`. */
	output?: PlayerOutput;
	/** Wakes the scheduler and the step listeners. Defaults to `setInterval`. */
	timer?: Timer;
	/** Makes the sound. Defaults to the Stepwise patch. */
	createPatch?: (context: BaseAudioContext, output: AudioNode, sound: Sound) => Patch;
	/** How long `play` waits for the audio context to start before it gives up, in milliseconds. */
	wait?: number;
};

const intervalTimer: Timer = {
	set: (tick, ms) => setInterval(tick, ms),
	clear: (handle) => clearInterval(handle as ReturnType<typeof setInterval>)
};

/** Steps start this far after Play, so the first one is never late. */
const LEAD_IN = 0.05;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The public site's player: the Stepwise patch on Web Audio, timed by the step scheduler in `@fc/audio`. */
export const createWebAudioPlayer = (options: WebAudioPlayerOptions = {}): Player & { dispose(): void } => {
	const output = options.output ?? createAudioEngine();
	const timer = options.timer ?? intervalTimer;
	const make = options.createPatch ?? createPatch;
	const wait = options.wait ?? 1000;
	const listeners = new Set<(step: number) => void>();
	let patch: Patch | undefined;
	let song: Song | undefined;
	let scheduler: StepScheduler | undefined;
	let build: number | null = null;
	/** The first step not handed to the patch yet. */
	let next = 0;
	/** Steps scheduled whose listeners have not been called, in order. */
	let due: { index: number; time: number }[] = [];

	const report = () => {
		const now = output.now();
		while (due.length > 0 && due[0].time <= now) {
			const { index } = due.shift()!;
			for (const listener of [...listeners]) listener(index);
		}
	};

	/** The scheduler's timer, also calling the listeners of each step whose time has come. */
	const reporting: Timer = {
		set: (tick, ms) =>
			timer.set(() => {
				tick();
				report();
			}, ms),
		clear: (handle) => timer.clear(handle)
	};

	const ensurePatch = async (first: Song): Promise<Patch> => {
		if (!output.unlock()) throw new NoSoundError();
		for (let waited = 0; !output.ready && waited < wait; waited += 50) await sleep(50);
		if (!output.ready || !output.context) throw new NoSoundError();
		patch ??= make(output.context, output.bus().node, first.sound);
		return patch;
	};

	const onStep = (step: Step) => {
		if (!song || !patch) return;
		const sound = patch;
		const index = step.index;
		const armed = build;
		next = index + 1;
		const events = armed === null ? eventsAt(song, index) : buildEventsAt(song, index, armed);
		const cancels = events.map((event) => sound.play(event, step));
		if (armed !== null) {
			if (index === armed) cancels.push(sound.rise(step.time, (dropStep(armed) - armed) * step.duration));
			if (index === dropStep(armed)) {
				cancels.push(sound.drop(step.time, song.sound));
				build = null;
			}
			for (const roll of rollsAt(armed, index)) {
				cancels.push(sound.roll(step.time + roll.at * step.duration, roll.progress));
			}
		}
		due.push({ index, time: step.time });
		return () => {
			for (const cancel of cancels) cancel();
			due = due.filter((entry) => entry.index !== index);
			next = Math.min(next, index);
			if (armed !== null && build === null && index === dropStep(armed)) build = armed;
		};
	};

	const stop = () => {
		scheduler?.stop();
		scheduler = undefined;
		next = 0;
		due = [];
		build = null;
		if (patch && song) patch.release(song.sound);
	};

	return {
		get playing() {
			return scheduler?.playing ?? false;
		},
		async play(next) {
			const sound = await ensurePatch(next);
			stop();
			song = next;
			sound.set(next.sound, output.now());
			scheduler = createStepScheduler({ now: () => output.now(), bpm: next.sound.bpm, onStep, timer: reporting });
			scheduler.start(output.now() + LEAD_IN);
		},
		update(next) {
			const tempo = song?.sound.bpm;
			song = next;
			if (!scheduler) return;
			if (build === null) patch?.set(next.sound, output.now());
			if (next.sound.bpm !== tempo) scheduler.setTempo(next.sound.bpm);
		},
		stop,
		preview(next, row) {
			void ensurePatch(next).then(
				(sound) => {
					const now = output.now();
					const step: Step = { index: 0, bar: 0, step: 0, time: now + 0.01, duration: 60 / next.sound.bpm / 4 };
					if (!scheduler) sound.set(next.sound, now);
					sound.play({ voice: 'lead', midi: rowMidi(next.grid.key, row), velocity: 1, length: 1 }, step);
				},
				() => {}
			);
		},
		onStep(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		build(armed) {
			if (!armed) {
				if (build !== null && patch && song) patch.release(song.sound);
				build = null;
			} else if (scheduler && build === null) {
				build = buildStart(next);
			}
			return build;
		},
		dispose() {
			stop();
			patch?.disconnect();
			patch = undefined;
		}
	};
};
