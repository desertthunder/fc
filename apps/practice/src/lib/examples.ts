import { type AudioEngine, GUITAR_HIGHEST, GUITAR_LOWEST, playGuitar, secondsPerBeat, STRUM_SPREAD } from '@fc/audio';
import type { EarSound } from '@fc/drills';
import type { ExampleFigure } from './concepts/content';
import { playPad } from './playback';
import type { Instrument } from './progress';

/** The tempo of an example that names none. */
export const EXAMPLE_BPM = 90;
/** A note stops just short of the next one, but never lasts less than this many seconds. */
const SHORTEST = 0.3;
/** Seconds the last sound is left to ring before the example counts as over. */
const TAIL = 0.8;
/** How long after "now" the first sound starts, so it is not cut off. */
const LEAD_IN = 0.08;
/** Level of a lone note and of each note of a chord, on each voice. */
const LEVEL = { piano: { single: 0.22, chord: 0.12 }, guitar: { single: 0.9, chord: 0.6 } };

type Voice = 'piano' | 'guitar';

/** One sound of an example, timed in seconds from its start. */
export type ExampleSound =
	| { kind: 'note'; time: number; midi: number; duration: number; voice: Voice; level: number }
	| { kind: 'hit'; time: number };

export type ExamplePlan = {
	sounds: ExampleSound[];
	/** Seconds from the start until the last sound has rung out. */
	length: number;
};

/** Move a note by octaves into the range a guitar can play. */
const onGuitar = (midi: number): number => {
	let note = midi;
	while (note < GUITAR_LOWEST) note += 12;
	while (note > GUITAR_HIGHEST) note -= 12;
	return note;
};

const voiceOf = (instrument: Instrument): Voice =>
	instrument === 'guitar' || instrument === 'ukulele' ? 'guitar' : 'piano';

/** Notes sounded at once: together on the piano, or strummed down from the lowest on a guitar. */
const together = (midi: readonly number[], time: number, duration: number, voice: Voice): ExampleSound[] => {
	const notes = midi.map((note) => (voice === 'guitar' ? onGuitar(note) : note));
	if (voice === 'guitar') notes.sort((a, b) => a - b);
	const level = notes.length > 1 ? LEVEL[voice].chord : LEVEL[voice].single;
	return notes.map((note, i) => {
		const offset = voice === 'guitar' ? i * STRUM_SPREAD : 0;
		return { kind: 'note', time: time + offset, midi: note, duration: duration - offset, voice, level };
	});
};

/**
 * Everything an example sounds, in time order. Keys and pad pages hear the piano, and guitar and ukulele pages a
 * plucked guitar, its chords strummed down from the lowest note. Drum hits sound the same on every page.
 */
export const planExample = (example: ExampleFigure, instrument: Instrument): ExamplePlan => {
	const beat = secondsPerBeat(example.bpm ?? EXAMPLE_BPM);
	const voice = voiceOf(instrument);
	const sounds: ExampleSound[] = [];
	let at = 0;
	for (const step of example.steps) {
		const time = at * beat;
		if (step.hit) sounds.push({ kind: 'hit', time });
		sounds.push(...together(step.notes ?? [], time, Math.max(step.beats * beat * 0.95, SHORTEST), voice));
		at += step.beats;
	}
	return { sounds, length: at * beat + TAIL };
};

/**
 * Everything an ear question sounds, as an example plays it: on the piano, or on a guitar for guitar and ukulele,
 * its chords strummed down from the lowest note.
 */
export const planEar = (question: readonly EarSound[], instrument: Instrument): ExamplePlan => {
	const voice = voiceOf(instrument);
	return {
		sounds: question.flatMap((sound) => together(sound.midi, sound.time, sound.duration, voice)),
		length: Math.max(0, ...question.map((sound) => sound.time + sound.duration)) + TAIL
	};
};

/** The lowest and highest piano notes an example plays, or `null` when it plays none. */
export const exampleRange = (example: ExampleFigure): [number, number] | null => {
	const notes = example.steps.flatMap((step) => step.notes ?? []);
	return notes.length ? [Math.min(...notes), Math.max(...notes)] : null;
};

/** An example that is playing. */
export type ExamplePlayback = {
	/** Settles when the example has rung out, or straight away once it is stopped. */
	readonly done: Promise<void>;
	/** Fade out and drop every sound still to come. */
	readonly stop: () => void;
};

/**
 * Schedule an example on the audio clock. Call it from a click, tap or key press: it unlocks audio, which browsers
 * only allow from a gesture. Returns `null` when the browser has no Web Audio.
 */
export const startExample = (engine: AudioEngine, plan: ExamplePlan): ExamplePlayback | null => {
	if (!engine.unlock()) return null;
	const start = engine.now() + LEAD_IN;
	const bus = engine.bus();
	for (const sound of plan.sounds) {
		const time = start + sound.time;
		if (sound.kind === 'hit') playPad(engine, 'hit-right', { time, bus });
		else if (sound.voice === 'guitar')
			playGuitar(bus.node, sound.midi, { time, duration: sound.duration, level: sound.level });
		else engine.tone(sound.midi, { time, duration: sound.duration, voice: 'keys', gain: sound.level, bus });
	}
	let finish = () => {};
	const timer = setTimeout(() => finish(), (LEAD_IN + plan.length) * 1000);
	const done = new Promise<void>((resolve) => (finish = resolve));
	return {
		done,
		stop: () => {
			clearTimeout(timer);
			bus.stop();
			finish();
		}
	};
};
