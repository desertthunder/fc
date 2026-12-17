import { type NoteNames, pitchClass } from './notes';
import { parentIntervals, SCALES, type ScaleName } from './scales';

export type ChordQuality =
	| ''
	| 'm'
	| 'dim'
	| 'aug'
	| 'sus2'
	| 'sus4'
	| '5'
	| 'maj7'
	| '7'
	| 'm7'
	| 'm7b5'
	| 'dim7'
	| 'mMaj7'
	| 'maj7#5'
	| '7#5'
	| '6'
	| 'add9'
	| '9'
	| 'maj9'
	| 'm9'
	| '11'
	| '13'
	| '7sus4';

export type Chord = {
	/** Scale degree of the root, 0 to 6. */
	degree: number;
	/** Semitones of each chord tone above the root, starting with 0. */
	intervals: number[];
	/** Quality key; an empty string is a major triad. */
	quality: ChordQuality;
	/** Pitch class of the root. */
	root: number;
	/** Pitch class of each chord tone, root first. */
	pitchClasses: number[];
};

/** Semitones of each chord tone above the root, leaving out the root, by quality. */
const INTERVALS: Readonly<Record<ChordQuality, readonly number[]>> = {
	'': [4, 7],
	m: [3, 7],
	dim: [3, 6],
	aug: [4, 8],
	sus2: [2, 7],
	sus4: [5, 7],
	'5': [7],
	maj7: [4, 7, 11],
	'7': [4, 7, 10],
	m7: [3, 7, 10],
	m7b5: [3, 6, 10],
	dim7: [3, 6, 9],
	mMaj7: [3, 7, 11],
	'maj7#5': [4, 8, 11],
	'7#5': [4, 8, 10],
	'6': [4, 7, 9],
	add9: [4, 7, 14],
	'9': [4, 7, 10, 14],
	maj9: [4, 7, 11, 14],
	m9: [3, 7, 10, 14],
	'11': [4, 7, 10, 14, 17],
	'13': [4, 7, 10, 14, 17, 21],
	'7sus4': [5, 7, 10]
};

/**
 * Every chord quality: triads, sus and power chords first, then sevenths, then sixth and add9 chords, then ninths,
 * elevenths, thirteenths and the seventh sus4.
 *
 * Written out because `Object.keys` would put `'5'`, `'6'` and `'7'` first, as it does any key that reads as a number.
 */
export const CHORD_QUALITIES: readonly ChordQuality[] = [
	'',
	'm',
	'dim',
	'aug',
	'sus2',
	'sus4',
	'5',
	'maj7',
	'7',
	'm7',
	'm7b5',
	'dim7',
	'mMaj7',
	'maj7#5',
	'7#5',
	'6',
	'add9',
	'9',
	'maj9',
	'm9',
	'11',
	'13',
	'7sus4'
];

/** Chord quality by the intervals above the root, joined with commas. */
const QUALITIES: Readonly<Record<string, ChordQuality>> = Object.fromEntries(
	CHORD_QUALITIES.map((quality) => [INTERVALS[quality].join(','), quality])
);

/**
 * Semitones of each chord tone above the root, for a quality.
 *
 * @example chordIntervals('m7') // [0, 3, 7, 10]
 */
export const chordIntervals = (quality: ChordQuality): number[] => [0, ...INTERVALS[quality]];

/**
 * The chord tones players leave out of an extended chord, in semitones above the root: the fifth of a ninth, the
 * third of an eleventh, which would clash with the eleventh, and the fifth and eleventh of a thirteenth.
 */
const LEFT_OUT: Readonly<Partial<Record<ChordQuality, readonly number[]>>> = { '9': [7], '11': [4], '13': [7, 17] };

/**
 * Semitones above the root of the notes a chord is usually played with: every chord tone, less the ones players
 * leave out of a ninth, an eleventh or a thirteenth.
 *
 * @example voicedIntervals('13') // [0, 4, 10, 14, 21]
 */
export const voicedIntervals = (quality: ChordQuality): number[] =>
	chordIntervals(quality).filter((interval) => !LEFT_OUT[quality]?.includes(interval));

