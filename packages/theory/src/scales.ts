import { pitchClass } from './notes';

export type ScaleGroup = 'major' | 'pentatonic' | 'harmonicMinor' | 'melodicMinor' | 'symmetric';

/** The groups scales are listed under, in order. */
export const SCALE_GROUPS: Readonly<Record<ScaleGroup, string>> = {
	major: 'Major scale and its modes',
	pentatonic: 'Pentatonic and blues',
	harmonicMinor: 'Harmonic minor and its modes',
	melodicMinor: 'Melodic minor and its modes',
	symmetric: 'Symmetric and other'
};

export type Scale = {
	/** Display name. */
	name: string;
	/** Semitone offsets from the root. */
	intervals: readonly number[];
	group: ScaleGroup;
	/** Other names the scale goes by, such as Super Locrian for Altered. */
	aka?: readonly string[];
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
	| 'majorPentatonic'
	| 'minorPentatonic'
	| 'blues'
	| 'harmonicMinor'
	| 'locrianNatural6'
	| 'ionianSharp5'
	| 'dorianSharp4'
	| 'phrygianDominant'
	| 'lydianSharp2'
	| 'ultralocrian'
	| 'melodicMinor'
	| 'dorianFlat2'
	| 'lydianAugmented'
	| 'lydianDominant'
	| 'mixolydianFlat6'
	| 'locrianNatural2'
	| 'altered'
	| 'wholeTone'
	| 'halfWholeDiminished'
	| 'wholeHalfDiminished'
	| 'chromatic'
	| 'harmonicMajor'
	| 'doubleHarmonic'
	| 'hungarianMinor';

/** Every scale the apps know about, by group. */
export const SCALES: Readonly<Record<ScaleName, Scale>> = {
	major: { name: 'Major (Ionian)', intervals: [0, 2, 4, 5, 7, 9, 11], group: 'major', aka: ['Major', 'Ionian'] },
	minor: {
		name: 'Natural minor (Aeolian)',
		intervals: [0, 2, 3, 5, 7, 8, 10],
		group: 'major',
		aka: ['Minor', 'Aeolian']
	},
	dorian: { name: 'Dorian', intervals: [0, 2, 3, 5, 7, 9, 10], group: 'major' },
	phrygian: { name: 'Phrygian', intervals: [0, 1, 3, 5, 7, 8, 10], group: 'major' },
	lydian: { name: 'Lydian', intervals: [0, 2, 4, 6, 7, 9, 11], group: 'major' },
	mixolydian: { name: 'Mixolydian', intervals: [0, 2, 4, 5, 7, 9, 10], group: 'major' },
	locrian: { name: 'Locrian', intervals: [0, 1, 3, 5, 6, 8, 10], group: 'major' },

	majorPentatonic: { name: 'Major pentatonic', intervals: [0, 2, 4, 7, 9], group: 'pentatonic', parent: 'major' },
	minorPentatonic: { name: 'Minor pentatonic', intervals: [0, 3, 5, 7, 10], group: 'pentatonic', parent: 'minor' },
	blues: { name: 'Blues', intervals: [0, 3, 5, 6, 7, 10], group: 'pentatonic', aka: ['Minor blues'], parent: 'minor' },

	harmonicMinor: { name: 'Harmonic minor', intervals: [0, 2, 3, 5, 7, 8, 11], group: 'harmonicMinor' },
	locrianNatural6: { name: 'Locrian ♮6', intervals: [0, 1, 3, 5, 6, 9, 10], group: 'harmonicMinor' },
	ionianSharp5: {
		name: 'Ionian ♯5',
		intervals: [0, 2, 4, 5, 8, 9, 11],
		group: 'harmonicMinor',
		aka: ['Ionian augmented']
	},
	dorianSharp4: {
		name: 'Dorian ♯4',
		intervals: [0, 2, 3, 6, 7, 9, 10],
		group: 'harmonicMinor',
		aka: ['Ukrainian dorian', 'Romanian minor']
	},
	phrygianDominant: {
		name: 'Phrygian dominant',
		intervals: [0, 1, 4, 5, 7, 8, 10],
		group: 'harmonicMinor',
		aka: ['Spanish phrygian', 'Freygish']
	},
	lydianSharp2: { name: 'Lydian ♯2', intervals: [0, 3, 4, 6, 7, 9, 11], group: 'harmonicMinor' },
	ultralocrian: {
		name: 'Ultralocrian',
		intervals: [0, 1, 3, 4, 6, 8, 9],
		group: 'harmonicMinor',
		aka: ['Altered ♭♭7', 'Super Locrian ♭♭7']
	},

	melodicMinor: {
		name: 'Melodic minor',
		intervals: [0, 2, 3, 5, 7, 9, 11],
		group: 'melodicMinor',
		aka: ['Jazz minor']
	},
	dorianFlat2: {
		name: 'Dorian ♭2',
		intervals: [0, 1, 3, 5, 7, 9, 10],
		group: 'melodicMinor',
		aka: ['Phrygian ♮6', 'Phrygian ♯6']
	},
	lydianAugmented: {
		name: 'Lydian augmented',
		intervals: [0, 2, 4, 6, 8, 9, 11],
		group: 'melodicMinor',
		aka: ['Lydian ♯5']
	},
	lydianDominant: {
		name: 'Lydian dominant',
		intervals: [0, 2, 4, 6, 7, 9, 10],
		group: 'melodicMinor',
		aka: ['Lydian ♭7', 'Mixolydian ♯4', 'Overtone', 'Acoustic']
	},
	mixolydianFlat6: {
		name: 'Mixolydian ♭6',
		intervals: [0, 2, 4, 5, 7, 8, 10],
		group: 'melodicMinor',
		aka: ['Aeolian dominant', 'Melodic major']
	},
	locrianNatural2: {
		name: 'Locrian ♮2',
		intervals: [0, 2, 3, 5, 6, 8, 10],
		group: 'melodicMinor',
		aka: ['Half-diminished', 'Aeolian ♭5']
	},
	altered: {
		name: 'Altered',
		intervals: [0, 1, 3, 4, 6, 8, 10],
		group: 'melodicMinor',
		aka: ['Super Locrian', 'Diminished whole tone']
	},

	wholeTone: { name: 'Whole tone', intervals: [0, 2, 4, 6, 8, 10], group: 'symmetric', labels: { 6: '♯4', 8: '♯5' } },
	halfWholeDiminished: {
		name: 'Half-whole diminished',
		intervals: [0, 1, 3, 4, 6, 7, 9, 10],
		group: 'symmetric',
		aka: ['Dominant diminished', 'Half-whole'],
		labels: { 3: '♯2', 6: '♯4' }
	},
	wholeHalfDiminished: {
		name: 'Whole-half diminished',
		intervals: [0, 2, 3, 5, 6, 8, 9, 11],
		group: 'symmetric',
		aka: ['Diminished', 'Whole-half'],
		labels: { 8: '♯5' }
	},
	chromatic: { name: 'Chromatic', intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], group: 'symmetric' },
	harmonicMajor: { name: 'Harmonic major', intervals: [0, 2, 4, 5, 7, 8, 11], group: 'symmetric' },
	doubleHarmonic: {
		name: 'Double harmonic',
		intervals: [0, 1, 4, 5, 7, 8, 11],
		group: 'symmetric',
		aka: ['Double harmonic major', 'Byzantine', 'Arabic']
	},
	hungarianMinor: {
		name: 'Hungarian minor',
		intervals: [0, 2, 3, 6, 7, 8, 11],
		group: 'symmetric',
		aka: ['Gypsy minor', 'Double harmonic minor']
	}
};

