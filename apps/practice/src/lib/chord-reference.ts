import { buildDrill } from '@fc/drills';
import {
	type Chord,
	CHORD_QUALITIES,
	type ChordQuality,
	type ChordShape,
	chordIntervals,
	chordSymbol,
	diatonicChord,
	noteNames,
	parseChordSymbol,
	pitchClass,
	romanNumeral,
	SCALES,
	TUNINGS
} from '@fc/theory';
import type { FretDot } from '@fc/ui';
import type { Lesson, Track } from './lessons/types';

/** How each root is written on the page and in its address. */
export const ROOT_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'] as const;

/** The short label each chord type has on its button. */
export const TYPE_LABELS: Readonly<Record<ChordQuality, string>> = {
	'': 'Major',
	m: 'Minor',
	dim: 'dim',
	aug: 'aug',
	sus2: 'sus2',
	sus4: 'sus4',
	'5': '5',
	maj7: 'maj7',
	'7': '7',
	m7: 'm7',
	m7b5: 'm7♭5',
	dim7: 'dim7',
	mMaj7: 'm(maj7)',
	'maj7#5': 'maj7♯5',
	'7#5': '7♯5',
	'6': '6',
	add9: 'add9'
};

/** The full name of each chord type, written after the root. */
const TYPE_NAMES: Readonly<Record<ChordQuality, string>> = {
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
	add9: 'add nine'
};

/** What a chord tone is called, and which letter it takes counting the root as 1, by semitones above the root. */
const TONES: Readonly<Record<number, { name: string; degree: number }>> = {
	0: { name: 'root', degree: 1 },
	2: { name: 'second', degree: 2 },
	3: { name: 'minor third', degree: 3 },
	4: { name: 'major third', degree: 3 },
	5: { name: 'fourth', degree: 4 },
	6: { name: 'diminished fifth', degree: 5 },
	7: { name: 'fifth', degree: 5 },
	8: { name: 'augmented fifth', degree: 5 },
	9: { name: 'sixth', degree: 6 },
	10: { name: 'minor seventh', degree: 7 },
	11: { name: 'major seventh', degree: 7 },
	14: { name: 'ninth', degree: 9 }
};

