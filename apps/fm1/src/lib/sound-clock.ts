/** How many stretches of sound the clock looks back over, about two seconds. */
const MEMORY = 48;
/** The sound cannot be this late, in seconds, so it was paused in between. */
const PAUSE = 0.25;

/**
 * Tells where in the sound a moment on the page's clock is. The audio thread handles sound in bursts, and at times late,
 * so the clock goes by the stretch that came with the least delay. It looks back only a little, since the clock of the
 * audio device slowly drifts from the computer's.
 */
export class SoundClock {
	readonly #sampleRate: number;
	/** When the sound would have started, in seconds since 1970, going by each of the last stretches. */
	#starts: readonly number[] = [];

	constructor(sampleRate: number) {
		this.#sampleRate = sampleRate;
	}

	/** Takes in that the sound was at `frame` at a time on the `Date.now()` clock. */
	hear(frame: number, time: number): void {
		const start = time / 1000 - frame / this.#sampleRate;
		const isPaused = start - Math.min(...this.#starts) > PAUSE;
		this.#starts = isPaused ? [start] : [...this.#starts, start].slice(-MEMORY);
	}

	/** The seconds of sound before a time on the `performance.now()` clock. */
	secondsAt(time: number): number {
		const sinceEpoch = (Date.now() - performance.now() + time) / 1000;
		return sinceEpoch - Math.min(...this.#starts);
	}

	/** The seconds of sound before a frame. */
	secondsOf(frame: number): number {
		return frame / this.#sampleRate;
	}
}
