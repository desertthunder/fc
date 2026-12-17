import { type AudioEngine, GUITAR_LOWEST, STRUM_SPREAD } from '@fc/audio';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EXAMPLE_BPM, exampleRange, planEar, planExample, startExample } from './examples';
import type { ExampleFigure } from './concepts/content';

const melody: ExampleFigure = {
	kind: 'example',
	title: 'Three notes',
	detail: 'C, D, E',
	bpm: 60,
	steps: [
		{ beats: 1, notes: [60] },
		{ beats: 1, notes: [62] },
		{ beats: 2, notes: [64] }
	]
};
const chords: ExampleFigure = {
	kind: 'example',
	title: 'C then a rest',
	detail: 'One chord',
	bpm: 60,
	steps: [{ beats: 2, notes: [67, 60, 64] }, { beats: 2 }]
};
const rhythm: ExampleFigure = {
	kind: 'example',
	title: 'Two hits',
	detail: 'On one and three',
	steps: [
		{ beats: 2, hit: true },
		{ beats: 2, hit: true }
	]
};

describe('planExample', () => {
	it('plays notes on the piano for keys and pad pages, each just short of the next', () => {
		for (const instrument of ['keys', 'pad'] as const) {
			const { sounds, length } = planExample(melody, instrument);
			expect(sounds).toEqual([
				{ kind: 'note', time: 0, midi: 60, duration: 0.95, voice: 'piano', level: 0.22 },
				{ kind: 'note', time: 1, midi: 62, duration: 0.95, voice: 'piano', level: 0.22 },
				{ kind: 'note', time: 2, midi: 64, duration: 1.9, voice: 'piano', level: 0.22 }
			]);
			expect(length).toBeCloseTo(4.8, 10);
		}
	});

	it('strums a chord on guitar from its lowest note, and leaves a rest silent', () => {
		const { sounds, length } = planExample(chords, 'guitar');
		expect(sounds.map((sound) => sound.kind === 'note' && [sound.midi, sound.time, sound.voice])).toEqual([
			[60, 0, 'guitar'],
			[64, STRUM_SPREAD, 'guitar'],
			[67, 2 * STRUM_SPREAD, 'guitar']
		]);
		expect(length).toBeCloseTo(4.8, 10);
	});

	it('plays chords quieter per note than a lone note, on the piano', () => {
		const [note] = planExample(chords, 'keys').sounds;
		expect(note).toMatchObject({ voice: 'piano', level: 0.12 });
	});

	it('moves a note too low for a guitar up by octaves', () => {
		const low = { ...melody, steps: [{ beats: 1, notes: [GUITAR_LOWEST - 12] }] };
		expect(planExample(low, 'guitar').sounds[0]).toMatchObject({ midi: GUITAR_LOWEST });
		expect(planExample(low, 'keys').sounds[0]).toMatchObject({ midi: GUITAR_LOWEST - 12 });
	});

	it('plays a rhythm as drum hits at the default tempo on any page', () => {
		const beat = 60 / EXAMPLE_BPM;
		for (const instrument of ['keys', 'guitar'] as const)
			expect(planExample(rhythm, instrument).sounds).toEqual([
				{ kind: 'hit', time: 0 },
				{ kind: 'hit', time: 2 * beat }
			]);
	});
});

describe('planEar', () => {
	const fifth = [
		{ time: 0, duration: 0.9, midi: [55] },
		{ time: 1, duration: 1.6, midi: [62] }
	];
	const chord = [{ time: 0, duration: 1.6, midi: [64, 60, 67] }];

	it('plays the question on the piano for keys and pad, at the times it gives, and rings out after the last', () => {
		for (const instrument of ['keys', 'pad'] as const) {
			const { sounds, length } = planEar(fifth, instrument);
			expect(sounds).toEqual([
				{ kind: 'note', time: 0, midi: 55, duration: 0.9, voice: 'piano', level: 0.22 },
				{ kind: 'note', time: 1, midi: 62, duration: 1.6, voice: 'piano', level: 0.22 }
			]);
			expect(length).toBeCloseTo(3.4, 10);
		}
	});

	it('strums a chord on guitar from its lowest note', () => {
		const { sounds } = planEar(chord, 'guitar');
		expect(sounds.map((sound) => sound.kind === 'note' && [sound.midi, sound.time, sound.voice])).toEqual([
			[60, 0, 'guitar'],
			[64, STRUM_SPREAD, 'guitar'],
			[67, 2 * STRUM_SPREAD, 'guitar']
		]);
	});
});

describe('exampleRange', () => {
	it('spans the lowest to the highest note, or nothing for a rhythm', () => {
		expect(exampleRange(chords)).toEqual([60, 67]);
		expect(exampleRange(rhythm)).toBeNull();
	});
});

describe('startExample', () => {
	afterEach(() => vi.useRealTimers());

	const fakeEngine = (unlocks = true) => {
		const bus = { node: {} as GainNode, stop: vi.fn() };
		const tone = vi.fn<AudioEngine['tone']>();
		const engine: AudioEngine = {
			context: null,
			ready: true,
			unlock: () => unlocks,
			now: () => 10,
			latency: () => 0,
			bus: () => bus,
			loadSamples: () => Promise.resolve(),
			loadSounds: () => Promise.resolve(),
			sound: () => false,
			hasSample: () => false,
			tone,
			click: vi.fn(),
			hit: vi.fn(),
			dispose: vi.fn()
		};
		return { engine, bus, tone };
	};

	it('does nothing without Web Audio', () => {
		expect(startExample(fakeEngine(false).engine, planExample(melody, 'keys'))).toBeNull();
	});

	it('schedules every note on the audio clock and is done once the last has rung out', async () => {
		vi.useFakeTimers();
		const { engine, tone } = fakeEngine();
		const playback = startExample(engine, planExample(melody, 'keys'))!;
		expect(tone.mock.calls.map(([midi, options]) => [midi, options?.time])).toEqual([
			[60, 10.08],
			[62, 11.08],
			[64, 12.08]
		]);
		let done = false;
		void playback.done.then(() => (done = true));
		await vi.advanceTimersByTimeAsync(4800);
		expect(done).toBe(false);
		await vi.advanceTimersByTimeAsync(100);
		expect(done).toBe(true);
	});

	it('silences its sounds and is done at once when stopped', async () => {
		vi.useFakeTimers();
		const { engine, bus } = fakeEngine();
		const playback = startExample(engine, planExample(melody, 'keys'))!;
		playback.stop();
		expect(bus.stop).toHaveBeenCalledOnce();
		await expect(playback.done).resolves.toBeUndefined();
	});
});
