import { createAudioEngine, frequencyToMidi } from '@fc/audio';
import { createFakeContext, type FakeNode } from '@fc/audio/fake-context';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STOCK_NOTE_MAP } from './note-map';
import { type BarLoop, buildPassage } from './passage';
import { type Playback, SongPlayer } from './song-player.svelte';
import { DRUMS, note, passageOf } from './testing/songs';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

/** Four bars of four seconds: the player's C, D, E and F on the first beats, and a low C under each. */
const TRACKS = [
	[note(60, 0, 2), note(62, 4, 2), note(64, 8, 2), note(65, 12, 4)],
	[note(48, 0, 2), note(48, 4, 2), note(48, 8, 2), note(48, 12, 2)]
];
const LATENCY = 0.01;

function createPlayer(changes: Partial<Playback> = {}) {
	const fake = createFakeContext();
	const engine = createAudioEngine({ createContext: () => fake.context as unknown as AudioContext });
	const playback: Playback = {
		passage: passageOf(TRACKS),
		mode: 'listen',
		plays: 'everything',
		speed: 1,
		hasClick: false,
		hasCountIn: false,
		...changes
	};
	const player = new SongPlayer(engine, playback);
	/** Moves the audio clock and the timers on together. */
	const advance = async (seconds: number) => {
		for (let step = 0; step < Math.round(seconds * 10); step++) {
			fake.context.currentTime += 0.1;
			await vi.advanceTimersByTimeAsync(100);
		}
		player.follow();
	};
	/** The notes scheduled so far that nothing silenced, each with its start on the audio clock. */
	const sounding = (type = 'triangle') =>
		fake
			.of('oscillator')
			.filter((oscillator) => oscillator.type === type && !isSilenced(oscillator))
			.map(({ frequency, calls }) => [
				type === 'triangle' ? Math.round(frequencyToMidi(frequency.value)) : Math.round(frequency.value),
				Number(calls.find(([method]) => method === 'start')?.[1].toFixed(2))
			]);
	/** How long each note that nothing silenced sounds, in seconds. */
	const lengths = () =>
		fake
			.of('oscillator')
			.filter((oscillator) => oscillator.type === 'triangle' && !isSilenced(oscillator))
			.map(({ calls }) => {
				const [start = 0, stop = 0] = ['start', 'stop'].map((name) => calls.find(([method]) => method === name)?.[1]);
				return stop - start;
			});
	return { player, playback, advance, sounding, lengths, of: fake.of, context: fake.context };
}

/** Whether the bus of a note was faded out. */
const isSilenced = (oscillator: FakeNode): boolean =>
	oscillator.connections[0].connections[0].calls.some(([method, value]) => method === 'setTarget' && value === 0);

/** The same song with a loop. */
const withLoop = (playback: Playback, loop?: BarLoop): Playback => ({
	...playback,
	passage: buildPassage(playback.passage.timeline, 'track-0', STOCK_NOTE_MAP, loop)
});

