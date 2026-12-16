import type { FindInterval, StrumPatternName } from '@fc/drills';
import { intervalShape, noteAt, NOTE_NAMES_SHARP, pitchClass, type ProgressionName, TUNINGS } from '@fc/theory';
import type { FretDot } from '@fc/ui';
import { OPEN_CHORDS } from './guitar-playing';
import { SOURCES } from './sources';
import type { ChordShape, FretboardFigure, Lesson, LessonDrill } from './types';

/** Every guitar lesson starts its drills here. */
const START_BPM = 60;
/** The last drill of a lesson is its first one again, at this tempo. */
const FASTER_BPM = 80;

const G = 7;
const C = 0;

/** Every progression drill of lesson 1 strums the pattern of playing lesson 4 that has an up stroke. */
const STRUM: StrumPatternName = 'downDownUp';

const progression = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	key: number,
	name: ProgressionName
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'progression', key, scale: 'major', progression: name, strum: STRUM }
});

/**
 * F on its top four strings, as Fender teaches it before the barre: finger 1 flat across the B and high E strings.
 * The player draws the full barre, whose top four strings are these frets.
 */
export const SMALL_F = {
	name: 'F',
	frets: [null, null, 3, 2, 1, 1],
	fingers: [0, 0, 3, 2, 1, 1],
	barre: { fret: 1, from: 4, to: 5 }
} as const satisfies ChordShape;

