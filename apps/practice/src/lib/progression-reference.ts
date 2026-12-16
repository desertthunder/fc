import { buildDrill, type Drill, type StrumPatternName } from '@fc/drills';
import {
	type Chord,
	type ChordShape,
	chordShapes,
	chordSymbol,
	diatonicChord,
	fingerShape,
	noteNames,
	parentIntervals,
	parseChordSymbol,
	PROGRESSIONS,
	type ProgressionName,
	romanNumeral,
	SCALES,
	triadShapes,
	TUNINGS
} from '@fc/theory';
import { guitarChordShape } from './guitar';

/** The progressions the page lists, in the order it lists them. */
export const PROGRESSION_ORDER: readonly ProgressionName[] = ['1564', '1645', '6415', '1451', '251', '1637'];

/** The keys a progression can be in: major, or natural minor. */
export type KeyScale = 'major' | 'minor';

/** What the page shows: a progression in a key. */
export type PickedProgression = { key: number; scale: KeyScale; progression: ProgressionName };

/** How each chord of the progression is held. */
export type ShapeStyle = 'open' | 'barre' | 'top';

export const SHAPE_STYLES: readonly { value: ShapeStyle; label: string }[] = [
	{ value: 'open', label: 'Open' },
	{ value: 'barre', label: 'Barre' },
	{ value: 'top', label: 'Top three strings' }
];

/** The page opens on I V vi IV in G major, which every first-chords player can strum. */
const DEFAULT: PickedProgression = { key: 7, scale: 'major', progression: '1564' };

/** The key's name, spelled as the key is, such as "B♭" or "F♯". */
export const keyName = ({ key, scale }: Pick<PickedProgression, 'key' | 'scale'>): string =>
	noteNames(key, SCALES[scale].intervals)[key];

/** The chord on each bar of the progression. */
export const progressionChords = ({ key, scale, progression }: PickedProgression): Chord[] =>
	PROGRESSIONS[progression].map((degree) => diatonicChord(key, scale, degree));

/** The progression's roman numerals in a major or minor key, such as "I V vi IV" or "i ♭VI ♭III ♭VII". */
export const progressionNumerals = (progression: ProgressionName, scale: KeyScale): string =>
	PROGRESSIONS[progression].map((degree) => romanNumeral(diatonicChord(0, scale, degree), scale)).join(' ');

/** A chord's symbol, spelled for the key it is in. */
export const keySymbol = (chord: Chord, { key, scale }: Pick<PickedProgression, 'key' | 'scale'>): string =>
	chordSymbol(chord, noteNames(key, parentIntervals(scale)));

/** One of the seven chords of a key, and whether the progression plays it. */
export type KeyChord = { chord: Chord; numeral: string; symbol: string; inUse: boolean };

/** The seven chords of the key, from the first degree up. */
export const keyChords = (picked: PickedProgression): KeyChord[] => {
	const used = new Set(PROGRESSIONS[picked.progression]);
	return Array.from({ length: 7 }, (_, degree) => {
		const chord = diatonicChord(picked.key, picked.scale, degree);
		return {
			chord,
			numeral: romanNumeral(chord, picked.scale),
			symbol: keySymbol(chord, picked),
			inUse: used.has(degree)
		};
	});
};

/** How the key is written in the address: `#` and `b` for sharps and flats, so it types on any keyboard. */
const keyParam = (picked: PickedProgression) => keyName(picked).replace('♯', '#').replace('♭', 'b');

/** The search part of the address of a progression, such as `?key=G&scale=major&progression=1564`. */
export const progressionSearch = (picked: PickedProgression): string =>
	`?${new URLSearchParams({ key: keyParam(picked), scale: picked.scale, progression: picked.progression })}`;

/** Read a progression from the address. Anything missing or unknown falls back to I V vi IV in G major. */
export const readProgression = (params: Pick<URLSearchParams, 'get'>): PickedProgression => {
	let key = DEFAULT.key;
	try {
		key = parseChordSymbol(params.get('key') ?? '').root;
	} catch {
		// An address someone typed wrong opens on G.
	}
	const scale = params.get('scale') === 'minor' ? 'minor' : 'major';
	const progression = PROGRESSION_ORDER.find((name) => name === params.get('progression')) ?? DEFAULT.progression;
	return { key, scale, progression };
};

/** Frets the top three strings reach on the page's shapes. */
const HIGHEST_FRET = 15;
/** The top three strings of a guitar, lowest first: G, B and E. */
const TOP_STRINGS = [3, 4, 5] as const;

/** The forms barre chords are learned in: the E and A shapes moved up the neck. */
const BARRE_FORMS = new Set(['E', 'A']);

/**
 * A barre shape: the lowest E or A form that frets every string it plays. A chord with neither, such as a
 * diminished one, takes its lowest shape with a barre, then its lowest with no open strings.
 */
const barreShape = (chord: Chord): ChordShape => {
	const closed = chordShapes('guitar', chord.root, chord.quality).filter((shape) => !shape.frets.includes(0));
	return (
		closed.find((shape) => shape.barre && BARRE_FORMS.has(shape.form ?? '')) ??
		closed.find((shape) => shape.barre) ??
		closed[0] ??
		guitarChordShape(chord.root, chord.quality)
	);
};

/** Each way to hold a triad on the top three strings, an octave up or down included, as frets. */
const topCandidates = (chord: Chord): number[][] =>
	triadShapes(TUNINGS.guitar, chord.root, chord.quality, TOP_STRINGS)
		.flatMap((shape) => [-12, 0, 12].map((shift) => shape.places.map((place) => place.fret + shift)))
		.filter((frets) => Math.min(...frets) >= 0 && Math.max(...frets) <= HIGHEST_FRET);

const middle = (frets: readonly number[]) => frets.reduce((sum, fret) => sum + fret, 0) / frets.length;

/**
 * The shape for each chord of a progression.
 *
 * - Open is the shape drills use: the open chord where there is one, otherwise the lowest movable shape.
 * - Barre is the lowest shape that has no open strings.
 * - Top three strings plays the triad on G, B and E. The first chord sits lowest on the neck, and each chord after
 *   it takes the inversion nearest the one before, so the hand barely moves.
 */
export const progressionShapes = (chords: readonly Chord[], style: ShapeStyle): ChordShape[] => {
	if (style === 'open') return chords.map((chord) => guitarChordShape(chord.root, chord.quality));
	if (style === 'barre') return chords.map(barreShape);
	let previous: number[] | undefined;
	return chords.map((chord) => {
		const candidates = topCandidates(chord);
		const cost = (frets: number[]) =>
			previous ? Math.abs(middle(frets) - middle(previous)) : Math.max(...frets) + middle(frets) / 100;
		const best = candidates.reduce((a, b) => (cost(b) < cost(a) ? b : a));
		previous = best;
		return fingerShape([null, null, null, ...best]);
	});
};

/**
 * One time through the progression as a drill, to loop: four bars, one chord each, strummed in `strum`.
 * The drill builder plays a progression twice, so the second time through is dropped.
 */
export const progressionDrill = (picked: PickedProgression, strum: StrumPatternName): Drill => {
	const drill = buildDrill({ type: 'progression', ...picked, strum });
	const bars = PROGRESSIONS[picked.progression].length;
	return { ...drill, events: drill.events.slice(0, bars), totalBeats: bars * 4 };
};
