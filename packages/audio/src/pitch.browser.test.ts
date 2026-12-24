import { describe, expect, it } from 'vitest';
import { frequencyToMidi } from './clock';
import { detectPitch } from './pitch';

/** Half steps down from E to D, which slows the recorded low E to the low D of drop D. */
const WHOLE_STEP = -2;

/** A recorded note as an input at `rate` would hear it, moved by some half steps. */
const record = async (name: string, rate: number, move = 0) => {
	const data = await (await fetch(new URL(`./fixtures/open-strings/${name}.flac`, import.meta.url))).arrayBuffer();
	const buffer = await new OfflineAudioContext(1, 1, rate).decodeAudioData(data);
	const speed = 2 ** (move / 12);
	const context = new OfflineAudioContext(1, Math.floor(buffer.length / speed), rate);
	const source = context.createBufferSource();
	source.buffer = buffer;
	source.playbackRate.value = speed;
	source.connect(context.destination);
	source.start();
	return (await context.startRendering()).getChannelData(0);
};

/** The pitch each tenth of a second, in MIDI notes, from just after the pick. */
const pitches = (samples: Float32Array, rate: number) => {
	const size = 4096;
	const found: number[] = [];
	for (let at = Math.round(0.1 * rate); at + size < rate * 1.3; at += Math.round(0.1 * rate))
		found.push(frequencyToMidi(detectPitch(samples.slice(at, at + size), rate)?.frequency ?? NaN));
	return found;
};

describe.each([44_100, 48_000])('a recorded guitar at %i Hz', (rate) => {
	it.each([
		['e2', 40],
		['a2', 45],
		['d3', 50],
		['g3', 55],
		['b3', 59],
		['e4', 64]
	])('hears the open string %s for as long as it rings', async (name, midi) => {
		const heard = pitches(await record(name, rate), rate);
		// The guitar itself was tuned within about 15 cents, so this proves the note and that no octave is mistaken.
		for (const pitch of heard) expect(Math.abs(pitch - midi)).toBeLessThan(0.2);
		expect(Math.max(...heard) - Math.min(...heard), 'the reading holds still').toBeLessThan(0.1);
	});

	it('hears the low D of drop D, as the recorded low E slowed by a whole step', async () => {
		const [low, open] = [await record('e2', rate, WHOLE_STEP), await record('e2', rate)];
		const [heard, original] = [pitches(low, rate), pitches(open, rate)];
		for (const pitch of heard) expect(Math.abs(pitch - 38)).toBeLessThan(0.2);
		expect(Math.abs(heard[5] - original[5] + 2)).toBeLessThan(0.03);
	});

	it('hears a recorded string a whole step below the low D', async () => {
		const samples = await record('c2', rate);
		for (const pitch of pitches(samples, rate)) expect(Math.abs(pitch - 36)).toBeLessThan(0.2);
	});
});
