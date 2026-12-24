import type { Song } from './song';

export type Bar = {
	/** The song's first bar is 1. */
	readonly number: number;
	/** The beat the bar starts on. */
	readonly beat: number;
	/** How many beats the bar lasts. */
	readonly length: number;
};

/** How far a beat may be from a bar line and still count as on it. Beats are fractions of ticks, so they round. */
const ROUNDING = 1e-6;

/**
 * The bar a beat falls in. A time signature inside a bar waits for the next bar line. Beats before the song count
 * back in bars of the first time signature, so the bar before the song is 0.
 */
export const barAt = ({ meters }: Pick<Song, 'meters'>, beat: number): Bar => {
	let from: Bar = { number: 1, beat: 0, length: 4 };
	for (const meter of meters) {
		const bars = Math.max(0, Math.ceil((meter.beat - from.beat - ROUNDING) / from.length));
		const line = from.beat + bars * from.length;
		if (line > Math.max(0, beat) + ROUNDING) break;
		from = { number: from.number + bars, beat: line, length: (meter.numerator * 4) / meter.denominator };
	}
	const bars = Math.floor((beat - from.beat + ROUNDING) / from.length);
	return { ...from, number: from.number + bars, beat: from.beat + bars * from.length };
};

/** The time of a beat, in seconds from beat 0. Beats before the song are negative, at the first tempo. */
export const secondsAt = ({ tempos }: Pick<Song, 'tempos'>, beat: number): number => {
	let from = { beat: 0, seconds: 0, bpm: 120 };
	for (const tempo of tempos) {
		if (tempo.beat > Math.max(0, beat)) break;
		from = { beat: tempo.beat, seconds: from.seconds + ((tempo.beat - from.beat) * 60) / from.bpm, bpm: tempo.bpm };
	}
	return from.seconds + ((beat - from.beat) * 60) / from.bpm;
};
