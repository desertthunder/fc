import { describe, expect, it } from 'vitest';
import { barsToDrop, buildEventsAt, buildStart, dropStep, rollsAt } from './build';
import { gridFrom } from './grid';
import { DEFAULT_SOUND, eventsAt, type Song } from './song';

const song: Song = { grid: gridFrom({ tonic: 9, scale: 'minor:pentatonic' }, 16, [[0, 4]]), sound: DEFAULT_SOUND };
const voices = (events: { voice: string }[]) => events.map((event) => event.voice).sort();

describe('buildStart', () => {
	it('waits for the next bar line, or starts now on one', () => {
		expect(buildStart(0)).toBe(0);
		expect(buildStart(1)).toBe(16);
		expect(buildStart(16)).toBe(16);
		expect(buildStart(17)).toBe(32);
	});
});

describe('barsToDrop', () => {
	it('counts four bars down to the drop, and the wait before the Build starts', () => {
		expect(barsToDrop(16, 5)).toBe(5);
		expect(barsToDrop(16, 16)).toBe(4);
		expect(barsToDrop(16, 47)).toBe(3);
		expect(barsToDrop(16, 79)).toBe(1);
		expect(barsToDrop(16, dropStep(16))).toBe(0);
	});
});

describe('buildEventsAt', () => {
	it('holds back the kick, bass, clap and open hat while the Build rises', () => {
		expect(voices(buildEventsAt(song, 16, 16))).toEqual(['hat', 'lead', 'pad', 'pad', 'pad']);
		expect(voices(buildEventsAt(song, 20, 16))).toEqual(['hat']);
	});

	it('plays every voice again on the drop', () => {
		expect(buildEventsAt(song, 80, 16)).toEqual(eventsAt(song, 80));
		expect(buildEventsAt(song, 15, 16)).toEqual(eventsAt(song, 15));
	});
});

describe('rollsAt', () => {
	it('rolls faster bar by bar and doubles in the last beat', () => {
		const count = (from: number, to: number) => {
			let n = 0;
			for (let i = from; i < to; i++) n += rollsAt(0, i).length;
			return n;
		};
		expect(count(0, 16)).toBe(4);
		expect(count(16, 32)).toBe(8);
		expect(count(32, 48)).toBe(16);
		expect(count(48, 64)).toBe(20);
		expect(rollsAt(0, 64)).toEqual([]);
		expect(rollsAt(0, 32)).toEqual([{ at: 0, progress: 0.5 }]);
	});
});