/** What each quality is called after a note name, such as "minor seventh" in "A minor seventh". */
const NAMES: Readonly<Record<ChordQuality, string>> = {
	'': 'major',
	m: 'minor',
	dim: 'diminished',
	aug: 'augmented',
	sus2: 'sus2',
	sus4: 'sus4',
	'5': 'power chord',
	maj7: 'major seventh',
	'7': 'dominant seventh',
	m7: 'minor seventh',
	m7b5: 'half-diminished seventh',
	dim7: 'diminished seventh',
	mMaj7: 'minor major seventh',
	'maj7#5': 'augmented major seventh',
	'7#5': 'augmented seventh',
	'6': 'major sixth',
	add9: 'add nine',
	'9': 'dominant ninth',
	maj9: 'major ninth',
	m9: 'minor ninth',
	'11': 'eleventh',
	'13': 'thirteenth',
	'7sus4': 'seventh sus4'
};

/**
 * A quality's name in words.
 *
 * @example chordTypeName('m9') // 'minor ninth'
 */
export const chordTypeName = (quality: ChordQuality): string => NAMES[quality];

/** How each quality is written after a note name. */
const SYMBOL_SUFFIX: Readonly<Record<ChordQuality, string>> = {
	'': '',
	m: 'm',
	dim: '°',
	aug: '+',
	sus2: 'sus2',
	sus4: 'sus4',
	'5': '5',
	maj7: 'maj7',
	'7': '7',
	m7: 'm7',
	m7b5: 'ø7',
	dim7: '°7',
	mMaj7: 'm(maj7)',
	'maj7#5': 'maj7♯5',
	'7#5': '7♯5',
	'6': '6',
	add9: 'add9',
	'9': '9',
	maj9: 'maj9',
	m9: 'm9',
	'11': '11',
	'13': '13',
	'7sus4': '7sus4'
};

/** How each quality is written after a roman numeral, where case already shows major or minor. */
const ROMAN_SUFFIX: Readonly<Record<ChordQuality, string>> = {
	'': '',
	m: '',
	dim: '°',
	aug: '+',
	sus2: 'sus2',
	sus4: 'sus4',
	'5': '5',
	maj7: 'maj7',
	'7': '7',
	m7: '7',
	m7b5: 'ø7',
	dim7: '°7',
	mMaj7: '(maj7)',
	'maj7#5': '+maj7',
	'7#5': '+7',
	'6': '6',
	add9: 'add9',
	'9': '9',
	maj9: 'maj9',
	m9: '9',
	'11': '11',
	'13': '13',
	'7sus4': '7sus4'
};

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

/**
 * The chord built in thirds on a degree of a scale.
 *
 * Pentatonic and blues scales take their chords from their seven-note parent.
 *
 * @param key Pitch class of the key's root, 0 (C) to 11 (B).
 * @param degree Scale degree of the chord's root, 0 to 6.
 * @param seventh Add the seventh.
 * @example diatonicChord(0, 'major', 1).quality // 'm'
 */
export const diatonicChord = (key: number, scale: ScaleName, degree: number, seventh = false): Chord => {
	const parent = parentIntervals(scale);
	const tones = (seventh ? [0, 2, 4, 6] : [0, 2, 4]).map((third) => {
		const step = degree + third;
		return parent[step % 7] + 12 * Math.floor(step / 7);
	});
	const intervals = tones.map((tone) => tone - tones[0]);
	const root = pitchClass(key + tones[0]);
	return {
		degree,
		intervals,
		quality: QUALITIES[intervals.slice(1).join(',')] ?? '',
		root,
		pitchClasses: intervals.map((interval) => pitchClass(root + interval))
	};
};

/**
 * Roman numeral for a chord in its scale, such as `ii`, `♭VII` or `V7`.
 *
 * Accidentals are measured against the major scale.
 */
export const romanNumeral = (chord: Chord, scale: ScaleName): string => {
	const shift = parentIntervals(scale)[chord.degree] - SCALES.major.intervals[chord.degree];
	const accidental = shift === -1 ? '♭' : shift === 1 ? '♯' : '';
	const numeral = chord.intervals[1] === 3 ? NUMERALS[chord.degree].toLowerCase() : NUMERALS[chord.degree];
	return accidental + numeral + ROMAN_SUFFIX[chord.quality];
};

