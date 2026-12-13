import type { Progression } from './progression';

/**
 * What the Tonnetz screen plays through. The public site gives it a Web Audio player and Backstage one that runs the
 * exported code on its engine.
 *
 * A player sounds exactly {@link eventsAt} for each step, counting from 0 at `play`, and calls the step listeners as
 * each step sounds. `testPlayer` in `@fc/tonnetz/testing` checks this.
 */
export type Player = {
	readonly playing: boolean;
	/** Start the loop from step 0, or restart it when already playing. Rejects with a `NoSoundError` when no sound can come. */
	play(progression: Progression): Promise<void>;
	/** Swap what is playing. The step count goes on, and the next step not yet scheduled uses it. */
	update(progression: Progression): void;
	stop(): void;
	/** Sound one chord once, as when a triangle is tapped and not added. Starts nothing. */
	preview(notes: readonly number[]): void;
	/** Listen for each step as it sounds. Returns a function that stops listening. */
	onStep(listener: (step: number) => void): () => void;
};

/** Thrown by `play` when the browser gives no sound, as on a tab that is muted or a phone whose audio is blocked. */
export class NoSoundError extends Error {
	constructor() {
		super('No sound is coming out');
		this.name = 'NoSoundError';
	}
}
