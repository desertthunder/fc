import type { Timer } from '@fc/audio';
import { describe, expect, it } from 'vitest';
import { DB, DB_PATH } from './fixtures';
import { NoSoundError } from './player';
import type { ProgressionEvent } from './progression';
import { testPlayer } from './testing/player-contract';
import { createWebAudioPlayer, type WebAudioPlayerOptions } from './web-audio-player';

/** A Web Audio player on a clock the test moves by hand, one millisecond per wake. */
const harness = (engine: Partial<WebAudioPlayerOptions['engine']> = {}) => {
	let clock = 0;
	let tick: (() => void) | undefined;
	const timer: Timer = {
		set: (wake) => {
			tick = wake;
			return 1;
		},
		clear: () => (tick = undefined)
	};
	const scheduled: { step: number; time: number; event: ProgressionEvent; live: boolean }[] = [];
	const previewed: number[] = [];
	const player = createWebAudioPlayer({
		engine: {
			unlock: () => true,
			ready: true,
			now: () => clock,
			context: null,
			tone: (note) => previewed.push(note),
			bus: () => {
				throw new Error('No bus in tests');
			},
			...engine
		},
		timer,
		wait: 0,
		sound: (event, step) => {
			const entry = { step: step.index, time: step.time, event, live: true };
			scheduled.push(entry);
			return () => (entry.live = false);
		}
	});
	let reported = 0;
	player.onStep(() => reported++);
	const advance = (steps: number) => {
		const target = reported + steps;
		while (reported < target && tick) {
			clock += 0.001;
			tick();
		}
	};
	const sounded = () =>
		scheduled.filter(({ live, time }) => live && time <= clock).map(({ step, event }) => ({ step, event }));
	return { player, advance, sounded, previewed, ahead: 1 };
};

testPlayer('the Web Audio player', () => harness());

describe('the Web Audio player', () => {
	it('rejects play with a NoSoundError when the browser gives no sound', async () => {
		const { player } = harness({ ready: false });
		await expect(
			player.play({ path: DB_PATH, origin: DB, bpm: 120, backing: { drums: true, arp: true, pad: true } })
		).rejects.toThrow(NoSoundError);
		expect(player.playing).toBe(false);
	});

	it('moves to a new tempo without restarting the count', async () => {
		const { player, advance, sounded } = harness();
		const steps: number[] = [];
		player.onStep((step) => steps.push(step));
		const progression = { path: DB_PATH, origin: DB, bpm: 120, backing: { drums: false, arp: false, pad: false } };
		await player.play(progression);
		advance(16);
		player.update({ ...progression, bpm: 60 });
		advance(16);
		expect(steps).toEqual(Array.from({ length: 32 }, (_, i) => i));
		expect(sounded().map(({ step }) => step)).toEqual([0, 16]);
	});
});