export const chordsInAKeyOnGuitar: Lesson = {
	id: 'chords-in-a-key-on-guitar',
	title: 'Chords in a key on guitar',
	summary: 'I, IV, V and vi in G and in C, named by roman numeral.',
	needs: 'strumming',
	sections: [
		{
			blocks: [
				{
					text: 'The open chords of playing lesson 3 are not a random set. G, C, D and Em are four chords of G major. C, G and Am are three of the same four chords in C major. This lesson names each one by its roman numeral, so one progression can be played in either key.'
				},
				{
					text: 'A roman numeral names a chord by the scale degree of its root. A capital numeral is a chord with a major third above its root, and a lower-case one a chord with a minor third. In every major key, I, IV and V are major and vi is minor.',
					cites: [1]
				},
				{
					text: 'Why each chord of a key comes out major or minor is in the keys lesson [[chords-in-a-key]]. This lesson only finds the chords on the neck.'
				}
			]
		},
		{
			heading: 'G major',
			blocks: [
				{ text: 'In G major, I is G, IV is C, V is D and vi is Em. All four are open chords you already know.' },
				{
					kind: 'chords',
					chords: [OPEN_CHORDS.G, OPEN_CHORDS.C, OPEN_CHORDS.D, OPEN_CHORDS.Em],
					note: 'I, IV, V and vi. In every change between G, C and D, finger 3 stays at fret 3 and moves across the strings.',
					caption: 'G, C, D and Em: I, IV, V and vi in G major.',
					description:
						'Four chord diagrams. G: all six strings, finger 2 on the low E string at fret 3, finger 1 on the A string at fret 2, finger 3 on the high E string at fret 3. C: low E silent, finger 3 on the A string at fret 3, finger 2 on the D string at fret 2, finger 1 on the B string at fret 1. D: low E and A silent, finger 1 on the G string at fret 2, finger 3 on the B string at fret 3, finger 2 on the high E string at fret 2. Em: all six strings, finger 1 on the A string at fret 2, finger 2 on the D string at fret 2'
				}
			]
		},
		{
			heading: 'C major',
			blocks: [
				{
					text: 'In C major, I is C, IV is F, V is G and vi is Am. F is the only one that is not an open chord. Its full shape is a barre: finger 1 presses all six strings at fret 1. Playing lesson 10 teaches it.',
					cites: [3]
				},
				{
					text: 'Until then, play F on its top four strings. Finger 1 lies flat across the B and high E strings at fret 1, finger 2 goes on the G string at fret 2 and finger 3 on the D string at fret 3. Strum from the D string down.',
					cites: [3]
				},
				{
					text: 'The player draws F as the full barre, with finger 4 on the D string. Play only its top four strings, with finger 3 on the D string instead.'
				},
				{
					kind: 'chords',
					chords: [OPEN_CHORDS.C, SMALL_F, OPEN_CHORDS.G, OPEN_CHORDS.Am],
					note: 'F here is its top four strings. Finger 1 lies flat across two strings.',
					caption: 'C, F, G and Am: I, IV, V and vi in C major.',
					description:
						'Four chord diagrams. C: low E silent, finger 3 on the A string at fret 3, finger 2 on the D string at fret 2, finger 1 on the B string at fret 1. F: low E and A silent, finger 3 on the D string at fret 3, finger 2 on the G string at fret 2, finger 1 flat across the B and high E strings at fret 1. G: all six strings, finger 2 on the low E string at fret 3, finger 1 on the A string at fret 2, finger 3 on the high E string at fret 3. Am: low E silent, finger 2 on the D string at fret 2, finger 3 on the G string at fret 2, finger 1 on the B string at fret 1'
				}
			]
		},
		{
			heading: 'Two progressions',
			blocks: [
				{
					text: 'I IV V I leaves home for IV, goes further to V, then comes home to I. In G that is G C D G. In C it is C F G C.'
				},
				{
					text: 'I V vi IV loops through a great many pop songs. Open Music Theory calls it the singer/songwriter schema. It often starts on vi instead, as vi IV I V. In G it is G D Em C, and in C it is C G Am F.',
					cites: [2]
				},
				{
					text: 'When the key changes, the numerals stay the same and the chords move. Say each numeral as you strum its chord, not the chord name.'
				},
				{
					text: 'The drills strum down, down up from playing lesson 4, one chord a bar. Keep the strumming hand moving through each change.'
				}
			]
		}
	],
	sources: [SOURCES.romanNumerals, SOURCES.fourChordSchemas, SOURCES.fChord],
	drills: [
		progression(
			'chords-in-a-key-on-guitar/one-four-five-in-g',
			'I IV V I in G',
			'G, C, D, G. Say each numeral as the chord lands.',
			START_BPM,
			G,
			'1451'
		),
		progression(
			'chords-in-a-key-on-guitar/one-five-six-four-in-g',
			'I V vi IV in G',
			'G, D, Em, C. Only vi is minor.',
			START_BPM,
			G,
			'1564'
		),
		progression(
			'chords-in-a-key-on-guitar/one-four-five-in-c',
			'I IV V I in C',
			'C, F, G, C. Play F on its top four strings, from the D string down.',
			START_BPM,
			C,
			'1451'
		),
		progression(
			'chords-in-a-key-on-guitar/one-five-six-four-in-c',
			'I V vi IV in C',
			'C, G, Am, F. The numerals of the G drill, on four other chords.',
			START_BPM,
			C,
			'1564'
		),
		progression(
			'chords-in-a-key-on-guitar/one-four-five-in-g-faster',
			'I IV V I in G, faster',
			'The first drill again. Every chord is down by beat 1.',
			FASTER_BPM,
			G,
			'1451'
		)
	]
};

/** One of the intervals lesson 2 draws, in half steps. */
export type NeckInterval = { name: string; semitones: number };

/** The five intervals of lesson 2, widest first. */
export const NECK_INTERVALS: readonly NeckInterval[] = [
	{ name: 'octave', semitones: 12 },
	{ name: 'fifth', semitones: 7 },
	{ name: 'fourth', semitones: 5 },
	{ name: 'major third', semitones: 4 },
	{ name: 'minor third', semitones: 3 }
];

const STRING_NAMES = ['low E', 'A', 'D', 'G', 'B', 'high E'];

/** Where a note is played on a string. The fretboard counts strings from low E at 0. */
const placeOf = (string: number, midi: number) => ({ string, fret: midi - noteAt(TUNINGS.guitar, string, 0) });

/**
 * The second note of an interval up from a place, on the next string up, or two strings up for an octave, which
 * has no shape on the next string within the first frets.
 */
