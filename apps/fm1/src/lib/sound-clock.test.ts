import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SoundClock } from './sound-clock';

const RATE = 48_000;
const STRETCH = 2048;

beforeEach(() => void vi.useFakeTimers({ now: 1_800_000_000_000 }));
afterEach(() => void vi.useRealTimers());

/** Sends stretches of sound to the clock, each late by what `delayOf` says, in milliseconds. Returns the last frame. */
const run = (clock: SoundClock, stretches: number, delayOf: (index: number) => number, rate = RATE, from = 0) => {
	for (let index = 1; index <= stretches; index++) {
		const frame = from + index * STRETCH;
		clock.hear(frame, Date.now() + ((index * STRETCH) / rate) * 1000 + delayOf(index));
	}
	vi.setSystemTime(Date.now() + ((stretches * STRETCH) / rate) * 1000);
	return from + stretches * STRETCH;
};

it('goes by the stretch that came with the least delay', () => {
	const clock = new SoundClock(RATE);
	const frame = run(clock, 40, (index) => (index % 7) * 5);
	expect(clock.secondsAt(performance.now())).toBeCloseTo(frame / RATE, 2);
	expect(clock.secondsAt(performance.now() - 100)).toBeCloseTo(frame / RATE - 0.1, 2);
});

it('stays right when the audio device runs a little fast', () => {
	const clock = new SoundClock(RATE);
	// Ten minutes, in which the device gets 60 ms ahead.
	const frame = run(clock, (600 * RATE) / STRETCH, () => 0, RATE * 1.0001);
	expect(Math.abs(clock.secondsAt(performance.now()) - frame / RATE)).toBeLessThan(0.001);
});

it('leaves out the time the sound was paused', () => {
	const clock = new SoundClock(RATE);
	const before = run(clock, 40, () => 0);
	vi.setSystemTime(Date.now() + 5000);
	const frame = run(clock, 1, () => 0, RATE, before);
	expect(clock.secondsAt(performance.now())).toBeCloseTo(frame / RATE, 2);
});
