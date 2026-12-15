import { type Chord, type ChordQuality, chordIntervals } from './chords';
import { type FretPlace, noteAt, type PositionPlace, type ScalePosition } from './fretboard';
import { pitchClass } from './notes';
import { SCALES, type ScaleName, stepToSemitones } from './scales';
import type { Tuning } from './shapes';

/** A place and the MIDI note it sounds. */
export type NotePlace = FretPlace & { note: number };

/** Where the second note of an interval sits from a first note. */
export type IntervalShape = {
	/** The second note on the first note's string. */
	same: FretPlace;
	/**
	 * The second note on the next string: the next higher string for an interval up, the next lower for one down.
	 * `null` when there is no such string or the note is below its open string.
	 */
	next: FretPlace | null;
};

/** The chord tone on the highest string of a triad shape. */
export type TriadTop = 'root' | 'third' | 'fifth';

/** One shape of a triad on three strings. */
export type TriadShape = {
	top: TriadTop;
	/** One place on each string of the set, lowest string first. */
	places: NotePlace[];
	lowest: number;
	highest: number;
};

/** The two intervals a scale is played in along a pair of strings. */
export type PairInterval = 'thirds' | 'sixths';

/** One note of a scale and the third or sixth above it, on a pair of strings. */
export type IntervalPair = {
	/** Scale degree of the lower note, 0 to 6. */
	degree: number;
	lower: NotePlace;
	upper: NotePlace;
	semitones: number;
	quality: 'major' | 'minor';
};

/** A note of an arpeggio: a place in a scale position and which chord tone it is, 0 for the root. */
export type ArpeggioPlace = PositionPlace & { tone: number };

/** The tone on top of each inversion, from root position up. */
const TOPS: readonly TriadTop[] = ['fifth', 'root', 'third'];

/** Scale steps between the two notes of each pair interval. */
const PAIR_STEPS: Readonly<Record<PairInterval, number>> = { thirds: 2, sixths: 5 };

/** The size of a major third and a major sixth; a minor one is a semitone smaller. */
const MAJOR_SIZE: Readonly<Record<PairInterval, number>> = { thirds: 4, sixths: 9 };

const open = (tuning: Tuning, string: number): number => noteAt(tuning, string, 0);

/** The lowest note of a pitch class whose stack of `offsets` sits at fret 0 or above on each of `strings`. */
const lowestBase = (tuning: Tuning, pitch: number, strings: readonly number[], offsets: readonly number[]): number => {
	const need = Math.max(...strings.map((string, i) => open(tuning, string) - offsets[i]));
	return need + pitchClass(pitch - need);
};

const ascending = (strings: readonly number[], tuning: Tuning): void => {
	strings.forEach((string, i) => {
		open(tuning, string);
		if (i > 0 && string <= strings[i - 1]) throw new RangeError(`Strings must climb: got ${strings.join(', ')}`);
	});
};

/**
 * Where the second note of an interval sits from a place: on the same string, or on the next string.
 *
 * On a guitar the next string is a fourth higher, except from the G string to the B string, a major third. So a
 * shape that crosses onto the B string sits one fret higher than the same shape on any other pair.
 *
 * @param semitones The interval, up when positive and down when negative.
 * @example intervalShape(TUNINGS.guitar, { string: 3, fret: 5 }, 4).next // { string: 4, fret: 5 }, E on the B string
 */
export const intervalShape = (tuning: Tuning, from: FretPlace, semitones: number): IntervalShape => {
	const note = noteAt(tuning, from.string, from.fret) + semitones;
	const nextString = from.string + Math.sign(semitones || 1);
	const nextOpen = tuning.strings[nextString];
	const nextFret = nextOpen === undefined ? -1 : note - nextOpen;
	return {
		same: { string: from.string, fret: from.fret + semitones },
		next: nextFret < 0 ? null : { string: nextString, fret: nextFret }
	};
};

