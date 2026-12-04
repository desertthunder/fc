/** A recorded note the engine can play: which note it is and where the file lives. */
export type SampleSource = {
	/** MIDI note of the recording. */
	midi: number;
	url: string;
};

/** A named one-shot recording, such as a drum hit. */
export type SoundSource = {
	name: string;
	url: string;
	/** Seconds of silence at the start of the file to skip, so the sound begins on its attack. */
	offset?: number;
	/** Level to play it at, where 1 is the recording as it is. */
	gain?: number;
};

/**
 * Choose the recording to play for a note: the nearest one, sped up or slowed down to reach the pitch.
 *
 * A recording is only moved a little, because a piano note shifted far sounds wrong. `reach` is the furthest it
 * may move, in semitones. Returns `null` when nothing is near enough, and the caller falls back to a synth.
 *
 * @example pickSample(61, [60, 63]) // { midi: 60, rate: 1.0594... }
 */
export const pickSample = (
	midi: number,
	available: Iterable<number>,
	reach = 2
): { midi: number; rate: number } | null => {
	let best: number | null = null;
	for (const sample of available) {
		// On a tie the lower recording wins: pitching up keeps the attack crisp, pitching down smears it.
		if (best === null || Math.abs(sample - midi) < Math.abs(best - midi)) best = sample;
	}
	if (best === null || Math.abs(best - midi) > reach) return null;
	return { midi: best, rate: 2 ** ((midi - best) / 12) };
};
