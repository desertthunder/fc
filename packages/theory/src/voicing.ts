import type { Chord } from './chords';

export type VoicingMode = 'root' | 'led';

/** MIDI note of the C that root position chords are built from. */
const BASE = 48;
/** Lowest and highest MIDI notes a voice-led chord may use. */
const LOW = 45;
const HIGH = 79;

/**
 * MIDI notes for a chord on keys, lowest first.
 *
 * `root` gives root position. `led` picks the inversion and octave that move the least from the previous chord, and
 * falls back to root position when there is no previous chord or it has a different number of notes.
 *
 * @param previous Notes of the chord before this one, lowest first.
 */
export const voiceChord = (
	chord: Pick<Chord, 'root' | 'intervals'>,
	previous: readonly number[] | null = null,
	mode: VoicingMode = 'led'
): number[] => {
	const rootPosition = chord.intervals.map((interval) => BASE + chord.root + interval);
	const size = rootPosition.length;
	if (mode === 'root' || !previous || previous.length !== size) return rootPosition;

	let best = rootPosition;
	let bestCost = Infinity;
	for (let inversion = 0; inversion < size; inversion++) {
		for (let octave = -1; octave <= 1; octave++) {
			const voicing = rootPosition
				.map((note, i) => note + (i < inversion ? 12 : 0) + 12 * octave)
				.sort((a, b) => a - b);
			if (voicing[0] < LOW || voicing[size - 1] > HIGH) continue;
			const cost = voicing.reduce((sum, note, i) => sum + Math.abs(note - previous[i]), 0);
			if (cost < bestCost) {
				bestCost = cost;
				best = voicing;
			}
		}
	}
	return best;
};

/**
 * MIDI notes for a run of chords, each voice-led from the one before.
 *
 * The first chord is in root position. Each chord after it takes the inversion and octave that move the least.
 */
export const voiceProgression = (chords: readonly Pick<Chord, 'root' | 'intervals'>[]): number[][] => {
	const voiced: number[][] = [];
	for (const chord of chords) voiced.push(voiceChord(chord, voiced.at(-1) ?? null));
	return voiced;
};
