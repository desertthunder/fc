import { type NoteNames, pitchClass } from './notes';
import { parentIntervals, SCALES, type ScaleName } from './scales';

export type ChordQuality =
	'' | 'm' | 'dim' | 'aug' | 'maj7' | '7' | 'm7' | 'm7b5' | 'dim7' | 'mMaj7' | 'maj7#5' | '7#5';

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

/** Chord quality by the intervals above the root. */
const QUALITIES: Readonly<Record<string, ChordQuality>> = {
	'4,7': '',
	'3,7': 'm',
	'3,6': 'dim',
	'4,8': 'aug',
	'4,7,11': 'maj7',
	'4,7,10': '7',
	'3,7,10': 'm7',
	'3,6,10': 'm7b5',
	'3,6,9': 'dim7',
	'3,7,11': 'mMaj7',
	'4,8,11': 'maj7#5',
	'4,8,10': '7#5'
};

/**
 * Semitones of each chord tone above the root, for a quality.
 *
 * @example chordIntervals('m7') // [0, 3, 7, 10]
 */
export const chordIntervals = (quality: ChordQuality): number[] => {
	const found = Object.entries(QUALITIES).find(([, name]) => name === quality);
	return [0, ...(found ? found[0].split(',').map(Number) : [4, 7])];
};

/** Every chord quality, triads first. */
export const CHORD_QUALITIES: readonly ChordQuality[] = Object.values(QUALITIES);

/** How each quality is written after a note name. */
const SYMBOL_SUFFIX: Readonly<Record<ChordQuality, string>> = {
	'': '',
	m: 'm',
	dim: '°',
	aug: '+',
	maj7: 'maj7',
	'7': '7',
	m7: 'm7',
	m7b5: 'ø7',
	dim7: '°7',
	mMaj7: 'm(maj7)',
	'maj7#5': 'maj7♯5',
	'7#5': '7♯5'
};

/** How each quality is written after a roman numeral, where case already shows major or minor. */
const ROMAN_SUFFIX: Readonly<Record<ChordQuality, string>> = {
	'': '',
	m: '',
	dim: '°',
	aug: '+',
	maj7: 'maj7',
	'7': '7',
	m7: '7',
	m7b5: 'ø7',
	dim7: '°7',
	mMaj7: '(maj7)',
	'maj7#5': '+maj7',
	'7#5': '+7'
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

export type ProgressionName = '1564' | '1645' | '1637' | '251' | '1451' | '6415';

/** Four-bar chord progressions as scale degrees, one chord per bar. */
export const PROGRESSIONS: Readonly<Record<ProgressionName, readonly number[]>> = {
	'1564': [0, 4, 5, 3],
	'1645': [0, 5, 3, 4],
	'1637': [0, 5, 2, 6],
	'251': [1, 4, 0, 0],
	'1451': [0, 3, 4, 0],
	'6415': [5, 3, 0, 4]
};

export type ChordOrderName = 'up' | 'circle';

/** Orders for running through all seven chords of a key, ending back on the first. */
export const CHORD_ORDERS: Readonly<Record<ChordOrderName, readonly number[]>> = {
	up: [0, 1, 2, 3, 4, 5, 6, 0],
	circle: [0, 3, 6, 2, 5, 1, 4, 0]
};
