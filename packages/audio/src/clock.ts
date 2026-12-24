/** Slowest and fastest tempo the apps offer, in beats per minute. */
export const TEMPO_MIN = 40;
export const TEMPO_MAX = 168;

/** Keep a tempo inside the range the apps offer, rounded to a whole number. */
export const clampTempo = (bpm: number): number => Math.min(TEMPO_MAX, Math.max(TEMPO_MIN, Math.round(bpm)));

/** Length of one beat in seconds. */
export const secondsPerBeat = (bpm: number): number => 60 / bpm;

/**
 * Frequency of a MIDI note in hertz, with A4 (69) at 440.
 *
 * @example midiToFrequency(57) // 220
 */
export const midiToFrequency = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/**
 * The MIDI note of a frequency in hertz, with a fraction for a pitch between two notes. The reverse of
 * `midiToFrequency`.
 *
 * @example frequencyToMidi(220) // 57
 */
export const frequencyToMidi = (frequency: number): number => 69 + 12 * Math.log2(frequency / 440);

export type TransportPosition =
	| {
			phase: 'count-in';
			/** The number to show, counting up from 1. */
			count: number;
	  }
	| {
			phase: 'playing';
			/** Beats since the start, with fractions. */
			beat: number;
			/** Bar number, from 0. */
			bar: number;
			/** Beat inside the bar, from 0. */
			beatInBar: number;
			/** Sixteenth-note step inside the bar, from 0. */
			step: number;
	  }
	| { phase: 'done' };

export type TransportOptions = {
	/** Length of the piece in beats. */
	totalBeats: number;
	/** Beats counted before the piece starts. Defaults to one bar. */
	countIn?: number;
	/** Defaults to 4. */
	beatsPerBar?: number;
};

/** A step lights up this fraction of a sixteenth early, so the display does not trail the sound. */
const STEP_LEAD = 0.05;

/**
 * Where a transport is, given the beat it has reached. Beat 0 is the first beat of the piece and
 * the count-in runs through the negative beats before it.
 *
 * @example transportPosition(-4, { totalBeats: 16 }) // { phase: 'count-in', count: 1 }
 */
export const transportPosition = (beat: number, options: TransportOptions): TransportPosition => {
	const { totalBeats, countIn = 4, beatsPerBar = 4 } = options;
	if (beat < 0) {
		const count = Math.floor(beat) + countIn + 1;
		return { phase: 'count-in', count: Math.min(countIn, Math.max(1, count)) };
	}
	if (beat >= totalBeats) return { phase: 'done' };
	const stepsPerBar = beatsPerBar * 4;
	return {
		phase: 'playing',
		beat,
		bar: Math.floor(beat / beatsPerBar),
		beatInBar: Math.floor(beat) % beatsPerBar,
		step: Math.floor(beat * 4 + STEP_LEAD) % stepsPerBar
	};
};
