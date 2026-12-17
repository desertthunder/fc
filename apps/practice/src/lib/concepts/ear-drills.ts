import type { EarDrillSettings } from '@fc/drills';
import type { LessonDrill } from './content';

/** Ear drill settings without the `type`, kept apart for each kind. */
type EarKind = EarDrillSettings extends infer Settings
	? Settings extends EarDrillSettings
		? Omit<Settings, 'type'>
		: never
	: never;

/** An ear drill. It has no tempo and no instrument of its own: it shows under "By ear" on every part. */
const ear = (id: string, title: string, note: string, settings: EarKind): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm: 0,
	settings: { type: 'ear', ...settings } as EarDrillSettings
});

/** The seven intervals from a major second to a major sixth, with the tritone: as many answers as a drill can hold. */
export const SEVEN_INTERVALS = [2, 3, 4, 5, 6, 7, 9];

export const INTERVAL_EAR_DRILLS: LessonDrill[] = [
	ear('intervals/ear-seconds-and-thirds', 'Seconds and thirds', 'Two notes, the second above the first.', {
		kind: 'interval',
		direction: 'up',
		answers: [1, 2, 3, 4]
	}),
	ear(
		'intervals/ear-fourths-fifths-and-the-tritone',
		'Fourths, fifths and the tritone',
		'The tritone sits between the other two and sounds unsettled.',
		{ kind: 'interval', direction: 'up', answers: [5, 6, 7] }
	),
	ear(
		'intervals/ear-sixths-and-sevenths',
		'Sixths and sevenths',
		'Wide leaps. A major seventh is a half step short of the octave.',
		{ kind: 'interval', direction: 'up', answers: [8, 9, 10, 11] }
	),
	ear('intervals/ear-all-up', 'All going up', 'Major second to major sixth, with the tritone.', {
		kind: 'interval',
		direction: 'up',
		answers: SEVEN_INTERVALS
	}),
	ear('intervals/ear-all-down', 'All going down', 'The same seven intervals, the second note below the first.', {
		kind: 'interval',
		direction: 'down',
		answers: SEVEN_INTERVALS
	}),
	ear('intervals/ear-all-together', 'All together', 'Both notes at once. Listen for how smooth or rough they sound.', {
		kind: 'interval',
		direction: 'together',
		answers: SEVEN_INTERVALS
	})
];

export const TRIAD_EAR_DRILLS: LessonDrill[] = [
	ear('triads/ear-major-or-minor', 'Major or minor', 'Bright or dark: listen to the middle note.', {
		kind: 'chord',
		answers: ['', 'm']
	}),
	ear('triads/ear-all-four', 'All four triads', 'Major, minor, diminished and augmented.', {
		kind: 'chord',
		answers: ['', 'm', 'dim', 'aug']
	})
];

export const SEVENTH_CHORD_EAR_DRILLS: LessonDrill[] = [
	ear(
		'seventh-chords/ear-four-sevenths',
		'maj7, 7, m7 and m7♭5',
		'Listen to the top note first: a major seventh rubs against the root.',
		{ kind: 'chord', answers: ['maj7', '7', 'm7', 'm7b5'] }
	)
];

export const MINOR_EAR_DRILLS: LessonDrill[] = [
	ear('minor-scales/ear-major-or-minor', 'Major or minor scale', 'Listen to the third note.', {
		kind: 'scale',
		answers: ['major', 'minor']
	})
];

export const MODE_EAR_DRILLS: LessonDrill[] = [
	ear(
		'modes/ear-seven-modes',
		'The seven modes',
		'Each starts on the same note. Listen for the one note that differs.',
		{ kind: 'scale', answers: ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'minor', 'locrian'] }
	)
];

export const SCALE_DEGREE_EAR_DRILLS: LessonDrill[] = [
	ear('scale-degrees/ear-one-three-five', 'Degrees 1, 3 and 5', 'The notes of the home chord, after the key is set.', {
		kind: 'degree',
		answers: [1, 3, 5]
	}),
	ear('scale-degrees/ear-all-seven', 'All seven degrees', 'Sing the note down or up to the nearest home note.', {
		kind: 'degree',
		answers: [1, 2, 3, 4, 5, 6, 7]
	})
];

export const CHORD_IN_KEY_EAR_DRILLS: LessonDrill[] = [
	ear('chords-in-a-key/ear-one-four-five', 'I, IV and V', 'The home chord, then one of the three major chords.', {
		kind: 'chordInKey',
		answers: [1, 4, 5]
	}),
	ear('chords-in-a-key/ear-six-chords', 'I, ii, iii, IV, V and vi', 'Major or minor first, then which one.', {
		kind: 'chordInKey',
		answers: [1, 2, 3, 4, 5, 6]
	})
];

export const CADENCE_EAR_DRILLS: LessonDrill[] = [
	ear('cadences/ear-four-cadences', 'The four cadences', 'Does it end at home, on V, or somewhere unexpected?', {
		kind: 'cadence',
		answers: ['authentic', 'plagal', 'half', 'deceptive']
	})
];
