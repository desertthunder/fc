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

/** How long each drum voice sounds, in seconds. Nothing is heard after it. */
export const DRUM_LENGTH = { kick: 0.4, clap: 0.3, hat: 0.09 } as const;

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
const NOISE_SECONDS = 1;

/** How long a pad note sounds in all, from its start to the end of its release. */
export const padLength = (duration = 1): number => Math.max(duration, 0) + PAD_RELEASE;

const clampLevel = (level: number) => Math.min(1, Math.max(0, level));

/**
 * White noise from a fixed seed, made once for each context. A fixed seed renders the same clap and hat every
 * time, so a render can be compared with the last.
 */
const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();
const noiseFor = (context: BaseAudioContext) => {
	let buffer = noiseBuffers.get(context);
	if (buffer) return buffer;
	buffer = context.createBuffer(1, Math.ceil(context.sampleRate * NOISE_SECONDS), context.sampleRate);
	const samples = buffer.getChannelData(0);
	// mulberry32
	let seed = 0x5eed;
	for (let i = 0; i < samples.length; i++) {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		samples[i] = (((t ^ (t >>> 14)) >>> 0) / 4_294_967_296) * 2 - 1;
	}
	noiseBuffers.set(context, buffer);
	return buffer;
};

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

/** A kick drum: a sine that drops from 160 Hz to 45 Hz as it fades. */
export const playKick = (output: AudioNode, { time, level = 1 }: VoiceHit = {}): void => {
	const context = output.context;
	const start = startOf(output, time);
	const end = start + DRUM_LENGTH.kick;
	const oscillator = context.createOscillator();
	const envelope = context.createGain();
	oscillator.frequency.setValueAtTime(160, start);
	oscillator.frequency.exponentialRampToValueAtTime(45, start + 0.12);
	envelope.gain.setValueAtTime(0, start);
	envelope.gain.linearRampToValueAtTime(0.9 * clampLevel(level), start + 0.002);
	decay(envelope.gain, 0.9 * clampLevel(level), start + 0.002, end);
	oscillator.connect(envelope);
	envelope.connect(output);
	oscillator.start(start);
	oscillator.stop(end);
};

/** A hand clap: three quick bursts of band-passed noise and a short tail, the way several hands land together. */
export const playClap = (output: AudioNode, { time, level = 1 }: VoiceHit = {}): void => {
	const context = output.context;
	const start = startOf(output, time);
	const end = start + DRUM_LENGTH.clap;
	// Above 1 because the narrow band-pass keeps only a small part of the noise.
	const peak = 1.6 * clampLevel(level);
	const source = context.createBufferSource();
	const filter = context.createBiquadFilter();
	const envelope = context.createGain();
	source.buffer = noiseFor(context);
	filter.type = 'bandpass';
	filter.frequency.value = 1500;
	filter.Q.value = 1.2;
	envelope.gain.setValueAtTime(0, start);
	for (const burst of [0, 0.011, 0.022]) {
		envelope.gain.setValueAtTime(peak, start + burst);
		envelope.gain.exponentialRampToValueAtTime(peak * 0.15, start + burst + 0.01);
	}
	decay(envelope.gain, peak, start + 0.033, end);
	source.connect(filter);
	filter.connect(envelope);
	envelope.connect(output);
	source.start(start);
	source.stop(end);
};

export type NoiseHit = {
	/** When to start, on the audio clock in seconds. Defaults to now. */
	time?: number;
	/** How long it sounds, in seconds. Nothing is heard after it. */
	length: number;
	filter: 'lowpass' | 'bandpass' | 'highpass';
	/** The filter's frequency, in Hz. */
	frequency: number;
	/** The gain after the filter. It can be above 1, because a narrow or low filter keeps only a small part of the noise. */
	gain: number;
};

/** A hit of filtered noise that fades out over its length. */
export const playNoise = (output: AudioNode, { time, length, filter: type, frequency, gain }: NoiseHit): void => {
	const context = output.context;
	const start = startOf(output, time);
	const end = start + length;
	const source = context.createBufferSource();
	const filter = context.createBiquadFilter();
	const envelope = context.createGain();
	source.buffer = noiseFor(context);
	filter.type = type;
	filter.frequency.value = frequency;
	envelope.gain.setValueAtTime(0, start);
	envelope.gain.linearRampToValueAtTime(gain, start + 0.001);
	decay(envelope.gain, gain, start + 0.001, end);
	source.connect(filter);
	filter.connect(envelope);
	envelope.connect(output);
	source.start(start);
	source.stop(end);
};

/** A closed hi-hat: high-passed noise that fades in a few tens of milliseconds. */
export const playHat = (output: AudioNode, { time, level = 1 }: VoiceHit = {}): void =>
	playNoise(output, {
		time,
		length: DRUM_LENGTH.hat,
		filter: 'highpass',
		frequency: 7000,
		gain: 0.35 * clampLevel(level)
	});
