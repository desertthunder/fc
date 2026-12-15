import { midiToFrequency } from './clock';

export type GuitarNote = {
	/** When to start, on the audio clock in seconds. Defaults to now. */
	time?: number;
	/** Level from 0 to 1. Six strings struck together at 1 stay under full scale. Defaults to 1. */
	level?: number;
	/**
	 * Seconds from the pluck until the string is damped. It then stops within `GUITAR_DAMP`. Leave it out to let the
	 * string ring until it dies away.
	 */
	duration?: number;
	/** Palm muted: a dark, short thud that stops by itself. A muted strum is all clicks. Defaults to false. */
	muted?: boolean;
	/**
	 * Pitches the string moves to after the pluck, with no new attack: a hammer-on, pull-off, slide or bend. Each is
	 * reached at its `time`, after gliding for `glide` seconds, or at once when `glide` is 0 or left out.
	 */
	pitches?: readonly GuitarPitch[];
	/**
	 * A harmonic: the string is touched at a node, so it rings purer, with little but the note itself. Give the pitch
	 * the harmonic sounds, such as `harmonicNote` from `@fc/theory` gives. Ignored when `muted`. Defaults to false.
	 */
	harmonic?: boolean;
};

/** A pitch a sounding string moves to, on the audio clock in seconds. */
export type GuitarPitch = { time: number; midi: number; glide?: number };

export type GuitarStrum = GuitarNote & {
	/** A down strum plays the lowest string first, an up strum the highest. Defaults to down. */
	direction?: 'down' | 'up';
	/** Seconds between one string and the next. Defaults to `STRUM_SPREAD`. */
	spread?: number;
};

/** D2, the low string of drop D. */
export const GUITAR_LOWEST = 38;
/** E6, fret 24 on the high E string. */
export const GUITAR_HIGHEST = 88;
/** Seconds between strings in a strum. */
export const STRUM_SPREAD = 0.012;
/** Seconds a damped string takes to fall silent. */
export const GUITAR_DAMP = 0.05;

/** Peak of one string at level 1, so six strings at their peaks sum under full scale. */
const PEAK = 0.16;
/** Seconds a palm-muted string rings before it is silent. */
const MUTED_RING = 0.18;
/** Where the pick strikes, as a fraction of the string from the bridge. It shapes the tone by cancelling harmonics. */
const PICK_POSITION = 0.18;
/** How the string is struck: plain, palm muted or as a harmonic. */
type Tone = 'open' | 'muted' | 'harmonic';
/** How much the pick's noise is smoothed before it starts the string: higher is darker. */
const PICK_SMOOTHING = { open: 0.35, muted: 0.8 };
/**
 * What a harmonic starts from, besides its own pitch: a little of the octave above it and a trace of the pick's noise.
 * The touching finger stops every partial without a node where it touches, so little else is left.
 */
const HARMONIC_MIX = { octave: 0.12, noise: 0.04 };
/** Seconds of fade at the end of a ring, so the last sample is exactly zero. */
const TAIL = 0.005;
/** Strings kept for each context. A strum reuses them, and a long lesson touches a few dozen pitches. */
const CACHE_SIZE = 48;

/**
 * Seconds an open string rings before it falls 60 dB. Low strings ring longer than high ones, as on a real guitar:
 * about 4 s on the low E and a little over 1 s at fret 24.
 */
const ringOf = (frequency: number) => Math.min(4, Math.max(1, 4 * (82.4 / frequency) ** 0.45));

/** How long a string sounds in all, from the pluck to silence. */
export const guitarLength = (
	midi: number,
	{ duration, muted = false }: Pick<GuitarNote, 'duration' | 'muted'> = {}
) => {
	const ring = muted ? MUTED_RING : ringOf(midiToFrequency(midi));
	return duration === undefined ? ring : Math.min(ring, Math.max(duration, 0) + GUITAR_DAMP);
};

/** Start times of each string of a strum, in the order the notes were given, from the strum's start. */
export const strumOffsets = (count: number, { direction = 'down', spread = STRUM_SPREAD }: GuitarStrum = {}) =>
	Array.from({ length: count }, (_, index) => (direction === 'down' ? index : count - 1 - index) * Math.max(spread, 0));

const clampLevel = (level: number) => Math.min(1, Math.max(0, level));

/**
 * One plucked string by the Karplus-Strong method: a burst of noise runs round a delay line one period long, and an
 * averaging filter in the loop takes away more of the high harmonics on every pass, as a real string loses them.
 * An all-pass filter adds the fraction of a sample the delay line cannot, so every pitch is in tune. A Web Audio
 * delay in a feedback loop cannot be shorter than 128 samples, too long for any note above 344 Hz, so the string is
 * worked out here and played from a buffer.
 */
