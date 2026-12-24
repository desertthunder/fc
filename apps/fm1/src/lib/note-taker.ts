import type { NoteEvent } from '@fc/input';
import type { PlayedNote } from '@fc/midi-file';
import type { SoundClock } from './sound-clock';

/** The same note twice within this time, in seconds, is one press that came through two ports. */
const COPY_WITHIN = 0.01;
/** For a device that does not say how hard a key was hit. */
const USUAL_VELOCITY = 100;

type HeardNote = Omit<PlayedNote, 'length'> & {
	/** When the key went down, on the `performance.now()` clock in milliseconds. */
	readonly time: number;
	/** `undefined` while the key is held. */
	length: number | undefined;
};

/** Keeps the notes that are played during a take, with their times on the clock of its sound. */
export class NoteTaker {
	readonly #clock: SoundClock;
	/** Notes that came since the last stretch of sound. The clock is right for them once the next one is in. */
	#waiting: NoteEvent[] = [];
	/** By when they start, with times in seconds since the audio thread started. */
	readonly #notes: HeardNote[] = [];
	/** The latest note of each channel and pitch. */
	readonly #latest = new Map<number, HeardNote>();
	/** Where the take starts, in seconds since the audio thread started. */
	#start: number | undefined;

	constructor(clock: SoundClock) {
		this.#clock = clock;
	}

	hear(note: NoteEvent): void {
		this.#waiting.push(note);
	}

	/** Goes on to the next stretch of the take, which starts at `frame`. */
	follow(frame: number): void {
		this.#start ??= this.#clock.secondsOf(frame);
		this.#place();
	}

	/** The notes in the first `seconds` of the take. A key that is still held is let go there. */
	finish(seconds: number): PlayedNote[] {
		this.#place();
		const from = this.#start ?? 0;
		return this.#notes.flatMap(({ pitch, channel, velocity, start, length = Infinity }) => {
			const first = Math.max(0, start - from);
			const last = Math.min(seconds, start - from + length);
			// A drum can end on the moment it starts.
			return first < seconds && last >= first ? [{ pitch, channel, velocity, start: first, length: last - first }] : [];
		});
	}

	#place(): void {
		for (const { type, midi: pitch, channel = 0, velocity = USUAL_VELOCITY, time } of this.#waiting) {
			const latest = this.#latest.get(channel * 128 + pitch);
			const since = latest ? (time - latest.time) / 1000 : Infinity;
			if (type === 'on' && since < COPY_WITHIN) continue;
			// A key that goes down again was let go, even if nothing said so.
			if (latest && since >= 0) latest.length ??= since;
			if (type === 'off') continue;
			const note = { pitch, channel, velocity, time, start: this.#clock.secondsAt(time), length: undefined };
			this.#latest.set(channel * 128 + pitch, note);
			this.#notes.push(note);
		}
		this.#waiting = [];
	}
}
