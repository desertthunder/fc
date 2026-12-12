/**
 * The test every {@link Player} must pass. Import it from `@fc/stepwise/testing` in a test file:
 *
 * ```ts
 * testPlayer('Web Audio player', () => ({ player, advance, sounded }));
 * ```
 */
import { describe, expect, it } from 'vitest';
import { createGrid, gridFrom } from '../grid';
import type { Player } from '../player';
import { presetGrid } from '../presets';
import { DEFAULT_SOUND, eventsAt, type Song, type StepEvent } from '../song';

/** A player under test, with a way to move its clock and see what it sounded. */
export type PlayerHarness = {
	readonly player: Player;
	/** Run the player's clock until `steps` more steps have sounded, calling their listeners. */
	readonly advance: (steps: number) => void | Promise<void>;
	/** Every event sounded since the harness was made, with the step it sounded on. */
	readonly sounded: () => readonly { readonly step: number; readonly event: StepEvent }[];
	/**
	 * How many steps past the last one sounded the player may already have scheduled. An update
	 * reaches the steps after those. Defaults to 0.
	 */
	readonly ahead?: number;
};

const song: Song = { grid: presetGrid('balanced', { tonic: 9, scale: 'minor:pentatonic' }), sound: DEFAULT_SOUND };

/** What a player must sound from step `from` up to `to`, playing `current`. */
const expected = (current: Song, from: number, to: number) => {
	const out: { step: number; event: StepEvent }[] = [];
	for (let step = from; step < to; step++) {
		for (const event of eventsAt(current, step)) out.push({ step, event });
	}
	return out;
};

const sortEvents = (events: readonly { step: number; event: StepEvent }[]) =>
	[...events].sort((a, b) => a.step - b.step || JSON.stringify(a.event).localeCompare(JSON.stringify(b.event)));

export function testPlayer(name: string, create: () => PlayerHarness | Promise<PlayerHarness>): void {
	describe(`${name} as a Stepwise player`, () => {
		it('is stopped until play, playing after it and stopped after stop', async () => {
			const { player } = await create();
			expect(player.playing).toBe(false);
			await player.play(song);
			expect(player.playing).toBe(true);
			player.stop();
			expect(player.playing).toBe(false);
		});

		it('sounds the events of each step and reports each step in order', async () => {
			const { player, advance, sounded } = await create();
			const steps: number[] = [];
			player.onStep((step) => steps.push(step));
			await player.play(song);
			await advance(40);
			expect(steps).toEqual(Array.from({ length: 40 }, (_, i) => i));
			expect(sortEvents(sounded())).toEqual(sortEvents(expected(song, 0, 40)));
		});

		it('takes an update from the next step without restarting the count', async () => {
			const { player, advance, sounded, ahead = 0 } = await create();
			const steps: number[] = [];
			player.onStep((step) => steps.push(step));
			await player.play(song);
			await advance(5);
			const next: Song = {
				grid: gridFrom(song.grid.key, 6, [[0, 11]]),
				sound: { ...song.sound, layers: { ...song.sound.layers, kick: false, shimmer: true } }
			};
			player.update(next);
			await advance(12);
			expect(steps.slice(-12)).toEqual(Array.from({ length: 12 }, (_, i) => i + 5));
			const from = 5 + ahead;
			const after = sounded().filter(({ step }) => step >= from);
			expect(sortEvents(after)).toEqual(sortEvents(expected(next, from, 17)));
		});

		it('sounds nothing and reports no step once stopped', async () => {
			const { player, advance, sounded } = await create();
			const steps: number[] = [];
			player.onStep((step) => steps.push(step));
			await player.play(song);
			await advance(3);
			player.stop();
			const count = sounded().length;
			await advance(8);
			expect(steps).toEqual([0, 1, 2]);
			expect(sounded()).toHaveLength(count);
		});

		it('starts again from step 0', async () => {
			const { player, advance } = await create();
			const steps: number[] = [];
			player.onStep((step) => steps.push(step));
			await player.play(song);
			await advance(3);
			player.stop();
			await player.play(song);
			await advance(2);
			expect(steps).toEqual([0, 1, 2, 0, 1]);
		});

		it('stops calling a listener that unsubscribed', async () => {
			const { player, advance } = await create();
			const steps: number[] = [];
			const unsubscribe = player.onStep((step) => steps.push(step));
			await player.play(song);
			await advance(2);
			unsubscribe();
			await advance(2);
			expect(steps).toEqual([0, 1]);
		});

		it('previews a row without starting', async () => {
			const { player } = await create();
			const steps: number[] = [];
			player.onStep((step) => steps.push(step));
			player.preview({ ...song, grid: createGrid(song.grid.key) }, 4);
			expect(player.playing).toBe(false);
			expect(steps).toEqual([]);
		});
	});
}
