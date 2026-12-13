import type { Step } from '@fc/audio';
import { describe, expect, it } from 'vitest';
import { dropStep } from '../build';
import { gridFrom } from '../grid';
import type { Patch } from './patch';
import { DEFAULT_SOUND, type Song, type StepEvent } from '../song';
import { testPlayer } from '../testing/player-contract';
import { createWebAudioPlayer, NoSoundError, type PlayerOutput } from './player';

type Heard = { step: number; time: number; event: StepEvent };

/** The player with a clock, a timer and a patch that only move or sound when the test says so. */
const harness = (output: Partial<PlayerOutput> = {}) => {
	const clock = { time: 0 };
	let tick: (() => void) | undefined;
	const heard: Heard[] = [];
	const extras: { kind: string; time: number }[] = [];
	const reported: number[] = [];
	const extra = (kind: string, time: number) => {
		const entry = { kind, time };
		extras.push(entry);
		return () => extras.splice(extras.indexOf(entry), 1);
	};
	const patch: Patch = {
		play(event, step: Step) {
			const entry = { step: step.index, time: step.time, event };
			heard.push(entry);
			return () => heard.splice(heard.indexOf(entry), 1);
		},
		set: () => {},
		rise: (time) => extra('rise', time),
		roll: (time) => extra('roll', time),
		drop: (time) => extra('drop', time),
		release: () => {},
		disconnect: () => {}
	};
	const player = createWebAudioPlayer({
		output: {
			ready: true,
			context: {} as BaseAudioContext,
			unlock: () => true,
			now: () => clock.time,
			bus: () => ({ node: {} as AudioNode }),
			...output
		},
		timer: {
			set: (callback) => {
				tick = callback;
				return 1;
			},
			clear: () => {
				tick = undefined;
			}
		},
		createPatch: () => patch
	});
	player.onStep((step) => reported.push(step));
	/** Move the clock in 5 ms ticks until `steps` more steps are reported, or the clock has run far past them. */
	const advance = (steps: number) => {
		const target = reported.length + steps;
		const limit = clock.time + steps * 0.2 + 1;
		while (reported.length < target && clock.time < limit) {
			clock.time += 0.005;
			tick?.();
		}
	};
	const sounded = () => heard.filter(({ time }) => time <= clock.time).map(({ step, event }) => ({ step, event }));
	return { player, advance, sounded, extras, reported, clock };
};

testPlayer('The Web Audio player', () => ({ ...harness(), ahead: 1 }));

const song: Song = { grid: gridFrom({ tonic: 9, scale: 'minor:pentatonic' }, 16, [[0, 4]]), sound: DEFAULT_SOUND };

describe('createWebAudioPlayer', () => {
	it('fails with NoSoundError when the browser has no Web Audio', async () => {
		const { player } = harness({ unlock: () => false });
		await expect(player.play(song)).rejects.toBeInstanceOf(NoSoundError);
		expect(player.playing).toBe(false);
	});

	it('arms a Build on the next bar line not yet scheduled, rises, rolls and drops', async () => {
		const { player, advance, extras, sounded } = harness();
		await player.play(song);
		advance(3);
		const start = player.build?.(true);
		expect(start).toBe(16);
		advance(dropStep(16) + 2 - 3);
		const kinds = (kind: string) => extras.filter((entry) => entry.kind === kind).length;
		expect(kinds('rise')).toBe(1);
		expect(kinds('roll')).toBe(4 + 8 + 16 + 20);
		expect(kinds('drop')).toBe(1);
		const kicks = sounded()
			.filter(({ event }) => event.voice === 'kick')
			.map(({ step }) => step);
		expect(kicks.filter((step) => step >= 16 && step < 80)).toEqual([]);
		expect(kicks).toContain(80);
		expect(player.build?.(true)).toBe(96);
	});

	it('calls a Build off', async () => {
		const { player, advance, extras } = harness();
		await player.play(song);
		advance(1);
		player.build?.(true);
		expect(player.build?.(false)).toBeNull();
		advance(40);
		expect(extras).toEqual([]);
	});
});
