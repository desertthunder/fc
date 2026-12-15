import { describe, expect, it } from 'vitest';
import { midiToFrequency } from './clock';
import { GUITAR_HIGHEST, GUITAR_LOWEST, guitarLength, playGuitar, playStrum } from './guitar';

const RATE = 44_100;
const START = 0.05;

/** Render from `START` into a buffer `length` seconds long after it, plus half a second to hear what follows. */
const render = async (length: number, play: (output: AudioNode) => void) => {
	const context = new OfflineAudioContext(1, Math.ceil((START + length + 0.5) * RATE), RATE);
	play(context.destination);
	const samples = (await context.startRendering()).getChannelData(0);
	const at = (seconds: number) => Math.round((START + seconds) * RATE);
	const window = (from: number, to: number) => samples.subarray(at(from), at(to));
	const rms = (from: number, to: number) => {
		const part = window(from, to);
		return Math.sqrt(part.reduce((sum, sample) => sum + sample * sample, 0) / part.length);
	};
	return {
		window,
		rms,
		peak: samples.reduce((top, sample) => Math.max(top, Math.abs(sample)), 0),
		before: Math.max(...samples.subarray(0, at(0)).map(Math.abs)),
		after: Math.max(...samples.subarray(at(length) + 1).map(Math.abs))
	};
};

/**
 * The frequency of a window by autocorrelation, searched within a factor of 1.4 of `near` either way, so an octave error or a
 * note out of tune by more than a few cents fails.
 */
const frequencyOf = (samples: Float32Array, near: number) => {
	const correlate = (lag: number) => {
		let sum = 0;
		let energy = 0;
		for (let n = 0; n + lag < samples.length; n++) {
			sum += samples[n] * samples[n + lag];
			energy += samples[n] ** 2 + samples[n + lag] ** 2;
		}
		return (2 * sum) / energy;
	};
	const period = RATE / near;
	let best = Math.floor(period / 1.4);
	for (let lag = best + 1; lag <= Math.ceil(period * 1.4); lag++) if (correlate(lag) > correlate(best)) best = lag;
	const [left, middle, right] = [correlate(best - 1), correlate(best), correlate(best + 1)];
	const shift = (left - right) / (2 * (left - 2 * middle + right));
	return { frequency: RATE / (best + shift), clarity: middle };
};

const cents = (frequency: number, midi: number) => 1200 * Math.log2(frequency / midiToFrequency(midi));

describe('a plucked string', () => {
	const pitches = Array.from({ length: GUITAR_HIGHEST - GUITAR_LOWEST + 1 }, (_, index) => GUITAR_LOWEST + index);

	it(`plays every pitch from MIDI ${GUITAR_LOWEST} to ${GUITAR_HIGHEST} in tune`, async () => {
		for (const midi of pitches) {
			const sound = await render(0.4, (output) => playGuitar(output, midi, { time: START, duration: 0.35 }));
			const { frequency, clarity } = frequencyOf(sound.window(0.1, 0.3), midiToFrequency(midi));
			expect(clarity, `MIDI ${midi}`).toBeGreaterThan(0.9);
			expect(Math.abs(cents(frequency, midi)), `MIDI ${midi} at ${frequency.toFixed(2)} Hz`).toBeLessThan(2);
		}
	});

	it.each([GUITAR_LOWEST, 64, GUITAR_HIGHEST])('decays when MIDI %i rings out, then is silent', async (midi) => {
		const length = guitarLength(midi);
		const sound = await render(length, (output) => playGuitar(output, midi, { time: START }));
		expect(sound.before).toBe(0);
		expect(sound.rms(0, 0.1)).toBeGreaterThan(0.01);
		expect(sound.rms(length / 2, length / 2 + 0.1)).toBeLessThan(sound.rms(0, 0.1) / 10);
		expect(sound.after).toBe(0);
	});

	it('stops within its damping time once its duration is up', async () => {
		const sound = await render(guitarLength(48, { duration: 0.2 }), (output) =>
			playGuitar(output, 48, { time: START, duration: 0.2 })
		);
		expect(sound.rms(0.1, 0.2)).toBeGreaterThan(0.01);
		expect(sound.after).toBe(0);
	});

	it('stops short and sounds darker when muted', async () => {
		const open = await render(0.15, (output) => playGuitar(output, 52, { time: START, duration: 0.15 }));
		const muted = await render(guitarLength(52, { muted: true }), (output) =>
			playGuitar(output, 52, { time: START, muted: true })
		);
		expect(guitarLength(52, { muted: true })).toBeLessThan(0.25);
		expect(muted.rms(0, 0.03)).toBeGreaterThan(0.005);
		expect(muted.after).toBe(0);
		/** Mean size of the change from one sample to the next, relative to the signal: a measure of brightness. */
		const edge = (samples: Float32Array) => {
			let change = 0;
			let size = 0;
			for (let n = 1; n < samples.length; n++) {
				change += Math.abs(samples[n] - samples[n - 1]);
				size += Math.abs(samples[n]);
			}
			return change / size;
		};
		expect(edge(muted.window(0, 0.03))).toBeLessThan(edge(open.window(0, 0.03)));
	});

	it('plays quieter at a lower level and is silent at level 0', async () => {
		const full = await render(0.3, (output) => playGuitar(output, 60, { time: START, duration: 0.25 }));
		const half = await render(0.3, (output) => playGuitar(output, 60, { time: START, duration: 0.25, level: 0.5 }));
		const none = await render(0.3, (output) => playGuitar(output, 60, { time: START, level: 0 }));
		expect(half.peak).toBeCloseTo(full.peak / 2, 3);
		expect(none.peak).toBe(0);
	});
});