export const intervalPlace = (from: { string: number; fret: number }, semitones: number) => {
	if (semitones === 12) return placeOf(from.string + 2, noteAt(TUNINGS.guitar, from.string, from.fret) + 12);
	const next = intervalShape(TUNINGS.guitar, from, semitones).next;
	if (!next) throw new RangeError(`No place for ${semitones} half steps up from string ${from.string}`);
	return next;
};

/**
 * Both shapes of an interval drawn from A: on the low strings, starting at fret 5 of the low E string, and across
 * the G and B strings, starting at fret 2 of the G string. The octave crosses from the D string, at fret 7.
 */
export const LOW_START = { string: 0, fret: 5 };
export const crossingStart = (semitones: number) =>
	semitones === 12 ? { string: 2, fret: 7 } : { string: 3, fret: 2 };

const nameOf = (string: number, fret: number) => NOTE_NAMES_SHARP[pitchClass(noteAt(TUNINGS.guitar, string, fret))];

const dotsOf = (from: { string: number; fret: number }, semitones: number): FretDot[] => {
	const to = intervalPlace(from, semitones);
	return [
		{ ...from, role: 'root', label: nameOf(from.string, from.fret) },
		{ ...to, role: 'tone', label: nameOf(to.string, to.fret) }
	];
};

const placeWords = (place: { string: number; fret: number }) =>
	`${nameOf(place.string, place.fret)} on the ${STRING_NAMES[place.string]} string at fret ${place.fret}`;

/** How many frets the second note sits above the first, in words: "two frets higher", "at the same fret". */
const offsetWords = (offset: number) => {
	if (offset === 0) return 'at the same fret';
	const frets = ['one fret', 'two frets', 'three frets'][Math.abs(offset) - 1] ?? `${Math.abs(offset)} frets`;
	return `${frets} ${offset > 0 ? 'higher' : 'lower'}`;
};

/** An interval's shape on the low strings, with the shape that crosses onto the B string beside it. */
const intervalFigure = ({ name, semitones }: NeckInterval): FretboardFigure => {
	const low = LOW_START;
	const lowTo = intervalPlace(low, semitones);
	const cross = crossingStart(semitones);
	const crossTo = intervalPlace(cross, semitones);
	const dots = [...dotsOf(low, semitones), ...dotsOf(cross, semitones)];
	const frets = dots.map((dot) => dot.fret);
	const title = name[0].toUpperCase() + name.slice(1);
	return {
		kind: 'fretboard',
		from: Math.max(0, Math.min(...frets) - 1),
		to: Math.max(...frets) + 1,
		dots,
		caption: `${title}: ${offsetWords(lowTo.fret - low.fret)} on the low strings, ${offsetWords(crossTo.fret - cross.fret)} across the B string.`,
		description: `Two ${name}s up from A, each starting on a square dot. On the low strings: ${placeWords(low)}, then ${placeWords(lowTo)}. Across the B string: ${placeWords(cross)}, then ${placeWords(crossTo)}`
	};
};

/** Questions from one string to another, `[from fret, half steps]` each. Strings are counted as in tab. */
const questions = (from: number, to: number, asked: readonly (readonly [number, number])[]): FindInterval[] =>
	asked.map(([fret, interval]) => ({ from: { string: from, fret }, interval, string: to }));

const find = (id: string, title: string, note: string, bpm: number, asked: readonly FindInterval[]): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'find', find: asked, accidentals: true }
});

const FIFTHS_AND_FOURTHS = questions(6, 5, [
	[3, 7],
	[5, 5],
	[1, 7],
	[7, 5],
	[8, 7],
	[3, 5],
	[0, 7],
	[10, 5]
]);

