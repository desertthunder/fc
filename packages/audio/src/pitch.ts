/** The pitch of one sounding note. */
export type Pitch = {
	/** In hertz. */
	frequency: number;
	/** How closely the sound repeats at that frequency, from 0 to 1. A clean string is above 0.9. */
	clarity: number;
};

export type PitchOptions = {
	/** The lowest frequency to look for, in hertz. Defaults to 62, below a guitar's low D and above the hum of the mains. */
	lowest?: number;
	/** The highest frequency to look for, in hertz. Defaults to 500, above a guitar's open high E. */
	highest?: number;
	/** The quietest sound to listen to, as a root mean square level where 1 is full scale. Defaults to 0.001. */
	quietest?: number;
};

/** Below this clarity the sound is noise, several notes at once or the scrape of the pick. */
const CLEAR = 0.85;
/**
 * A note also repeats at two, three and more times its period, almost as closely. The first peak this close to the
 * highest one is the note, and the later ones are those repeats.
 */
const FIRST_PEAK = 0.93;

/**
 * Find the pitch of a single note, by how well the sound matches itself moved along in time (the McLeod pitch method).
 *
 * It looks at the whole wave rather than its strongest frequency, so a low string whose first overtone is louder than
 * its fundamental still reads as the low note. Returns `null` for silence, noise and chords.
 *
 * @param samples Must hold at least two periods of the lowest frequency. Four or more read within about a cent.
 * @example detectPitch(samples, 48_000) // { frequency: 110.02, clarity: 0.99 }
 */
export const detectPitch = (
	samples: Float32Array,
	sampleRate: number,
	{ lowest = 62, highest = 500, quietest = 0.001 }: PitchOptions = {}
): Pitch | null => {
	const size = samples.length;
	const shortest = Math.max(2, Math.floor(sampleRate / highest));
	const longest = Math.min(Math.ceil(sampleRate / lowest), Math.floor(size / 2));
	if (longest <= shortest) return null;

	// Some audio interfaces add a constant offset, which would match itself at every distance.
	let mean = 0;
	for (const sample of samples) mean += sample;
	mean /= size;
	const wave = samples.map((sample) => sample - mean);
	let energy = 0;
	for (const sample of wave) energy += sample * sample;
	if (Math.sqrt(energy / size) < quietest) return null;

	/** The match at each distance, from -1 to 1. One more on each side, so a peak at either end can be told. */
	const match = new Float32Array(longest + 2);
	let overlap = 2 * energy;
	for (let lag = 1; lag <= longest + 1; lag++) {
		overlap -= wave[lag - 1] ** 2 + wave[size - lag] ** 2;
		if (lag < shortest - 1) continue;
		let sum = 0;
		for (let n = 0; n + lag < size; n++) sum += wave[n] * wave[n + lag];
		match[lag] = overlap > 0 ? (2 * sum) / overlap : 0;
	}

	const peaks: number[] = [];
	for (let lag = shortest; lag <= longest; lag++)
		if (match[lag] > match[lag - 1] && match[lag] >= match[lag + 1]) peaks.push(lag);
	const top = peaks.reduce((best, lag) => Math.max(best, match[lag]), 0);
	if (top < CLEAR) return null;
	const lag = peaks.find((peak) => match[peak] >= top * FIRST_PEAK)!;

	// The true peak falls between two samples: the top of a parabola through the three around it.
	const [before, at, after] = [match[lag - 1], match[lag], match[lag + 1]];
	const shift = (before - after) / (2 * (before - 2 * at + after));
	return { frequency: sampleRate / (lag + shift), clarity: Math.min(1, at) };
};
