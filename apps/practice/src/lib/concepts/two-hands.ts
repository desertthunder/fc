import type { ChordLeftHand, ScaleLeftHand } from '@fc/drills';
import type { KeyboardFigure, LessonDrill } from './content';

/** The fastest a two-hand drill starts. Two hands are learned slower than one. */
export const TWO_HAND_BPM = 72;

/** Whether a drill gives the left hand a part. Counts of a concept's drills leave these out: they come on top. */
export const isTwoHand = (drill: Pick<LessonDrill, 'settings'>): boolean =>
	'left' in drill.settings && drill.settings.left !== undefined;

/** The words a two-hand drill's title uses to say what the left hand does. */
export const LEFT_HAND_WORDS = ['hands together', 'over roots', 'over a pedal', 'left hand alone'] as const;

type TwoHandDrill = Pick<LessonDrill, 'id' | 'title' | 'note'> & {
	left: ScaleLeftHand | ChordLeftHand;
	bpm?: number;
	staff?: LessonDrill['staff'];
	/** For a scale drill: 1 moves it up an octave, so the right hand starts from middle C's octave. */
	octave?: 0 | 1;
};

/**
 * A one-hand keys drill given a left hand, under a new id, title and note. It starts no faster than `TWO_HAND_BPM`.
 *
 * @example bothHands(cMajor, { id: 'major-scale/c-hands-together', title: 'C major, hands together', note: '…', left: 'together' })
 */
export const bothHands = (drill: LessonDrill, { left, bpm = drill.bpm, octave, ...rest }: TwoHandDrill): LessonDrill =>
	({
		...drill,
		...rest,
		bpm: Math.min(bpm, TWO_HAND_BPM),
		settings: { ...drill.settings, left, ...(octave === undefined ? {} : { octave }) }
	}) as LessonDrill;

/**
 * Keys from `from` to `to` with each hand's notes marked L or R, as the player marks them.
 *
 * @param notes Each note as its MIDI number, its name and the hand that plays it.
 */
export const handsFigure = (
	from: number,
	to: number,
	notes: readonly (readonly [number, string, 'L' | 'R'])[],
	caption: string,
	description: string
): KeyboardFigure => ({
	kind: 'keyboard',
	from,
	to,
	notes: notes.map(([midi, name, hand]) => ({ midi, name, hand })),
	caption,
	description
});