describe('Play', () => {
	it('schedules the notes of both hands as they come near', async () => {
		const { player, sounding, advance } = createPlayer();
		await player.play();
		expect(sounding()).toEqual([
			[48, 0.05],
			[60, 0.05]
		]);
		await advance(3);
		expect(sounding().slice(2)).toEqual([
			[48, 4.05],
			[62, 4.05]
		]);
		expect(player.place.time).toBeCloseTo(3 - 0.05 - LATENCY);
	});

	it.each([
		['other', [48]],
		['nothing', []]
	] as const)('plays %s', async (plays, pitches) => {
		const { player, sounding } = createPlayer({ plays });
		await player.play();
		expect(sounding().map(([pitch]) => pitch)).toEqual(pitches);
	});

	it('counts in one bar before the first note, at the speed that is set', async () => {
		const { player, sounding, advance } = createPlayer({ hasCountIn: true, speed: 2 });
		await player.play();
		await advance(1);
		expect(sounding('square').map(([, time]) => time)).toEqual([0.05, 0.55, 1.05, 1.55]);
		expect(new Set(sounding('square').map(([pitch]) => pitch)).size).toBe(2);
		expect(sounding().map(([, time]) => time)).toEqual([2.05, 2.05]);
		expect(player.place.time).toBeLessThan(player.place.from);
	});

	it('clicks on every beat', async () => {
		const { player, sounding, advance } = createPlayer({ hasClick: true });
		await player.play();
		await advance(2);
		expect(sounding('square').map(([, time]) => time)).toEqual([0.05, 1.05, 2.05, 3.05]);
	});

	it('ends by itself, back at the start', async () => {
		const { player, advance } = createPlayer();
		await player.play();
		await advance(15.9);
		expect(player.isPlaying).toBe(true);
		await advance(1);
		expect(player.isPlaying).toBe(false);
		expect(player.place).toEqual({ time: 0, from: 0 });
		expect(vi.getTimerCount()).toBe(0);
	});

	it('goes round a loop without a gap', async () => {
		const { player, sounding, advance } = createPlayer({ passage: passageOf(TRACKS, { loop: { from: 2, to: 2 } }) });
		await player.play();
		await advance(8);
		expect(sounding().filter(([pitch]) => pitch === 62)).toEqual([
			[62, 0.05],
			[62, 4.05],
			[62, 8.05]
		]);
		expect(player.isPlaying).toBe(true);
	});

	it('goes round a loop with nothing in it', async () => {
		const passage = passageOf([[note(60, 0), note(60, 8)]], { loop: { from: 2, to: 2 } });
		const { player, advance } = createPlayer({ passage });
		await player.play();
		await advance(5);
		expect(player.isPlaying).toBe(true);
	});
});

it('holds a note for its length at the speed that is set', async () => {
	const { player, lengths } = createPlayer({ speed: 0.5 });
	await player.play();
	expect(lengths()[0]).toBeCloseTo(4, 0);
});

it('plays a drum as a drum, and not as a note', async () => {
	const drums = [note(36, 0, 1, DRUMS)];
	const { player, sounding, of } = createPlayer({ passage: passageOf([[note(60, 0)], drums]) });
	await player.play();
	expect(sounding().map(([pitch]) => pitch)).toEqual([60]);
	expect(of('oscillator')).toHaveLength(2);
});

describe('Stop', () => {
	it('silences everything and rests at the start of the bar', async () => {
		const { player, sounding, advance } = createPlayer();
		await player.play();
		await advance(6);
		player.stop();
		expect(sounding()).toEqual([]);
		expect(player.place).toEqual({ time: 4, from: 4 });
		await player.play();
		expect(sounding().map(([pitch]) => pitch)).toEqual([48, 62]);
	});

	it('rests at the bar of the loop after it went round', async () => {
		const { player, advance } = createPlayer({ passage: passageOf(TRACKS, { loop: { from: 2, to: 3 } }) });
		await player.play();
		await advance(9);
		player.stop();
		expect(player.place).toEqual({ time: 4, from: 4 });
	});

	it('goes back to the first bar and plays on', async () => {
		const { player, sounding, advance } = createPlayer();
		await player.play();
		await advance(6);
		await player.restart();
		expect(player.isPlaying).toBe(true);
		expect(player.place.from).toBe(0);
		expect(sounding().map(([pitch]) => pitch)).toEqual([48, 60]);
	});
});

it('plays nothing of the bar before in a count-in', async () => {
	const { player, sounding, advance } = createPlayer({ hasCountIn: true });
	await player.play();
	await advance(10);
	player.stop();
	expect(player.place.from).toBe(4);
	await player.play();
	await advance(3);
	expect(sounding().map(([pitch]) => pitch)).toEqual([48, 62]);
	expect(sounding('square')).toHaveLength(4);
});