const pluck = (sampleRate: number, midi: number, tone: Tone): Float32Array<ArrayBuffer> => {
	const frequency = midiToFrequency(midi);
	const period = sampleRate / frequency;
	// The averaging filter delays by half a sample, and the all-pass is stable for a fraction from 0.1 to 1.1.
	const length = Math.max(2, Math.floor(period - 0.6));
	const fraction = period - 0.5 - length;
	const allpass = (1 - fraction) / (1 + fraction);
	const ring = tone === 'muted' ? MUTED_RING : ringOf(frequency);
	const loss = 10 ** (-3 / (ring * frequency)) / Math.cos((Math.PI * frequency) / sampleRate);
	const keep = Math.min(loss, 0.99999);

	const line = new Float32Array(length);
	const smoothing = tone === 'muted' ? PICK_SMOOTHING.muted : PICK_SMOOTHING.open;
	// mulberry32 with a fixed seed, so a string renders the same every time.
	let seed = 0x9_17a5 + midi;
	let smoothed = 0;
	for (let index = 0; index < length; index++) {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		const noise = (((t ^ (t >>> 14)) >>> 0) / 4_294_967_296) * 2 - 1;
		smoothed = smoothing * smoothed + (1 - smoothing) * noise;
		line[index] = smoothed;
	}
	if (tone === 'harmonic') {
		line.set(
			line.map((noise, index) => {
				const phase = (2 * Math.PI * index) / period;
				return Math.sin(phase) + HARMONIC_MIX.octave * Math.sin(2 * phase) + HARMONIC_MIX.noise * noise;
			})
		);
	} else {
		// Taking away the burst a little later in its own cycle leaves out the harmonics with a node where the pick strikes,
		// and leaves the burst with no DC offset for the loop to carry.
		const pick = Math.max(1, Math.round(PICK_POSITION * length));
		line.set(line.map((sample, index) => sample - line[(index - pick + length) % length]));
	}

	const samples = new Float32Array(Math.ceil(ring * sampleRate));
	let index = 0;
	let previous = 0;
	let allpassIn = 0;
	let allpassOut = 0;
	for (let n = 0; n < samples.length; n++) {
		const sample = line[index];
		samples[n] = sample;
		const averaged = keep * 0.5 * (sample + previous);
		previous = sample;
		allpassOut = allpass * averaged + allpassIn - allpass * allpassOut;
		allpassIn = averaged;
		line[index] = allpassOut;
		index = index + 1 === length ? 0 : index + 1;
	}

	const peak = samples.reduce((top, sample) => Math.max(top, Math.abs(sample)), 0) || 1;
	const tail = Math.min(samples.length, Math.ceil(TAIL * sampleRate));
	for (let n = 0; n < samples.length; n++) {
		const fade = Math.min(1, (samples.length - 1 - n) / tail);
		samples[n] = (samples[n] / peak) * fade;
	}
	return samples;
};

const strings = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();

/** The buffer for one string, worked out once for each context and kept for the most recent pitches. */
const stringFor = (context: BaseAudioContext, midi: number, tone: Tone) => {
	let cache = strings.get(context);
	if (!cache) strings.set(context, (cache = new Map<string, AudioBuffer>()));
	const key = `${midi}${tone}`;
	let buffer = cache.get(key);
	if (buffer) {
		cache.delete(key);
	} else {
		const samples = pluck(context.sampleRate, midi, tone);
		buffer = context.createBuffer(1, samples.length, context.sampleRate);
		buffer.copyToChannel(samples, 0);
		if (cache.size >= CACHE_SIZE) cache.delete(cache.keys().next().value!);
	}
	cache.set(key, buffer);
	return buffer;
};

/** Pluck one guitar string at a MIDI pitch. Any pitch plays; a guitar reaches `GUITAR_LOWEST` to `GUITAR_HIGHEST`. */
export const playGuitar = (output: AudioNode, midi: number, note: GuitarNote = {}): void => {
	const { time, level = 1, duration, muted = false, harmonic = false, pitches = [] } = note;
	const context = output.context;
	const start = time ?? context.currentTime;
	const peak = PEAK * clampLevel(level);
	if (peak === 0) return;
	const end = start + guitarLength(midi, { duration, muted });

	const source = context.createBufferSource();
	source.buffer = stringFor(context, midi, muted ? 'muted' : harmonic ? 'harmonic' : 'open');
	const envelope = context.createGain();
	envelope.gain.setValueAtTime(peak, start);
	const damped = duration === undefined ? end : start + Math.max(duration, 0);
	if (damped < end) {
		envelope.gain.setValueAtTime(peak, damped);
		envelope.gain.linearRampToValueAtTime(0, end);
	}
	let rate = 1;
	for (const pitch of [...pitches].sort((a, b) => a.time - b.time)) {
		const reached = Math.max(pitch.time, start);
		const glide = Math.min(Math.max(pitch.glide ?? 0, 0), reached - start);
		const next = 2 ** ((pitch.midi - midi) / 12);
		// The buffer was worked out for `midi`, so playing it faster or slower moves the whole string's pitch.
		source.playbackRate.setValueAtTime(glide > 0 ? rate : next, reached - glide);
		if (glide > 0) source.playbackRate.linearRampToValueAtTime(next, reached);
		rate = next;
	}
	source.connect(envelope);
	envelope.connect(output);
	source.start(start);
	source.stop(end);
};

/**
 * Strum a chord. Give the notes from the lowest string to the highest, leaving out strings that are not played. With
 * a duration, every string is damped at the same moment, as a hand stops a chord.
 */
export const playStrum = (output: AudioNode, midis: readonly number[], strum: GuitarStrum = {}): void => {
	const start = strum.time ?? output.context.currentTime;
	const offsets = strumOffsets(midis.length, strum);
	for (const [index, midi] of midis.entries()) {
		const offset = offsets[index];
		const duration = strum.duration === undefined ? undefined : Math.max(strum.duration - offset, 0);
		const { level, muted, harmonic } = strum;
		playGuitar(output, midi, { level, muted, harmonic, time: start + offset, duration });
	}
};
