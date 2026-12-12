import { describe, expect, it } from 'vitest';
import { secondsPerBeat } from './clock';
import { createEffects } from './effects';

/** Low enough to render seconds of audio quickly, and a whole number of samples per beat at the tempos used. */
const RATE = 8000;

/** Noise from a fixed seed, so every run renders the same sound. */
const noise = (context: BaseAudioContext, seconds: number) => {
	const buffer = context.createBuffer(1, Math.round(seconds * RATE), RATE);
	const samples = buffer.getChannelData(0);
	let seed = 1;
	for (let i = 0; i < samples.length; i++) {
		seed = (seed * 16_807) % 2_147_483_647;
		samples[i] = (seed / 2_147_483_647) * 2 - 1;
	}
	return buffer;
};

const play = (context: BaseAudioContext, buffer: AudioBuffer, destination: AudioNode, time = 0) => {
	const source = context.createBufferSource();
	source.buffer = buffer;
	source.connect(destination);
	source.start(time);
};

const level = (samples: Float32Array, from: number, to: number) => {
	const part = samples.subarray(Math.round(from * RATE), Math.round(to * RATE));
	return Math.sqrt(part.reduce((sum, sample) => sum + sample * sample, 0) / part.length);
};

describe('filter', () => {
	it('reaches the cutoff it was ramped to at the end of four bars in an offline render', async () => {
		const bar = secondsPerBeat(138) * 4;
		const start = 0.5;
		const end = start + bar * 4;
		const context = new OfflineAudioContext(1, Math.ceil((end + 0.5) * RATE), RATE);
		let filter: BiquadFilterNode | undefined;
		const makeFilter = context.createBiquadFilter.bind(context);
		context.createBiquadFilter = () => (filter = makeFilter());

		const effects = createEffects(context, { destination: context.destination });
		const oscillator = context.createOscillator();
		oscillator.frequency.value = 1000;
		oscillator.connect(effects.input);
		oscillator.start(0);
		effects.cutoff.rampTo(200, end, start);

		const seen: [number, number][] = [];
		for (const time of [start / 2, start + bar * 2, end, end + 0.25]) {
			void context.suspend(time).then(() => {
				seen.push([time, filter!.frequency.value]);
				void context.resume();
			});
		}
		const rendered = (await context.startRendering()).getChannelData(0);

		const open = RATE / 2;
		expect(seen.map(([time]) => time)).toEqual([start / 2, start + bar * 2, end, end + 0.25]);
		expect(seen[0][1]).toBe(open);
		// Halfway through an exponential ramp, the cutoff is the geometric mean of where it started and ended.
		expect(seen[1][1]).toBeCloseTo(Math.sqrt(open * 200), -1);
		expect(seen[2][1]).toBeCloseTo(200, 0);
		expect(seen[3][1]).toBeCloseTo(200, 3);
		for (const [time, value] of seen) expect(effects.cutoff.valueAt(time)).toBeCloseTo(value, -1);
		expect(level(rendered, end, end + 0.5)).toBeLessThan(level(rendered, 0, start) / 10);
	});
});

describe('with nothing turned up', () => {
	it('passes the input through unchanged', async () => {
		const seconds = 1;
		const direct = new OfflineAudioContext(1, seconds * RATE, RATE);
		play(direct, noise(direct, seconds), direct.destination);

		const through = new OfflineAudioContext(1, seconds * RATE, RATE);
		const effects = createEffects(through, { destination: through.destination });
		play(through, noise(through, seconds), effects.input);

		const [expected, actual] = await Promise.all([direct.startRendering(), through.startRendering()]);
		expect(actual.getChannelData(0)).toEqual(expected.getChannelData(0));
	});
});
