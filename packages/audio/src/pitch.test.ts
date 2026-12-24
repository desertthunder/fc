import { describe, expect, it } from 'vitest';
import { frequencyToMidi, midiToFrequency } from './clock';
import { detectPitch } from './pitch';

const RATE = 48_000;
const SIZE = 4096;

/** Add up waves, each a frequency and a level. */
const waves = (...parts: [frequency: number, level: number][]) =>
	Float32Array.from({ length: SIZE }, (_, n) =>
		parts.reduce((sum, [frequency, level]) => sum + level * Math.sin((2 * Math.PI * frequency * n) / RATE), 0)
	);

/** White noise that is the same on every run. */
const noise = (level: number) => {
	let seed = 1;
	return Float32Array.from({ length: SIZE }, () => {
		seed = (seed * 16_807) % 2_147_483_647;
		return level * ((2 * seed) / 2_147_483_647 - 1);
	});
};

const centsFrom = (samples: Float32Array, frequency: number) =>
	100 * (frequencyToMidi(detectPitch(samples, RATE)?.frequency ?? NaN) - frequencyToMidi(frequency));

describe('detectPitch', () => {
	it('reads every pitch from a flat low D to a sharp high E within a cent', () => {
		for (let midi = 36.5; midi <= 66; midi += 0.25) {
			const frequency = midiToFrequency(midi);
			expect(Math.abs(centsFrom(waves([frequency, 0.2]), frequency)), `MIDI ${midi}`).toBeLessThan(1);
		}
	});

	it('reads the low note when its overtones are louder than it', () => {
		const low = midiToFrequency(38);
		expect(Math.abs(centsFrom(waves([low, 0.05], [2 * low, 0.3], [3 * low, 0.2]), low))).toBeLessThan(1);
	});

	it('reads a quiet note over a constant offset', () => {
		const samples = waves([110, 0.01]).map((sample) => sample + 0.2);
		expect(Math.abs(centsFrom(samples, 110))).toBeLessThan(1);
	});

	it.each([
		['silence', new Float32Array(SIZE)],
		['a sound under the quietest level', waves([110, 0.0005])],
		['noise', noise(0.3)],
		['the hum of 50 Hz mains', waves([50, 0.1])],
		['the hum of 60 Hz mains', waves([60, 0.1])],
		['two strings at once', waves([110, 0.2], [midiToFrequency(50), 0.2], [midiToFrequency(55), 0.2])],
		['too few samples', waves([110, 0.2]).subarray(0, 100)]
	])('gives no pitch for %s', (_, samples) => {
		expect(detectPitch(samples, RATE)).toBeNull();
	});
});
