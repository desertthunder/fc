import { secondsPerStep, type Step } from '@fc/audio';
import { describe, expect, it } from 'vitest';
import { presetGrid } from '../presets';
import { DEFAULT_SOUND, eventsAt, type Song } from '../song';
import { createPatch } from './patch';

const RATE = 44_100;
const song: Song = { grid: presetGrid('balanced', { tonic: 9, scale: 'minor:pentatonic' }), sound: DEFAULT_SOUND };
const length = secondsPerStep(song.sound.bpm);

/** Render one bar of the song, with every layer on, through the patch. */
const renderBar = async (cancelAfter?: number) => {
	const context = new OfflineAudioContext(2, Math.ceil(RATE * (length * 16 + 1.5)), RATE);
	const patch = createPatch(context, context.destination, song.sound);
	const sound: Song = { ...song, sound: { ...song.sound, layers: { ...song.sound.layers, shimmer: true } } };
	for (let index = 0; index < 16; index++) {
		const step: Step = { index, bar: 0, step: index, time: 0.05 + index * length, duration: length };
		const cancels = eventsAt(sound, index).map((event) => patch.play(event, step));
		if (cancelAfter !== undefined && index >= cancelAfter) for (const cancel of cancels) cancel();
	}
	return context.startRendering();
};

const peak = (buffer: AudioBuffer, from = 0, to = buffer.duration) => {
	let max = 0;
	for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
		const samples = buffer.getChannelData(channel).subarray(Math.floor(from * RATE), Math.floor(to * RATE));
		for (const sample of samples) max = Math.max(max, Math.abs(sample));
	}
	return max;
};

describe('createPatch', () => {
	it('plays a full bar loud enough to hear and below clipping', async () => {
		const level = peak(await renderBar());
		expect(level).toBeGreaterThan(0.2);
		expect(level).toBeLessThan(1);
	});

	it('silences the steps it cancels', async () => {
		const buffer = await renderBar(8);
		expect(peak(buffer, 0.05, 0.05 + length * 7)).toBeGreaterThan(0.1);
		// The pad on step 0 and the echoes of steps before 8 ring on, so check well after them.
		expect(peak(buffer, 0.05 + length * 16 + 1.2)).toBeLessThan(0.02);
	});
});
