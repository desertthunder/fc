export type Scale = {
	/** Display name. */
	name: string;
	/** Semitone offsets from the root. */
	intervals: readonly number[];
	/** The seven-note scale this one is cut from; chords and note names come from it. */
	parent?: ScaleName;
	/** Degree labels that differ from the default, keyed by semitone offset. */
	labels?: Readonly<Record<number, string>>;
};

export type ScaleName =
	| 'major'
	| 'minor'
	| 'dorian'
	| 'phrygian'
	| 'lydian'
	| 'mixolydian'
	| 'locrian'
	| 'harmonicMinor'
	| 'melodicMinor'
	| 'majorPentatonic'
	| 'minorPentatonic'
	| 'blues';

/** Every scale the apps know about. */
export const SCALES: Readonly<Record<ScaleName, Scale>> = {
	major: { name: 'Major (Ionian)', intervals: [0, 2, 4, 5, 7, 9, 11] },
	minor: { name: 'Natural minor (Aeolian)', intervals: [0, 2, 3, 5, 7, 8, 10] },
	dorian: { name: 'Dorian', intervals: [0, 2, 3, 5, 7, 9, 10] },
	phrygian: { name: 'Phrygian', intervals: [0, 1, 3, 5, 7, 8, 10] },
	lydian: { name: 'Lydian', intervals: [0, 2, 4, 6, 7, 9, 11], labels: { 6: '♯4' } },
	mixolydian: { name: 'Mixolydian', intervals: [0, 2, 4, 5, 7, 9, 10] },
	locrian: { name: 'Locrian', intervals: [0, 1, 3, 5, 6, 8, 10] },
	harmonicMinor: { name: 'Harmonic minor', intervals: [0, 2, 3, 5, 7, 8, 11] },
	melodicMinor: { name: 'Melodic minor', intervals: [0, 2, 3, 5, 7, 9, 11] },
	majorPentatonic: { name: 'Major pentatonic', intervals: [0, 2, 4, 7, 9], parent: 'major' },
	minorPentatonic: { name: 'Minor pentatonic', intervals: [0, 3, 5, 7, 10], parent: 'minor' },
	blues: { name: 'Blues', intervals: [0, 3, 5, 6, 7, 10], parent: 'minor' }
};

const DEGREE_LABELS = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'] as const;

/**
 * Semitone offset of a scale step, counting from 0 and continuing into higher and lower octaves.
 *
 * @example stepToSemitones('major', 7) // 12
 */
export const stepToSemitones = (scale: ScaleName, step: number): number => {
	const { intervals } = SCALES[scale];
	const size = intervals.length;
	const index = ((step % size) + size) % size;
	return intervals[index] + 12 * Math.floor(step / size);
};

/** Intervals of the seven-note scale that chords and note names are built from. */
export const parentIntervals = (scale: ScaleName): readonly number[] => SCALES[SCALES[scale].parent ?? scale].intervals;

/**
 * Label for a note of a scale by its distance from the root, such as `♭3` or `5`.
 *
 * @example degreeLabel('lydian', 6) // '♯4'
 */
export const degreeLabel = (scale: ScaleName, semitones: number): string => {
	const offset = ((semitones % 12) + 12) % 12;
	return SCALES[scale].labels?.[offset] ?? DEGREE_LABELS[offset];
};
