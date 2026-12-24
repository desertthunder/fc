import { CHANNELS } from './wav';

/** How many bars a take's waveform has. */
const BARS = 64;
/** The loudest sample is kept for each stretch of this many frames, a tenth of a second or a little less. */
const STRETCH = 4096;

/** Measures how loud a take is from start to end, as its samples come in. */
export class PeakTracker {
	readonly #peaks: number[] = [];
	#frames = 0;

	add(samples: Int16Array): void {
		for (let at = 0; at < samples.length; at += CHANNELS) {
			const stretch = Math.floor(this.#frames++ / STRETCH);
			const loudest = Math.max(Math.abs(samples[at]), Math.abs(samples[at + 1]));
			if (loudest >= (this.#peaks[stretch] ?? 0)) this.#peaks[stretch] = loudest;
		}
	}

	/** The loudest sample in each bar of the waveform, from 0 to 1. */
	bars(): number[] {
		const { length } = this.#peaks;
		if (length === 0) return [];
		return Array.from({ length: BARS }, (_, bar) => {
			const from = Math.floor((bar * length) / BARS);
			const to = Math.max(from + 1, Math.floor(((bar + 1) * length) / BARS));
			const loudest = Math.max(...this.#peaks.slice(from, to));
			return Math.round((loudest / 0x8000) * 1000) / 1000;
		});
	}
}