/**
 * Chord symbol, such as `Am`, `B°` or `Gmaj7`.
 *
 * @param names Note names for the key, from `noteNames`.
 */
export const chordSymbol = (chord: Pick<Chord, 'root' | 'quality'>, names: NoteNames): string =>
	names[chord.root] + SYMBOL_SUFFIX[chord.quality];

/** Other ways to write a quality after a note name, besides the symbol `chordSymbol` writes. */
const SUFFIX_ALIASES: Readonly<Record<string, ChordQuality>> = {
	dim: 'dim',
	aug: 'aug',
	m7b5: 'm7b5',
	dim7: 'dim7',
	mMaj7: 'mMaj7',
	'maj7#5': 'maj7#5',
	'7#5': '7#5'
};

const LETTERS: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/**
 * Read a chord symbol, such as `Em`, `F♯m`, `Bb7` or `B°`.
 *
 * Takes what `chordSymbol` writes, `#` and `b` for sharps and flats, and the quality keys such as `dim` and `m7b5`.
 *
 * @throws When the symbol is not a chord this package knows.
 * @example parseChordSymbol('F#m') // { root: 6, quality: 'm' }
 */
export const parseChordSymbol = (symbol: string): Pick<Chord, 'root' | 'quality'> => {
	const match = /^([A-G])([#♯b♭]?)(.*)$/.exec(symbol.trim());
	const suffix = match?.[3] ?? '';
	const quality =
		(Object.keys(SYMBOL_SUFFIX) as ChordQuality[]).find((key) => SYMBOL_SUFFIX[key] === suffix) ??
		SUFFIX_ALIASES[suffix];
	if (!match || quality === undefined) throw new Error(`Not a chord symbol: ${symbol}`);
	const accidental = match[2] === '#' || match[2] === '♯' ? 1 : match[2] === '' ? 0 : -1;
	return { root: pitchClass(LETTERS[match[1]] + accidental), quality };
};

export type ProgressionName = '1564' | '1645' | '1637' | '251' | '1451' | '6415' | 'blues';

/** Chord progressions as scale degrees, one chord per bar: six of four bars and the twelve-bar blues. */
export const PROGRESSIONS: Readonly<Record<ProgressionName, readonly number[]>> = {
	'1564': [0, 4, 5, 3],
	'1645': [0, 5, 3, 4],
	'1637': [0, 5, 2, 6],
	'251': [1, 4, 0, 0],
	'1451': [0, 3, 4, 0],
	'6415': [5, 3, 0, 4],
	blues: [0, 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 0]
};

/** Progressions whose every chord takes one quality, whatever the scale says: the blues is all dominant sevenths. */
const PROGRESSION_QUALITY: Readonly<Partial<Record<ProgressionName, ChordQuality>>> = { blues: '7' };

/**
 * The chord of each bar of a progression in a key.
 *
 * Chords are built on the scale, as `diatonicChord` builds them, except in the twelve-bar blues, where each is a
 * dominant seventh on its degree's root.
 *
 * @example progressionChords(9, 'major', 'blues').map((chord) => chord.root) // [9, 9, 9, 9, 2, 2, 9, 9, 4, 2, 9, 9]
 */
export const progressionChords = (key: number, scale: ScaleName, name: ProgressionName, seventh = false): Chord[] => {
	const quality = PROGRESSION_QUALITY[name];
	return PROGRESSIONS[name].map((degree) => {
		if (quality === undefined) return diatonicChord(key, scale, degree, seventh);
		const root = diatonicChord(key, scale, degree).root;
		const intervals = chordIntervals(quality);
		return { degree, intervals, quality, root, pitchClasses: intervals.map((interval) => pitchClass(root + interval)) };
	});
};

export type ChordOrderName = 'up' | 'circle';

/** Orders for running through all seven chords of a key, ending back on the first. */
export const CHORD_ORDERS: Readonly<Record<ChordOrderName, readonly number[]>> = {
	up: [0, 1, 2, 3, 4, 5, 6, 0],
	circle: [0, 3, 6, 2, 5, 1, 4, 0]
};
