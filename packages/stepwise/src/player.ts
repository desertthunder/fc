import type { Song } from './song';

/**
 * What the Stepwise screen plays through. The public site gives it a Web Audio player and Backstage
 * one that runs the exported code on its engine.
 *
 * A player sounds exactly {@link eventsAt} for each step, counting from 0 at `play`, and calls the
 * step listeners as each step sounds. `testPlayer` in `@fc/stepwise/testing` checks this. While a
 * Build rises it sounds `buildEventsAt` instead.
 */
export type Player = {
	readonly playing: boolean;
	/** Start the loop from step 0, or restart it when already playing. */
	play(song: Song): Promise<void>;
	/** Swap what is playing. The step count goes on, and the next step not yet scheduled uses it. */
	update(song: Song): void;
	stop(): void;
	/** Sound one row once, as when a cell is lit while stopped. Starts nothing. */
	preview(song: Song, row: number): void;
	/** Listen for each step as it sounds. Returns a function that stops listening. */
	onStep(listener: (step: number) => void): () => void;
	/**
	 * Arm a Build from the next bar line that has not been scheduled, or call it off. Returns the step
	 * the Build starts on, or null when none is armed. It rises for four bars and drops on the fifth,
	 * then is spent. A player that cannot build leaves this out, and the screen hides Build.
	 */
	build?(armed: boolean): number | null;
};
