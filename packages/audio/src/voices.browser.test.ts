import { describe, expect, it } from 'vitest';
import { DRUM_LENGTH, padLength, playClap, playHat, playKick, playNoise, playPad, type VoiceHit } from './voices';

const RATE = 44_100;
const START = 0.05;

/** Render one voice from `START` into a buffer half a second longer than it should sound. */
const render = async (length: number, play: (output: AudioNode) => void) => {
	const context = new OfflineAudioContext(1, Math.ceil((START + length + 0.5) * RATE), RATE);
	play(context.destination);
	const samples = (await context.startRendering()).getChannelData(0);
	const at = (seconds: number) => Math.round(seconds * RATE);
	const during = samples.subarray(at(START), at(START + length));
	const after = samples.subarray(at(START + length) + 1);
	return {
		peak: Math.max(...during.map(Math.abs)),
		rms: Math.sqrt(during.reduce((sum, sample) => sum + sample * sample, 0) / during.length),
		before: Math.max(...samples.subarray(0, at(START)).map(Math.abs)),
		after: Math.max(...after.map(Math.abs))
	};
};

const drums: [name: keyof typeof DRUM_LENGTH, play: (output: AudioNode, hit: VoiceHit) => void][] = [
	['kick', playKick],
	['clap', playClap],
	['hat', playHat]
];

describe.each(drums)('the %s', (name, play) => {
	it('sounds at its time, stays under full scale and is silent after its length', async () => {
		const sound = await render(DRUM_LENGTH[name], (output) => play(output, { time: START, level: 1 }));
		expect(sound.before).toBe(0);
		expect(sound.rms).toBeGreaterThan(0.01);
		expect(sound.peak).toBeLessThan(1);
		expect(sound.after).toBe(0);
	});

	it('plays quieter at a lower level', async () => {
		const full = await render(DRUM_LENGTH[name], (output) => play(output, { time: START, level: 1 }));
		const half = await render(DRUM_LENGTH[name], (output) => play(output, { time: START, level: 0.5 }));
		expect(half.peak).toBeCloseTo(full.peak / 2, 2);
	});
});

describe('a noise hit', () => {
	it('sounds at its time and is silent after its length', async () => {
		const sound = await render(0.2, (output) =>
			playNoise(output, { time: START, length: 0.2, filter: 'lowpass', frequency: 400, gain: 1 })
		);
		expect(sound.before).toBe(0);
		expect(sound.rms).toBeGreaterThan(0.01);
		expect(sound.after).toBe(0);
	});
});

describe('the pad', () => {
	it.each([28, 48, 60, 72, 96])('plays MIDI note %i under full scale and is silent after its release', async (midi) => {
		const sound = await render(padLength(1), (output) => playPad(output, midi, { time: START, level: 1, duration: 1 }));
		expect(sound.before).toBe(0);
		expect(sound.rms).toBeGreaterThan(0.01);
		expect(sound.peak).toBeLessThan(1);
		expect(sound.after).toBe(0);
	});

	it('releases a note shorter than its attack without a jump', async () => {
		const sound = await render(padLength(0.05), (output) =>
			playPad(output, 60, { time: START, level: 1, duration: 0.05 })
		);
		expect(sound.rms).toBeGreaterThan(0);
		expect(sound.peak).toBeLessThan(0.1);
		expect(sound.after).toBe(0);
	});

	it('is silent at level 0', async () => {
		const sound = await render(padLength(1), (output) => playPad(output, 60, { time: START, level: 0 }));
		expect(sound.peak).toBe(0);
	});
});
