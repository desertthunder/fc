import { NOTE_NAMES_SHARP, pitchClass, type Tuning } from '@fc/theory';
import { tabString } from './guitar';

/** A string this close to its note is in tune, in cents. A hundred cents are a half step. */
export const IN_TUNE = 5;
/** Readings the shown pitch is the middle of, so one odd reading does not move it. */
const SMOOTHED = 5;
/** Readings of the same note needed before it is shown, which skips the scrape of the pick. */
const SETTLED = 3;
/** Readings with no pitch that end a note. */
const GAP = 3;
/** A jump this far, in half steps, is another string or a new pluck rather than a peg being turned. */
const JUMP = 0.8;
/** Past this many cents the distance is said in half steps. */
const FAR = 100;

const median = (values: readonly number[]): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/**
 * Steadies the pitch heard from one reading to the next. Give it each reading in turn, as a MIDI note with a
 * fraction or `null` for no pitch, and it returns the pitch to show, or `null` while there is no settled note.
 */
export const createSteadyPitch = (): ((midi: number | null) => number | null) => {
	let recent: number[] = [];
	let missed = 0;
	return (midi) => {
		if (midi === null) {
			if (++missed >= GAP) recent = [];
			return null;
		}
		missed = 0;
		if (recent.length && Math.abs(midi - median(recent)) > JUMP) recent = [];
		recent = [...recent, midi].slice(-SMOOTHED);
		return recent.length < SETTLED ? null : median(recent);
	};
};

/** The string whose note is nearest to a pitch, as an index into the tuning. */
export const nearestString = (tuning: Tuning, midi: number): number =>
	tuning.strings.reduce(
		(best, note, index) => (Math.abs(note - midi) < Math.abs(tuning.strings[best] - midi) ? index : best),
		0
	);

/** How far a pitch is from a note, in cents: below 0 is flat. */
export const centsOff = (midi: number, note: number): number => (midi - note) * 100;

/** A note's name and octave, such as E and 2 for the low E string. */
export const notePitch = (midi: number): { name: string; octave: number } => {
	const note = Math.round(midi);
	return { name: NOTE_NAMES_SHARP[pitchClass(note)], octave: Math.floor(note / 12) - 1 };
};

export type TuneState = 'in-tune' | 'flat' | 'sharp';

export const tuneState = (cents: number): TuneState =>
	Math.abs(cents) <= IN_TUNE ? 'in-tune' : cents < 0 ? 'flat' : 'sharp';

/** How far off a string is, such as "In tune", "12 cents flat" or "2 half steps sharp". */
export const offText = (cents: number): string => {
	const state = tuneState(cents);
	if (state === 'in-tune') return 'In tune';
	const far = Math.abs(cents);
	const steps = Math.round(far / 100);
	// Rounded up from the edge, so a string that is not in tune never reads as 5 cents off.
	const distance =
		far < FAR ? `${Math.max(IN_TUNE + 1, Math.round(far))} cents` : `${steps} half ${steps === 1 ? 'step' : 'steps'}`;
	return `${distance} ${state}`;
};

/**
 * What to do about the string being tuned. When the pitch is nearer to another string's note it asks which string is
 * being played first, since tightening the wrong one can break it.
 */
export const pegText = (tuning: Tuning, string: number, midi: number): string => {
	const cents = centsOff(midi, tuning.strings[string]);
	const state = tuneState(cents);
	if (state === 'in-tune') return 'Leave this one as it is.';
	const nearest = nearestString(tuning, midi);
	if (nearest !== string)
		return `This is nearer to string ${tabString(tuning, nearest)}. Check that you are playing string ${tabString(tuning, string)}.`;
	const amount = Math.abs(cents) < FAR ? ' a little' : '';
	return state === 'flat' ? `Tighten the string${amount}.` : `Loosen the string${amount}.`;
};
