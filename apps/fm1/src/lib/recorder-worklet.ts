/** Runs in the audio thread: measures the sound that comes in, and passes it on while a take is recorded. */
import type { SoundMessage } from './take-worker';
import { CHANNELS, toInt16 } from './wav';

/** Sent to the page for each stretch of sound. */
export type LevelMessage = {
	/** The loudest sample, from 0 to 1. */
	readonly peak: number;
	readonly frames: number;
	/** Where the stretch ends, in frames since the audio thread started. */
	readonly endFrame: number;
	/** When it ended, on the `Date.now()` clock, which is the only one here that the page shares. */
	readonly endedAt: number;
	/** Whether the stretch went into a take. */
	readonly isRecorded: boolean;
};

/** Starts a take, whose sound goes to the port, or ends it. */
export type RecorderMessage = { readonly sound: MessagePort } | 'stop';

/** TypeScript has no types for the audio thread. */
declare class AudioWorkletProcessor {
	readonly port: MessagePort;
}
/** The first frame of the sound that `process` gets, in frames since the audio thread started. */
declare const currentFrame: number;
declare function registerProcessor(name: string, processor: typeof AudioWorkletProcessor): void;

/** Frames sent at once, about a twentieth of a second. */
const STRETCH = 2048;

class RecorderProcessor extends AudioWorkletProcessor {
	#samples = new Int16Array(STRETCH * CHANNELS);
	#frames = 0;
	#endFrame = 0;
	#peak = 0;
	#sound: MessagePort | undefined;

	constructor() {
		super();
		this.port.onmessage = ({ data }: MessageEvent<RecorderMessage>) => {
			this.#send();
			this.#sound?.postMessage(null satisfies SoundMessage);
			this.#sound = data === 'stop' ? undefined : data.sound;
		};
	}

	process([input]: Float32Array[][]): boolean {
		const left = input.at(0);
		if (!left) return true;
		const right = input.at(1) ?? left;
		for (let frame = 0; frame < left.length; frame++) {
			this.#samples[this.#frames * CHANNELS] = toInt16(left[frame]);
			this.#samples[this.#frames * CHANNELS + 1] = toInt16(right[frame]);
			this.#peak = Math.max(this.#peak, Math.abs(left[frame]), Math.abs(right[frame]));
			this.#endFrame = currentFrame + frame + 1;
			if (++this.#frames === STRETCH) this.#send();
		}
		return true;
	}

	#send(): void {
		const frames = this.#frames;
		if (frames === 0) return;
		this.port.postMessage({
			peak: this.#peak,
			frames,
			endFrame: this.#endFrame,
			endedAt: Date.now(),
			isRecorded: !!this.#sound
		} satisfies LevelMessage);
		// A copy, since the worker reads it while the next stretch comes in.
		const samples: SoundMessage = this.#samples.slice(0, frames * CHANNELS);
		this.#sound?.postMessage(samples, [samples.buffer]);
		this.#frames = 0;
		this.#peak = 0;
	}
}

registerProcessor('recorder', RecorderProcessor);