const LETTERS = 'CDEFGAB';
const LETTER_PITCHES = [0, 2, 4, 5, 7, 9, 11];
const ACCIDENTALS: Readonly<Record<number, string>> = { [-2]: '𝄫', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪' };

/** The chord the page shows: a root pitch class and a type. */
export type PickedChord = { root: number; quality: ChordQuality };

/** One note of a chord, spelled for the chord. */
export type ChordTone = { name: string; role: string; pitchClass: number };

/**
 * The notes of a chord, root first, each spelled on its own letter and named by what it is.
 *
 * @example spellChord(1, 'aug').map((tone) => tone.name) // ['C♯', 'E♯', 'G𝄪']
 */
export const spellChord = ({ root, quality }: PickedChord): ChordTone[] => {
	const letter = LETTERS.indexOf(ROOT_NAMES[root][0]);
	return chordIntervals(quality).map((interval) => {
		// The 9 of a diminished seventh is a doubly flat seventh, not a sixth.
		const tone = quality === 'dim7' && interval === 9 ? { name: 'diminished seventh', degree: 7 } : TONES[interval];
		const at = (letter + tone.degree - 1) % 7;
		const pc = pitchClass(root + interval);
		const shift = pitchClass(pc - LETTER_PITCHES[at] + 6) - 6;
		return { name: LETTERS[at] + ACCIDENTALS[shift], role: tone.name, pitchClass: pc };
	});
};

/** The chord's name in words, such as "C♯ minor seventh". */
export const chordName = ({ root, quality }: PickedChord): string => `${ROOT_NAMES[root]} ${TYPE_NAMES[quality]}`;

/** The chord's symbol, such as "C♯m7". */
export const pickedSymbol = (chord: PickedChord): string => chordSymbol(chord, ROOT_NAMES);

/** The address's name for a type. Major has none of its own, so it is spelled out. */
const typeParam = (quality: ChordQuality) => (quality === '' ? 'major' : quality);

/** The search part of the address of a chord's page, such as `?root=F%23&type=m7`, for links from other pages. */
export const chordSearch = ({ root, quality }: PickedChord): string =>
	`?${new URLSearchParams({ root: ROOT_NAMES[root].replace('♯', '#').replace('♭', 'b'), type: typeParam(quality) })}`;

/** Read a chord from the address. A missing or unknown root is C, and a missing or unknown type is major. */
export const readChord = (params: Pick<URLSearchParams, 'get'>): PickedChord => {
	let root = 0;
	try {
		root = parseChordSymbol(params.get('root') ?? 'C').root;
	} catch {
		// An address someone typed wrong opens on C.
	}
	const type = params.get('type');
	const quality = CHORD_QUALITIES.find((candidate) => typeParam(candidate) === type) ?? '';
	return { root, quality };
};

/** Where on the neck a shape sits, as the heading over its diagram: "Open", or the lowest fret held. */
export const shapePlace = (shape: ChordShape): string => {
	const fretted = shape.frets.filter((fret): fret is number => fret !== null);
	return fretted.includes(0) ? 'Open' : `Fret ${Math.min(...fretted)}`;
};

/** What a shape is moved up from, under its diagram: its CAGED form, or for a power chord the string of its root. */
export const shapeForm = (shape: ChordShape): string => {
	if (shape.form) return `${shape.form} form`;
	const lowest = shape.frets.findIndex((fret) => fret !== null);
	return `Root on string ${TUNINGS.guitar.strings.length - lowest}`;
};

/** Frets the fretboard shows, from the open strings. */
export const NECK_FRETS = 15;

/**
 * Every note of a chord on the neck. The notes of the picked shape keep their roles, root or chord note, and every
 * other place is quiet.
 */
export const neckDots = (chord: PickedChord, shape: ChordShape | undefined): FretDot[] => {
	const tones = spellChord(chord);
	const { strings } = TUNINGS.guitar;
	return strings.flatMap((open, string) =>
		Array.from({ length: NECK_FRETS + 1 }, (_, fret) => fret).flatMap((fret): FretDot[] => {
			const tone = tones.find((candidate) => candidate.pitchClass === pitchClass(open + fret));
			if (!tone) return [];
			const inShape = shape?.frets[string] === fret;
			const role = !inShape ? 'quiet' : tone.pitchClass === chord.root ? 'root' : 'tone';
			return [{ string, fret, role, label: tone.name }];
		})
	);
};

/** MIDI notes for the chord on piano keys: root position, with the root between C3 and B3. */
export const keysVoicing = ({ root, quality }: PickedChord): number[] =>
	chordIntervals(quality).map((interval) => 48 + root + interval);

/** A key the chord is built on a degree of: its name, and its root and scale for a link to it. */
export type ChordKey = { numeral: string; key: string; root: number; scale: 'major' | 'minor' };

/**
 * The major and natural minor keys that have this chord on one of their degrees, majors first, each in order of
 * degree. Triads are looked for among a key's triads and seventh chords among its seventh chords.
 */
export const keysOf = ({ root, quality }: PickedChord): ChordKey[] => {
	const seventh = chordIntervals(quality).length === 4;
	return (['major', 'minor'] as const).flatMap((scale) => {
		const found: (ChordKey & { degree: number })[] = [];
		for (let key = 0; key < 12; key++) {
			for (let degree = 0; degree < 7; degree++) {
				const chord = diatonicChord(key, scale, degree, seventh);
				if (chord.root !== root || chord.quality !== quality) continue;
				const name = noteNames(key, SCALES[scale].intervals)[key];
				found.push({ numeral: romanNumeral(chord, scale), key: `${name} ${scale}`, root: key, scale, degree });
			}
		}
		return found
			.sort((a, b) => a.degree - b.degree)
			.map(({ numeral, key, root, scale }) => ({ numeral, key, root, scale }));
	});
};

/** The chords each lesson's drills play, worked out once per lesson. */
const chordsByLesson = new Map<string, Chord[]>();

/** The chords every drill of a lesson plays. */
const lessonChords = (lesson: Lesson): Chord[] => {
	let chords = chordsByLesson.get(lesson.id);
	if (!chords) {
		chords = lesson.drills.flatMap((drill) => buildDrill(drill.settings).events.flatMap((event) => event.chord ?? []));
		chordsByLesson.set(lesson.id, chords);
	}
	return chords;
};

/** A lesson with a drill that plays this chord, and the track it is in. */
export type ChordLesson = { lesson: Lesson; track: Track; number: number };

/** The lessons with a drill that plays the chord, track by track. */
export const lessonsUsing = ({ root, quality }: PickedChord, tracks: readonly Track[]): ChordLesson[] =>
	tracks.flatMap((track) =>
		track.lessons.flatMap((lesson, index) =>
			lessonChords(lesson).some((chord) => chord.root === root && chord.quality === quality)
				? [{ lesson, track, number: index + 1 }]
				: []
		)
	);
