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

/** One full-scale sample at `time`, then silence. */
const click = (context: BaseAudioContext, time: number, destination: AudioNode) => {
	const buffer = context.createBuffer(1, 1, RATE);
	buffer.getChannelData(0)[0] = 1;
	play(context, buffer, destination, time);
};

/** Where the loudest sample after `from` is, in seconds. */
const loudestAfter = (samples: Float32Array, from: number) => {
	let best = Math.round(from * RATE);
	for (let i = best; i < samples.length; i++) if (Math.abs(samples[i]) > Math.abs(samples[best])) best = i;
	return best / RATE;
};

describe('echo', () => {
	it('repeats a sound after the given beats at the tempo it is given, and follows a tempo change', async () => {
		const context = new OfflineAudioContext(1, 4 * RATE, RATE);
		const effects = createEffects(context, { destination: context.destination, tempo: 120, echoBeats: 0.75 });
		effects.echo.set(1, 0);
		effects.feedback.set(0, 0);
		effects.tempo(90, 2);
		click(context, 0.1, effects.input);
		click(context, 2.1, effects.input);
		const rendered = (await context.startRendering()).getChannelData(0);

		expect(loudestAfter(rendered, 0.2)).toBe(0.1 + secondsPerBeat(120) * 0.75);
		expect(loudestAfter(rendered, 2.2)).toBe(2.1 + secondsPerBeat(90) * 0.75);
	});

	it('repeats each echo at the feedback level, at most one render quantum late', async () => {
		const context = new OfflineAudioContext(1, 2 * RATE, RATE);
		const effects = createEffects(context, { destination: context.destination, tempo: 120, echoBeats: 1 });
		effects.echo.set(1, 0);
		effects.feedback.set(0.5, 0);
		click(context, 0, effects.input);
		const rendered = (await context.startRendering()).getChannelData(0);

		expect(rendered[0.5 * RATE]).toBeCloseTo(1);
		const late = Math.round(loudestAfter(rendered, 0.75) * RATE) - RATE;
		expect(late).toBeGreaterThanOrEqual(0);
		expect(late).toBeLessThanOrEqual(128);
		expect(rendered[RATE + late]).toBeCloseTo(0.5);
	});
});

describe('reverb', () => {
	it('adds a tail that dies away', async () => {
		const context = new OfflineAudioContext(1, 4 * RATE, RATE);
		const effects = createEffects(context, { destination: context.destination });
		effects.reverb.set(1, 0);
		click(context, 0, effects.input);
		const rendered = (await context.startRendering()).getChannelData(0);

		const early = level(rendered, 0.01, 0.5);
		expect(early).toBeGreaterThan(0);
		expect(level(rendered, 1.5, 2)).toBeLessThan(early / 4);
		expect(level(rendered, 3, 4)).toBe(0);
	});
});

describe('with every send at zero', () => {
	it('passes the input through unchanged, even after the sends were turned up', async () => {
		const seconds = 1;
		const direct = new OfflineAudioContext(1, seconds * RATE, RATE);
		play(direct, noise(direct, seconds), direct.destination);

		const through = new OfflineAudioContext(1, seconds * RATE, RATE);
		const effects = createEffects(through, { destination: through.destination });
		for (const send of [effects.echo, effects.reverb]) {
			send.set(1, 0);
			send.set(0, 0);
		}
		play(through, noise(through, seconds), effects.input);

		const [expected, actual] = await Promise.all([direct.startRendering(), through.startRendering()]);
		expect(actual.getChannelData(0)).toEqual(expected.getChannelData(0));
	});
});