const DEGREE_LABELS = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'] as const;

const MAJOR = [0, 2, 4, 5, 7, 9, 11] as const;

const ACCIDENTALS: Readonly<Record<number, string>> = { [-2]: '𝄫', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪' };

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

/**
 * Intervals of the scale that chords and note names are built from: the seven-note parent of a pentatonic or blues
 * scale, or the scale itself. Only a seven-note result has diatonic chords.
 */
export const parentIntervals = (scale: ScaleName): readonly number[] => SCALES[SCALES[scale].parent ?? scale].intervals;

/**
 * Label for a note of a scale by its distance from the root, such as `♭3` or `5`.
 *
 * A seven-note scale numbers its notes 1 to 7 in order, each with the sharps or flats that set it apart from the
 * major scale, so the Altered scale has a `♭4`. Other scales use their own labels or the usual name of the interval.
 *
 * @example degreeLabel('lydian', 6) // '♯4'
 */
export const degreeLabel = (scale: ScaleName, semitones: number): string => {
	const offset = pitchClass(semitones);
	const { intervals, labels } = SCALES[scale];
	const degree = intervals.indexOf(offset);
	if (intervals.length === 7 && degree !== -1) {
		const shift = offset - MAJOR[degree];
		return ACCIDENTALS[shift > 6 ? shift - 12 : shift < -6 ? shift + 12 : shift] + (degree + 1);
	}
	return labels?.[offset] ?? DEGREE_LABELS[offset];
};

/** Lowercase, with `♯`, `♭`, `♮`, hyphens and spaces written one way, for comparing typed scale names. */
const normalize = (text: string): string =>
	text
		.toLowerCase()
		.replaceAll('♯', '#')
		.replaceAll('♭', 'b')
		.replaceAll('𝄫', 'bb')
		.replaceAll('♮', ' natural ')
		.replaceAll(/\bnat(ural)?\s*/g, 'natural ')
		.replaceAll(/\bsharp\s*/g, '#')
		.replaceAll(/\bflat\s*/g, 'b')
		.replaceAll(/[-_]/g, ' ')
		.replaceAll(/(^|\s)([#b]+)\s+(\d)/g, '$1$2$3')
		.replaceAll(/\s+/g, ' ')
		.trim();

/** Every name a scale goes by: its display name, the name in its brackets and its other names. */
export const scaleNames = (scale: ScaleName): string[] => {
	const { name, aka = [] } = SCALES[scale];
	const bracket = /^(.*?)\s*\((.*)\)$/.exec(name);
	return [...new Set([name, ...(bracket ? [bracket[1], bracket[2]] : []), ...aka])];
};

const BY_NAME: ReadonlyMap<string, ScaleName> = new Map(
	(Object.keys(SCALES) as ScaleName[]).flatMap((scale) =>
		scaleNames(scale).map((name) => [normalize(name), scale] as const)
	)
);

/**
 * Find a scale by its name or another name, ignoring case, spacing and how sharps, flats and naturals are typed.
 *
 * @example findScale('lydian b7') // 'lydianDominant'
 */
export const findScale = (text: string): ScaleName | undefined => BY_NAME.get(normalize(text));

const LETTERS: Readonly<Record<string, number>> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

/**
 * Read a root and a scale from text, such as `D dorian`, `G lydian b7` or `F♯ super locrian`.
 *
 * @returns The root's pitch class and the scale, or nothing when the text is not a root followed by a scale name.
 * @example parseScale('G lydian b7') // { root: 7, scale: 'lydianDominant' }
 */
export const parseScale = (text: string): { root: number; scale: ScaleName } | undefined => {
	const match = /^([a-g])([#♯b♭]?)\s+(.+)$/i.exec(text.trim());
	if (!match) return undefined;
	const scale = findScale(match[3]);
	if (!scale) return undefined;
	const accidental = match[2] === '' ? 0 : match[2] === '#' || match[2] === '♯' ? 1 : -1;
	return { root: pitchClass(LETTERS[match[1].toLowerCase()] + accidental), scale };
};
