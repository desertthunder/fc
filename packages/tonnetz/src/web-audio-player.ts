import {
	type AudioEngine,
	type Bus,
	createEffects,
	createStepScheduler,
	type Effects,
	PAD_RELEASE,
	playClap,
	playHat,
	playKick,
	playPad,
	type Step,
	type Timer
} from '@fc/audio';
import { NoSoundError, type Player } from './player';
import { eventsAt, type Progression, type ProgressionEvent } from './progression';

/** Sounds one event on the audio clock and returns a function that silences it before it plays. */
export type SoundEvent = (event: ProgressionEvent, step: Step) => (() => void) | void;

export type WebAudioPlayerOptions = {
	engine: Pick<AudioEngine, 'unlock' | 'ready' | 'now' | 'context' | 'tone' | 'bus'>;
	/** Wakes the scheduler. Defaults to `setInterval`. */
	timer?: Timer;
	/** How long `play` waits for the browser to start audio, in milliseconds, before it gives up. Defaults to 1000. */
	wait?: number;
	/** Replaces the voices, so a test can see what was scheduled. */
	sound?: SoundEvent;
};

/** Time between `play` and the first step, so the first chord is not late. */
const START_DELAY = 0.05;
const REVERB = 0.2;
const ECHO = 0.12;
const LEVEL = { chord: 0.16, pad: 0.45, arp: 0.08, kick: 0.8, clap: 0.45, hat: 0.4 } as const;

const intervalTimer: Timer = {
	set: (tick, ms) => setInterval(tick, ms),
	clear: (handle) => clearInterval(handle as ReturnType<typeof setInterval>)
};

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

/**
 * The public site's player: the loop on the step scheduler in `@fc/audio`, the chords on its keys, a saw pad, a
 * pluck arp and synth drums, all through one filter, echo and reverb.
 */
export const createWebAudioPlayer = ({
	engine,
	timer = intervalTimer,
	wait = 1000,
	sound
}: WebAudioPlayerOptions): Player => {
	let progression: Progression | undefined;
	let output: { bus: Bus; effects: Effects } | undefined;
	const listeners = new Set<(step: number) => void>();
	/** Steps scheduled whose time has not come, earliest first. */
	let due: Step[] = [];

	/** Report every step whose time has come. Runs on the same wake as the scheduler. */
	const flush = () => {
		const now = engine.now();
		while (due.length > 0 && due[0].time <= now) {
			const step = due.shift()!;
			for (const listener of [...listeners]) listener(step.index);
		}
	};

	const outputFor = (context: BaseAudioContext, bpm: number) => {
		if (!output) {
			const bus = engine.bus();
			const effects = createEffects(context, { destination: bus.node, tempo: bpm });
			effects.reverb.set(REVERB);
			effects.echo.set(ECHO);
			output = { bus, effects };
		}
		return output;
	};

	const voices: SoundEvent = (event, step) => {
		const context = engine.context;
		if (!context || !progression) return;
		const { effects } = outputFor(context, progression.bpm);
		// Each step has its own gate, so a step dropped by stop or a tempo change can be silenced on its own.
		const gate = context.createGain();
		gate.connect(effects.input);
		const release = () => gate.disconnect();
		const bus: Bus = { node: gate, stop: release };
		const time = step.time;
		const duration = event.steps * step.duration;
		switch (event.sound) {
			case 'chord':
			case 'arp': {
				const voice = event.sound === 'chord' ? 'keys' : 'pluck';
				for (const note of event.notes) engine.tone(note, { time, duration, voice, gain: LEVEL[event.sound], bus });
				break;
			}
			case 'pad': {
				for (const note of event.notes) playPad(gate, note, { time, duration, level: LEVEL.pad });
				break;
			}
			case 'kick': {
				playKick(gate, { time, level: LEVEL.kick });
				break;
			}
			case 'clap': {
				playClap(gate, { time, level: LEVEL.clap });
				break;
			}
			case 'hat': {
				playHat(gate, { time, level: LEVEL.hat });
			}
		}
		const done = setTimeout(release, (time - engine.now() + duration + PAD_RELEASE + 1) * 1000);
		return () => {
			clearTimeout(done);
			release();
		};
	};

	const play = sound ?? voices;

	const scheduler = createStepScheduler({
		now: () => engine.now(),
		bpm: 120,
		timer: {
			set: (tick, ms) =>
				timer.set(() => {
					tick();
					flush();
				}, ms),
			clear: (handle) => timer.clear(handle)
		},
		onStep(step) {
			if (!progression) return;
			due.push(step);
			const cancels = eventsAt(progression, step.index).map((event) => play(event, step));
			return () => {
				due = due.filter((other) => other !== step);
				for (const cancel of cancels) cancel?.();
			};
		}
	});

	const silence = () => {
		scheduler.stop();
		progression = undefined;
		due = [];
		if (output) {
			const { bus, effects } = output;
			bus.stop();
			setTimeout(() => effects.disconnect(), 400);
			output = undefined;
		}
	};

	const started = async () => {
		if (!engine.unlock()) return false;
		for (let waited = 0; !engine.ready && waited < wait; waited += 50) await sleep(50);
		return engine.ready;
	};

	return {
		get playing() {
			return progression !== undefined;
		},
		async play(next) {
			silence();
			if (!(await started())) throw new NoSoundError();
			silence();
			progression = next;
			scheduler.setTempo(next.bpm);
			scheduler.start(engine.now() + START_DELAY);
		},
		update(next) {
			if (!progression) return;
			const tempo = next.bpm !== progression.bpm;
			progression = next;
			if (tempo) {
				scheduler.setTempo(next.bpm);
				output?.effects.tempo(next.bpm);
			}
		},
		stop: silence,
		preview(notes) {
			if (!engine.unlock() || !engine.context) return;
			for (const note of notes) engine.tone(note, { duration: 1.2, gain: LEVEL.chord });
		},
		onStep(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		}
	};
};