it('is back at the start when Stop or a setting comes as the last note fades', async () => {
	for (const end of ['stop', 'update'] as const) {
		const { player, playback, advance } = createPlayer();
		await player.play();
		await advance(16.2);
		if (end === 'stop') player.stop();
		else player.update({ ...playback, hasClick: true });
		expect(player.isPlaying).toBe(false);
		expect(player.place).toEqual({ time: 0, from: 0 });
	}
});

describe('a change of settings while it plays', () => {
	it('lets the notes that sound go on for the rest of their length', async () => {
		const { player, playback, sounding, lengths, advance } = createPlayer();
		await player.play();
		await advance(1.05);
		player.update({ ...playback, hasClick: true });
		expect(sounding().map(([pitch]) => pitch)).toEqual([48, 60]);
		expect(lengths()[0]).toBeCloseTo(1, 0);
	});

	it('changes nothing now when it is the count-in', async () => {
		const { player, playback, sounding, advance } = createPlayer();
		await player.play();
		await advance(1);
		const before = sounding();
		player.update({ ...playback, hasCountIn: true });
		expect(sounding()).toEqual(before);
	});

	it('counts in once, however often the loop goes round', async () => {
		const { player, playback, sounding, advance } = createPlayer({ hasCountIn: true });
		player.update(withLoop({ ...playback }, { from: 1, to: 3 }));
		await player.play();
		await advance(4 + 9);
		player.stop();
		expect(player.place.from).toBe(8);
		await player.play();
		// The count-in, bar 3, and a second of bar 1.
		await advance(4 + 4 + 1);
		player.update({ ...withLoop(playback, { from: 1, to: 3 }), speed: 0.9 });
		await advance(6);
		expect(sounding('square')).toEqual([]);
		expect(player.place.from).toBe(0);
	});

	it('goes on with the count-in', async () => {
		const { player, playback, sounding, advance } = createPlayer({ hasCountIn: true });
		await player.play();
		await advance(1.5);
		player.update({ ...playback, plays: 'other' });
		expect(sounding('square').map(([, time]) => time)).toEqual([2.05, 3.05]);
	});

	it('keeps its place at another speed', async () => {
		const { player, playback, sounding, advance } = createPlayer();
		await player.play();
		await advance(3.05);
		const { time } = player.place;
		player.update({ ...playback, speed: 0.5 });
		player.follow();
		expect(player.place.time).toBeCloseTo(time, 1);
		await advance(2);
		// A second of the song was left before the next bar, which now takes two.
		expect(sounding()[0][1]).toBeCloseTo(5, 0);
	});

	it('goes to the loop when it is outside it', async () => {
		const { player, playback, sounding, advance } = createPlayer();
		await player.play();
		await advance(1);
		player.update(withLoop(playback, { from: 3, to: 3 }));
		expect(player.isPlaying).toBe(true);
		expect(player.place).toEqual({ time: 8, from: 8 });
		expect(sounding().map(([pitch]) => pitch)).toEqual([48, 64]);
	});

	it('plays on when its loop is turned off', async () => {
		const { player, playback, sounding, advance } = createPlayer();
		player.update(withLoop(playback, { from: 2, to: 2 }));
		await player.play();
		await advance(5);
		player.update(withLoop(playback));
		// One second into the second time round bar 2, so bar 3 comes three seconds later.
		expect(player.place.time).toBeCloseTo(5, 0);
		await advance(3);
		// The notes of bar 2 go on, and those of bar 3 follow.
		expect(sounding().map(([pitch]) => pitch)).toEqual([48, 62, 48, 64]);
	});

	it('stops for another song', async () => {
		const { player, playback, advance } = createPlayer();
		await player.play();
		await advance(5);
		player.update({ ...playback, passage: passageOf([[note(60, 0)]]) });
		expect(player.isPlaying).toBe(false);
		expect(player.place).toEqual({ time: 0, from: 0 });
	});
});