/**
 * The three close shapes of a triad on three strings: root position, then first and second inversion.
 *
 * Root position sits at the lowest place on the neck where every fret is 0 or more, and each inversion climbs
 * from it. Each shape is named by the chord tone on its highest string.
 *
 * @param root Pitch class of the chord's root, 0 (C) to 11 (B).
 * @param quality A triad: major, minor, diminished or augmented.
 * @param strings Three string indexes, lowest first. In standard tuning 0 is the low E string, so the top three
 *   strings are `[3, 4, 5]`.
 * @example triadShapes(TUNINGS.guitar, 0, '', [3, 4, 5]).map((s) => s.places.map((p) => p.fret)) // [[5, 5, 3], …]
 */
export const triadShapes = (
	tuning: Tuning,
	root: number,
	quality: ChordQuality,
	strings: readonly [number, number, number]
): TriadShape[] => {
	const tones = chordIntervals(quality);
	if (tones.length !== 3) throw new RangeError(`A triad has three notes, and ${quality} has ${tones.length}`);
	ascending(strings, tuning);

	const base = lowestBase(tuning, root, strings, tones);
	return TOPS.map((top, inversion) => {
		const stacked = [...tones.slice(inversion), ...tones.slice(0, inversion).map((tone) => tone + 12)];
		const places = strings.map((string, i) => {
			const note = base + stacked[i];
			return { string, fret: note - open(tuning, string), note };
		});
		const frets = places.map((place) => place.fret);
		return { top, places, lowest: Math.min(...frets), highest: Math.max(...frets) };
	});
};

/**
 * A seven-note scale in thirds or sixths along a pair of strings: each degree on the lower string with the third
 * or sixth above it on the upper string.
 *
 * The root sits at the lowest place where both frets are 0 or more, and each degree climbs from it.
 *
 * @param root Pitch class of the scale's root, 0 (C) to 11 (B).
 * @param strings Two string indexes, lower first. In standard tuning `[4, 5]` is the B and high E strings.
 * @example scaleInPairs(TUNINGS.guitar, 7, 'major', 'thirds', [4, 5]).map((p) => p.quality) // ['major', 'minor', …]
 */
export const scaleInPairs = (
	tuning: Tuning,
	root: number,
	scale: ScaleName,
	interval: PairInterval,
	strings: readonly [number, number]
): IntervalPair[] => {
	const { intervals, name } = SCALES[scale];
	if (intervals.length !== 7) throw new RangeError(`Thirds and sixths need a seven-note scale, and ${name} is not`);
	ascending(strings, tuning);

	const steps = PAIR_STEPS[interval];
	const base = lowestBase(tuning, root, strings, [0, stepToSemitones(scale, steps)]);
	return intervals.map((_, degree) => {
		const lowerNote = base + stepToSemitones(scale, degree);
		const upperNote = base + stepToSemitones(scale, degree + steps);
		const semitones = upperNote - lowerNote;
		return {
			degree,
			lower: { string: strings[0], fret: lowerNote - open(tuning, strings[0]), note: lowerNote },
			upper: { string: strings[1], fret: upperNote - open(tuning, strings[1]), note: upperNote },
			semitones,
			quality: semitones === MAJOR_SIZE[interval] ? 'major' : 'minor'
		};
	});
};

/**
 * The notes of a chord inside a scale position, lowest first, keeping the position's fingers.
 *
 * A chord tone the position does not hold, such as the major third of V in natural minor, is left out.
 *
 * @example arpeggio(scalePositions(TUNINGS.guitar, 0, 'major')[0], diatonicChord(0, 'major', 4))
 */
export const arpeggio = (position: ScalePosition, chord: Pick<Chord, 'pitchClasses'>): ArpeggioPlace[] =>
	position.places.flatMap((place) => {
		const tone = chord.pitchClasses.indexOf(pitchClass(place.note));
		return tone === -1 ? [] : [{ ...place, tone }];
	});
