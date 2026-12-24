import { createAudioEngine, midiToFrequency } from '@fc/audio';
import { createFakeContext, type FakeNode } from '@fc/audio/fake-context';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitSong } from './fit-song';
import { SongPlayer } from './song-player.svelte';
import { drum, note, songOf } from './testing/songs';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const LEAD_IN = 0.05;

const createPlayer = () => {
	const fake = createFakeContext();
	const engine = createAudioEngine({ createContext: () => fake.context as unknown as AudioContext });
	/** Moves the audio clock and the timers on together. */
	const advance = async (seconds: number) => {
		for (let step = 0; step < Math.round(seconds * 10); step++) {
			fake.context.currentTime += 0.1;
			await vi.advanceTimersByTimeAsync(100);
		}
	};
	return { ...fake, engine, player: new SongPlayer(engine), advance };
};

/** The pitches an oscillator is set to, each with its time from the start of the bar in milliseconds. */
const pitchesOf = (oscillator: FakeNode | undefined) =>
	(oscillator?.calls ?? [])
		.filter(([method]) => method === 'setValueAtTime')
		.map(([, frequency = 0, time = 0]) => [
			Math.round(69 + 12 * Math.log2(frequency / midiToFrequency(69))),
			Math.round((time - LEAD_IN) * 1000)
		]);

/** The times an oscillator's note starts to fade, from the start of the bar in milliseconds. */
const fadesOf = (oscillator: FakeNode | undefined) =>
	(oscillator?.connections[0]?.calls ?? [])
		.filter(([method, value]) => method === 'setTarget' && value === 0)
		.map(([, , time = 0]) => Math.round((time - LEAD_IN) * 1000));

/** When each noise hit starts, from the start of the bar in milliseconds. */
const hitsOf = (sources: readonly FakeNode[]) =>
	sources.map(({ calls }) => Math.round(((calls.find(([method]) => method === 'start')?.[1] ?? 0) - LEAD_IN) * 1000));

describe('a bar', () => {
	// At 120 BPM with 4 rows to a beat, a row lasts 125 ms.
	const lead = [note(60, 0), note(64, 0), note(67, 0), note(72, 2, 1), note(74, 4, 4)];
	const bass = [note(36, 0, 1)];
	const fit = fitSong(songOf([lead, bass, [drum(36, 0), drum(38, 1)]]), {
		trackChannels: ['PU1', 'WAV', 'NOI'],
		rowsPerBeat: 4,
		overlaps: { PU1: 'chord', PU2: 'top', WAV: 'lowest' }
	});

	it('schedules a chord, the note ends and the drums as they were fitted', async () => {
		const { player, of, advance } = createPlayer();
		expect(fit.phrases[0]?.rows[0]?.command).toBe('C47');
		expect(fit.phrases[0]?.rows[4]?.command).toBe('K00');
		await player.play(fit, 1);
		await advance(1);

		const [pulse, wave] = of('oscillator');
		expect(pulse?.type).toBe('square');
		// The chord moves a tone each tick, a sixth of a row, until its note ends after a beat. Then the single note plays.
		const chord = Array.from({ length: 24 }, (_, tick) => [[60, 64, 67][tick % 3], Math.round((tick * 125) / 6)]);
		expect(pitchesOf(pulse)).toEqual([...chord, [72, 1000]]);
		expect(fadesOf(pulse)).toEqual(expect.arrayContaining([500, 1500]));

		// Fitted an octave up, because the wave channel sounds an octave below the note name.
		expect(fit.phrases.find(({ channel }) => channel === 'WAV')?.rows[0]?.note).toBe('C-3');
		expect(pitchesOf(wave)).toEqual([[36, 0]]);
		expect(fadesOf(wave)).toContain(500);

		expect(hitsOf(of('source'))).toEqual([0, 500]);
	});

	it('starts at once from the middle of the song, and ends by itself', async () => {
		const { player, of, advance } = createPlayer();
		await player.play(fit, 2);
		expect(pitchesOf(of('oscillator')[0])[0]).toEqual([74, 0]);
		await advance(1.9);
		expect(player.playing).toEqual({ bar: 2 });
		await advance(1);
		expect(player.playing).toBeUndefined();
		expect(vi.getTimerCount()).toBe(0);
	});
});

describe('the whole song', () => {
	const fit = fitSong(songOf([Array.from({ length: 8 }, (_, bar) => note(60 + bar, bar * 4, 4))]));

	it('schedules every bar as it comes near', async () => {
		const { player, of, advance } = createPlayer();
		await player.play(fit);
		expect(pitchesOf(of('oscillator')[0])).toEqual([[60, 0]]);
		await advance(16);
		expect(pitchesOf(of('oscillator')[0])).toEqual(Array.from({ length: 8 }, (_, bar) => [60 + bar, bar * 2000]));
	});

	it('is silent at once on Stop, and schedules nothing more', async () => {
		const { player, of, advance, context } = createPlayer();
		await player.play(fit);
		await advance(1);
		player.stop();
		const bus = of('gain').find(({ calls }) =>
			calls.some(([method, value, time]) => method === 'setTarget' && value === 0 && time === context.currentTime)
		);
		expect(bus).toBeDefined();
		const scheduled = pitchesOf(of('oscillator')[0]);
		await advance(4);
		expect(bus?.calls).toContainEqual(['disconnect']);
		expect(pitchesOf(of('oscillator')[0])).toEqual(scheduled);
		expect(player.playing).toBeUndefined();
	});
});

describe('a browser that is slow to start audio', () => {
	const fit = fitSong(songOf([[note(60, 0)]]));

	it('says so when no sound starts', async () => {
		const { player, context, of } = createPlayer();
		context.resume = () => Promise.resolve();
		const started = player.play(fit);
		expect(player.playing).toEqual({ bar: undefined });
		await vi.advanceTimersByTimeAsync(2000);
		await started;
		expect(player.playing).toBeUndefined();
		expect(player.hasFailed).toBe(true);
		expect(of('oscillator')).toHaveLength(0);
	});

	it('plays nothing when Stop comes first', async () => {
		const { player, context, of } = createPlayer();
		context.resume = () => Promise.resolve();
		const started = player.play(fit);
		player.stop();
		context.state = 'running';
		await vi.advanceTimersByTimeAsync(2000);
		await started;
		expect(player.hasFailed).toBe(false);
		expect(of('oscillator')).toHaveLength(0);
	});
});