it('rests at the first bar of a new loop, and stays there when the loop is turned off', () => {
	const { player, playback } = createPlayer();
	player.update(withLoop(playback, { from: 3, to: 4 }));
	expect(player.place).toEqual({ time: 8, from: 8 });
	player.update(withLoop(playback));
	expect(player.place).toEqual({ time: 8, from: 8 });
});

it('says so when the browser starts no sound', async () => {
	const { player, context, sounding } = createPlayer();
	context.resume = () => Promise.resolve();
	const started = player.play();
	expect(player.isPlaying).toBe(true);
	// No note sounds yet, so none is at the keys.
	expect(player.place.time).toBeLessThan(player.place.from);
	await vi.advanceTimersByTimeAsync(2000);
	await started;
	expect(player.isPlaying).toBe(false);
	expect(player.hasFailed).toBe(true);
	expect(sounding()).toEqual([]);
});

it('plays nothing when Stop comes before the sound starts', async () => {
	const { player, context, sounding } = createPlayer();
	context.resume = () => Promise.resolve();
	const started = player.play();
	player.stop();
	context.state = 'running';
	await vi.advanceTimersByTimeAsync(2000);
	await started;
	expect(player.hasFailed).toBe(false);
	expect(sounding()).toEqual([]);
});

describe('Play along', () => {
	it('checks a note against what is heard, at the speed that is set', async () => {
		const { player, advance } = createPlayer({ mode: 'along', speed: 2 });
		await player.play();
		// The first note sounds at 0.05 on the audio clock and is heard 0.01 later.
		await advance(0.1);
		player.press(60, 0.04);
		expect(player.verdict).toBe('right');
		// The second one, two seconds later, is still 0.15 seconds away.
		await advance(1.8);
		player.press(62, -0.01);
		expect(player.verdict).toBe('early');
		expect(player.counts).toMatchObject({ right: 1, early: 1, wrong: 0 });
	});

	it('allows for the time the sound takes to reach the ear, up to the last note', async () => {
		const passage = passageOf([[note(60, 0, 2), note(62, 3.9, 0.1)]], { loop: undefined });
		const { player, advance, context } = createPlayer({ mode: 'along', passage });
		Object.assign(context, { outputLatency: 0.4 });
		await player.play();
		await advance(0.5);
		player.press(60, 0.05);
		await advance(3.9);
		player.press(62, 0.05);
		expect(player.counts).toMatchObject({ right: 2, missed: 0, wrong: 0 });
	});

	it('checks the notes of a new loop', async () => {
		const { player, playback, advance } = createPlayer({ mode: 'along' });
		await player.play();
		await advance(1);
		player.update(withLoop(playback, { from: 3, to: 3 }));
		await advance(0.1);
		player.press(64, 0.04);
		expect(player.counts).toMatchObject({ right: 1, wrong: 0 });
	});

	it('counts the notes nobody played as missed, up to the last one', async () => {
		const { player, advance } = createPlayer({ mode: 'along' });
		await player.play();
		await advance(17);
		expect(player.isPlaying).toBe(false);
		expect(player.counts.missed).toBe(4);
	});

	it('goes on with the same count when the speed changes, also after a loop came round', async () => {
		const loop = { from: 1, to: 2 };
		const { player, playback, advance, sounding } = createPlayer({
			mode: 'along',
			passage: passageOf(TRACKS, { loop })
		});
		await player.play();
		await advance(8.1);
		player.press(60, 0.05);
		expect(player.counts).toMatchObject({ right: 1, missed: 2 });
		player.update({ ...playback, speed: 2 });
		expect(player.counts.right).toBe(1);
		await advance(2);
		player.press(62, 0.02);
		expect(player.counts).toMatchObject({ right: 2, missed: 2, wrong: 0 });
		const starts = sounding().map(([, start]) => Number(start));
		expect(starts.every((start) => start < 8.1 + 2 + 1.6)).toBe(true);
	});

	it('starts a new count with another mode, and checks nothing in Listen', async () => {
		const { player, playback, advance } = createPlayer({ mode: 'along' });
		await player.play();
		await advance(0.1);
		player.press(61);
		expect(player.counts.wrong).toBe(1);
		player.update({ ...playback, mode: 'listen' });
		player.press(61);
		expect(player.counts.wrong).toBe(0);
	});
});

