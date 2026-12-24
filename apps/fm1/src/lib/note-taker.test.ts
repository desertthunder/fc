import type { NoteEvent } from '@fc/input';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NoteTaker } from './note-taker';
import { SoundClock } from './sound-clock';

const RATE = 48_000;
/** Where the take starts in the sound, in seconds. */
const TAKE_AT = 2;

beforeEach(() => void vi.useFakeTimers({ now: 1_800_000_000_000 }));
afterEach(() => void vi.useRealTimers());

/** A take whose sound started `TAKE_AT` seconds before it. The times of `press` and `letGo` are seconds into the take. */
const setup = () => {
	const clock = new SoundClock(RATE);
	clock.hear(TAKE_AT * RATE, Date.now());
	const taker = new NoteTaker(clock);
	const start = performance.now();
	const send = (type: NoteEvent['type'], midi: number, at: number, rest: Partial<NoteEvent> = {}) =>
		taker.hear({ type, midi, time: start + at * 1000, source: 'midi', velocity: 90, channel: 0, ...rest });
	return {
		taker,
		press: (midi: number, at: number, rest?: Partial<NoteEvent>) => send('on', midi, at, rest),
		letGo: (midi: number, at: number, rest?: Partial<NoteEvent>) => send('off', midi, at, rest),
		follow: () => taker.follow(TAKE_AT * RATE),
		/** The pitch, start and end of each note. */
		finish: (seconds: number) =>
			taker
				.finish(seconds)
				.map(({ pitch, start, length }) => [pitch, Number(start.toFixed(4)), Number((start + length).toFixed(4))])
	};
};

it('keeps each note with its channel, velocity and time in the take', () => {
	const { taker, press, letGo, follow } = setup();
	press(60, 0.5, { channel: 2, velocity: 37 });
	letGo(60, 1.25, { channel: 2 });
	follow();
	const [note] = taker.finish(4);
	expect(note).toMatchObject({ pitch: 60, channel: 2, velocity: 37 });
	expect(note.start).toBeCloseTo(0.5, 4);
	expect(note.length).toBeCloseTo(0.75, 4);
});

it('ends a note that is held at the end of the take there', () => {
	const { press, follow, finish } = setup();
	press(60, 1);
	follow();
	expect(finish(3)).toEqual([[60, 1, 3]]);
});

it('leaves out what is played outside the take', () => {
	const { press, letGo, follow, finish } = setup();
	press(58, -0.02);
	letGo(58, -0.01);
	press(60, -0.01);
	letGo(60, 0.5);
	letGo(62, 0.6);
	press(64, 3.001);
	follow();
	expect(finish(3)).toEqual([[60, 0, 0.5]]);
});

it('takes a note that comes through two ports once', () => {
	const { press, letGo, follow, finish } = setup();
	for (const at of [0, 1]) {
		press(60, at);
		press(64, at);
		press(60, at + 0.001);
		press(64, at + 0.001);
		letGo(60, at + 0.5);
		letGo(60, at + 0.501);
		letGo(64, at + 0.5);
	}
	follow();
	expect(finish(3)).toEqual([
		[60, 0, 0.5],
		[64, 0, 0.5],
		[60, 1, 1.5],
		[64, 1, 1.5]
	]);
});

it('keeps one pitch on two channels apart', () => {
	const { press, letGo, follow, finish } = setup();
	press(36, 0);
	press(36, 0, { channel: 9 });
	letGo(36, 1);
	letGo(36, 2, { channel: 9 });
	follow();
	expect(finish(3)).toEqual([
		[36, 0, 1],
		[36, 0, 2]
	]);
});

it('ends a note when its key goes down again, and keeps one that ends as it starts', () => {
	const { press, letGo, follow, finish } = setup();
	press(60, 0);
	press(60, 1);
	letGo(60, 1.5);
	press(36, 2);
	letGo(36, 2);
	follow();
	expect(finish(3)).toEqual([
		[60, 0, 1],
		[60, 1, 1.5],
		[36, 2, 2]
	]);
});
