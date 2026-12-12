import { midiToFrequency } from './clock';

/** One sound to play on a voice. */
export type VoiceHit = {
	/** When to start, on the audio clock in seconds. Defaults to now. */
	time?: number;
	/** Level from 0 to 1, where 1 is the loudest the voice plays without clipping. Defaults to 1. */
	level?: number;
};

export type PadNote = VoiceHit & {
	/** Length in seconds from the start to the release. The note rings on for `PAD_RELEASE` after it. Defaults to 1. */
	duration?: number;
};

/** How long a pad note takes to fade once its duration is up, in seconds. */
export const PAD_RELEASE = 0.6;
const PAD_ATTACK = 0.25;
/** Peak of each pad oscillator at level 1. Two detuned saws sum to at most twice this. */
const PAD_PEAK = 0.2;
/** Detune of each pad saw from the note, in cents, so the two beat slowly against each other. */
const PAD_DETUNE = 7;

/** Lowest gain an exponential ramp can reach. The last few milliseconds ramp linearly from it to zero. */
const SILENT = 0.0001;
const TAIL = 0.005;

/** How long a pad note sounds in all, from its start to the end of its release. */
export const padLength = (duration = 1): number => Math.max(duration, 0) + PAD_RELEASE;

const clampLevel = (level: number) => Math.min(1, Math.max(0, level));

/** Fade from `from` at `start` to silence at `end`, landing on exactly zero. */
const decay = (gain: AudioParam, from: number, start: number, end: number) => {
	gain.setValueAtTime(from, start);
	gain.exponentialRampToValueAtTime(SILENT, end - TAIL);
	gain.linearRampToValueAtTime(0, end);
};

const startOf = (output: AudioNode, time?: number) => time ?? output.context.currentTime;

/**
 * A soft pad note: two saws a few cents apart through a low-pass filter, with a slow attack and release. Play one
 * call per note of a chord.
 */
export const playPad = (output: AudioNode, midi: number, { time, level = 1, duration = 1 }: PadNote = {}): void => {
	const context = output.context;
	const start = startOf(output, time);
	const hold = Math.max(duration, 0);
	const end = start + padLength(hold);
	const peak = PAD_PEAK * clampLevel(level);
	const frequency = midiToFrequency(midi);

	const filter = context.createBiquadFilter();
	filter.type = 'lowpass';
	filter.frequency.value = Math.min(frequency * 4, 3000);
	filter.Q.value = 0;
	const envelope = context.createGain();
	// A note shorter than the attack releases from wherever the attack had reached.
	const reached = peak * Math.min(1, hold / PAD_ATTACK);
	envelope.gain.setValueAtTime(0, start);
	envelope.gain.linearRampToValueAtTime(reached, start + Math.min(hold, PAD_ATTACK));
	if (reached > SILENT) decay(envelope.gain, reached, start + hold, end);
	filter.connect(envelope);
	envelope.connect(output);

	for (const detune of [-PAD_DETUNE, PAD_DETUNE]) {
		const oscillator = context.createOscillator();
		oscillator.type = 'sawtooth';
		oscillator.frequency.value = frequency;
		oscillator.detune.value = detune;
		oscillator.connect(filter);
		oscillator.start(start);
		oscillator.stop(end);
	}
};