export const intervalsOnTheNeck: Lesson = {
	id: 'intervals-on-the-neck',
	title: 'Intervals on the neck',
	summary: 'One fret is a half step. Five interval shapes on two strings, and how each moves at the B string.',
	needs: 'picking-down-and-up',
	sections: [
		{
			blocks: [
				{
					text: 'An interval is the distance between two notes. On the guitar one fret is one half step, so an interval is a number of frets: a major third is four half steps, four frets along one string.',
					cites: [1, 2]
				},
				{
					text: 'The five intervals here, in half steps: a minor third is 3, a major third 4, a fourth 5, a fifth 7 and an octave 12.',
					cites: [1]
				},
				{
					text: 'Along one string these are easy to count but far apart: an octave is twelve frets. Across two strings they sit under the hand. Each string is a fourth above the one below it, so the next string up already starts five half steps higher.',
					cites: [3]
				}
			]
		},
		{
			heading: 'Shapes on two strings',
			blocks: [
				{
					text: 'Start on any note of the low E string and play the interval on the A string. The fourth is at the same fret. The fifth is two frets higher. The major third is one fret lower and the minor third two frets lower.'
				},
				{
					text: 'The octave skips a string: it is two frets higher on the D string. The same shapes work from the A string to the D string, and from the D string to the G string.'
				}
			]
		},
		{
			heading: 'The B string',
			blocks: [
				{
					text: 'The G and B strings are a major third apart, not a fourth: one half step less. So any shape that crosses from the G string to the B string sits one fret higher than on every other pair.',
					cites: [2, 3]
				},
				{
					text: 'The octave crosses that gap when it goes from the D string to the B string, or from the G string to high E. There it is three frets higher, not two.'
				},
				{
					text: 'Each figure shows one interval up from A twice: on the low strings, and across the B string. A square dot is where you start.'
				},
				...NECK_INTERVALS.map(intervalFigure),
				{
					text: 'Learn each shape on the low strings first, then move it across. The interval is the same. Only the hand shape moves by a fret.'
				}
			]
		},
		{
			heading: 'Finding an interval',
			blocks: [
				{
					text: 'Each drill names a starting note and an interval. The start is on the neck from beat 1, and the answer shows on beat 3, where you play it. Play the start, then find the second note before the answer shows. Say the interval out loud as you play it.'
				}
			]
		}
	],
	sources: [SOURCES.intervals, SOURCES.fretboardIntervals, SOURCES.standardTuning],
	drills: [
		find(
			'intervals-on-the-neck/fifths-and-fourths',
			'Fifths and fourths, strings 6 to 5',
			'The fourth is at the same fret and the fifth two frets higher.',
			START_BPM,
			FIFTHS_AND_FOURTHS
		),
		find(
			'intervals-on-the-neck/thirds',
			'Thirds, strings 6 to 5',
			'The major third is one fret lower and the minor third two frets lower.',
			START_BPM,
			questions(6, 5, [
				[3, 4],
				[5, 3],
				[8, 4],
				[7, 3],
				[2, 3],
				[10, 4],
				[5, 4],
				[3, 3]
			])
		),
		find(
			'intervals-on-the-neck/octaves',
			'Octaves, two strings up',
			'Skip a string and go two frets higher, from string 6 to 4 and from string 5 to 3.',
			START_BPM,
			[
				...questions(6, 4, [
					[3, 12],
					[5, 12]
				]),
				...questions(5, 3, [
					[3, 12],
					[5, 12]
				]),
				...questions(6, 4, [
					[7, 12],
					[1, 12]
				]),
				...questions(5, 3, [
					[2, 12],
					[7, 12]
				])
			]
		),
		find(
			'intervals-on-the-neck/across-the-b-string',
			'Across the B string',
			'Every shape is one fret higher than on the low strings. The octave goes from string 4 to 2.',
			START_BPM,
			[
				...questions(3, 2, [
					[2, 7],
					[4, 5],
					[5, 4],
					[7, 3]
				]),
				...questions(4, 2, [[2, 12]]),
				...questions(3, 2, [
					[5, 7],
					[0, 5],
					[2, 4]
				])
			]
		),
		find(
			'intervals-on-the-neck/fifths-and-fourths-faster',
			'Fifths and fourths, faster',
			'The first drill again. Find each note by its shape, not by counting frets.',
			FASTER_BPM,
			FIFTHS_AND_FOURTHS
		)
	]
};
