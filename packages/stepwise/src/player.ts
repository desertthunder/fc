import type { Song } from './song';

/**
 * What the Stepwise screen plays through. The public site gives it a Web Audio player and Backstage
 * one that runs the exported code on its engine.
 *
 * A player sounds exactly {@link eventsAt} for each step, counting from 0 at `play`, and calls the
 * step listeners as each step sounds. `testPlayer` in `@fc/stepwise/testing` checks this.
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
};