describe('a string that moves after the pluck', () => {
	it('reaches the pitch of a hammer-on with no new attack', async () => {
		const sound = await render(0.6, (output) =>
			playGuitar(output, 59, { time: START, duration: 0.55, pitches: [{ time: START + 0.3, midi: 61 }] })
		);
		for (const [from, to, midi] of [
			[0.1, 0.28, 59],
			[0.32, 0.5, 61]
		]) {
			const { frequency } = frequencyOf(sound.window(from, to), midiToFrequency(midi));
			expect(Math.abs(cents(frequency, midi)), `MIDI ${midi}`).toBeLessThan(2);
		}
		expect(sound.rms(0.3, 0.33)).toBeLessThan(sound.rms(0.27, 0.3));
	});

	it('glides up a bend and holds the pitch it reaches', async () => {
		const sound = await render(0.7, (output) =>
			playGuitar(output, 62, { time: START, duration: 0.65, pitches: [{ time: START + 0.2, midi: 64, glide: 0.15 }] })
		);
		const halfway = frequencyOf(sound.window(0.11, 0.14), midiToFrequency(63)).frequency;
		expect(cents(halfway, 62)).toBeGreaterThan(30);
		expect(cents(halfway, 64)).toBeLessThan(-30);
		const { frequency } = frequencyOf(sound.window(0.25, 0.55), midiToFrequency(64));
		expect(Math.abs(cents(frequency, 64))).toBeLessThan(2);
	});
});

describe('a harmonic', () => {
	/** Share of a window's energy in its fundamental, by correlating it with a sine and a cosine at that frequency. */
	const purity = (samples: Float32Array, frequency: number) => {
		let sine = 0;
		let cosine = 0;
		let energy = 0;
		for (let n = 0; n < samples.length; n++) {
			const phase = (2 * Math.PI * frequency * n) / RATE;
			sine += samples[n] * Math.sin(phase);
			cosine += samples[n] * Math.cos(phase);
			energy += samples[n] ** 2;
		}
		return (2 * (sine ** 2 + cosine ** 2)) / (samples.length * energy);
	};

	it.each([52, 59, 64, 76, 92])('plays MIDI %i in tune', async (midi) => {
		const sound = await render(0.4, (output) => playGuitar(output, midi, { time: START, harmonic: true }));
		const { frequency, clarity } = frequencyOf(sound.window(0.1, 0.3), midiToFrequency(midi));
		expect(clarity).toBeGreaterThan(0.9);
		expect(Math.abs(cents(frequency, midi))).toBeLessThan(2);
	});

	it('sounds purer than a fretted note at the same pitch', async () => {
		const fretted = await render(0.3, (output) => playGuitar(output, 64, { time: START, duration: 0.25 }));
		const harmonic = await render(0.3, (output) =>
			playGuitar(output, 64, { time: START, duration: 0.25, harmonic: true })
		);
		const frequency = midiToFrequency(64);
		expect(purity(harmonic.window(0.02, 0.12), frequency)).toBeGreaterThan(0.9);
		expect(purity(harmonic.window(0.02, 0.12), frequency)).toBeGreaterThan(
			purity(fretted.window(0.02, 0.12), frequency)
		);
	});
});

describe('a strum', () => {
	/** E major in open position, low string first. */
	const E_MAJOR = [40, 47, 52, 56, 59, 64];

	it('stays under full scale with six strings at level 1', async () => {
		const sound = await render(guitarLength(40), (output) => playStrum(output, E_MAJOR, { time: START }));
		expect(sound.before).toBe(0);
		expect(sound.peak).toBeGreaterThan(0.1);
		expect(sound.peak).toBeLessThan(1);
		expect(sound.after).toBe(0);
	});

	it.each([
		['down', 40],
		['up', 76]
	] as const)('plays the strings in %s order, starting with MIDI %i', async (direction, first) => {
		const sound = await render(0.5, (output) =>
			playStrum(output, [40, 76], { time: START, direction, spread: 0.15, duration: 0.4 })
		);
		const { frequency } = frequencyOf(sound.window(0.03, 0.14), midiToFrequency(first));
		expect(Math.abs(cents(frequency, first))).toBeLessThan(2);
		expect(sound.rms(0.03, 0.14)).toBeGreaterThan(0.01);
	});

	it('damps every string together at the end of its duration', async () => {
		const sound = await render(0.35, (output) => playStrum(output, E_MAJOR, { time: START, duration: 0.3 }));
		expect(sound.rms(0.2, 0.3)).toBeGreaterThan(0.01);
		expect(sound.after).toBe(0);
	});
});