describe('Wait for me', () => {
	it('stands at a note until it is played, then goes on from there', async () => {
		const { player, advance, sounding } = createPlayer({ mode: 'wait' });
		await player.play();
		expect(sounding()).toEqual([]);
		await advance(3);
		expect(player.isWaiting).toBe(true);
		expect(player.place.time).toBeCloseTo(0);
		expect(sounding()).toEqual([]);

		player.press(61);
		expect(player.counts.wrong).toBe(1);
		await advance(1);
		expect(sounding()).toEqual([]);

		player.press(60);
		expect(sounding()).toEqual([
			[48, 4],
			[60, 4]
		]);
		await advance(1);
		expect(player.isWaiting).toBe(false);
		expect(player.place.time).toBeCloseTo(1 - LATENCY);
		await advance(6);
		expect(player.isWaiting).toBe(true);
		expect(player.place.time).toBeCloseTo(4);
		expect(sounding()).toHaveLength(2);
	});

	it('takes the note as soon as it has stopped, however late the sound is heard', async () => {
		const { player, advance, context } = createPlayer({ mode: 'wait' });
		Object.assign(context, { outputLatency: 0.35 });
		await player.play();
		await advance(0.1);
		player.press(60);
		expect(player.counts).toMatchObject({ right: 1, wrong: 0 });
	});

	it('does not stop when the note is played a little early', async () => {
		const { player, advance, sounding } = createPlayer({ mode: 'wait' });
		await player.play();
		player.press(60);
		await advance(3.9);
		player.press(62);
		await advance(0.2);
		expect(player.isWaiting).toBe(false);
		expect(sounding().at(-1)).toEqual([62, 4.05]);
	});

	it('waits at the first note again each time round a loop', async () => {
		const passage = passageOf(TRACKS, { loop: { from: 1, to: 1 } });
		const { player, advance } = createPlayer({ mode: 'wait', passage });
		await player.play();
		for (let lap = 0; lap < 3; lap++) {
			await advance(5);
			expect(player.isWaiting).toBe(true);
			expect(player.place.time).toBeCloseTo(4 * lap);
			player.press(60);
		}
		expect(player.counts.right).toBe(3);
	});

	it('stays at the note when a setting changes', async () => {
		const { player, playback, advance, sounding } = createPlayer({ mode: 'wait' });
		await player.play();
		await advance(1);
		player.update({ ...playback, speed: 0.5 });
		await advance(3);
		expect(player.isWaiting).toBe(true);
		expect(sounding()).toEqual([]);
		player.update({
			...playback,
			passage: buildPassage(playback.passage.timeline, 'track-0', STOCK_NOTE_MAP, { from: 1, to: 2 })
		});
		await advance(1);
		expect(player.isWaiting).toBe(true);
		expect(player.place.time).toBeCloseTo(0);
	});

	it('goes on by itself in Listen, and ends after the last note', async () => {
		const { player, playback, advance } = createPlayer({ mode: 'wait' });
		await player.play();
		await advance(1);
		player.update({ ...playback, mode: 'listen' });
		await advance(17);
		expect(player.isPlaying).toBe(false);

		await player.play();
		player.update(playback);
		for (const pitch of [60, 62, 64, 65]) {
			await advance(5);
			player.press(pitch);
		}
		expect(player.isPlaying).toBe(true);
		await advance(5);
		expect(player.isPlaying).toBe(false);
		expect(player.counts).toMatchObject({ right: 4, wrong: 0 });
	});
});
