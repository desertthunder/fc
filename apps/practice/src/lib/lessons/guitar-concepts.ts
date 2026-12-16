import type { FindInterval, FindNote, StrumPatternName, TabNote, TabPlace } from '@fc/drills';
import {
	type CagedForm,
	CHORD_ORDERS,
	type Chord,
	type ChordQuality,
	chordShapes,
	chordSymbol,
	diatonicChord,
	intervalShape,
	noteAt,
	NOTE_NAMES_SHARP,
	type IntervalPair,
	parseChordSymbol,
	pitchClass,
	progressionChords,
	type ProgressionName,
	romanNumeral,
	type ScaleName,
	scaleInPairs,
	type ScalePosition,
	scalePositions,
	type TriadShape,
	type TriadTop,
	triadShapes,
	TUNINGS
} from '@fc/theory';
import type { FretDot, FretPlace } from '@fc/ui';
import { OPEN_CHORDS } from './guitar-playing';
import { SOURCES } from './sources';
import type { ChordShape, Figure, FretboardFigure, Lesson, LessonDrill } from './types';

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

/** The natural notes, as the find the note drill writes them. */
type Natural = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

/** Notes to find on one string, counted as in tab. */
const notesOn = (string: number, notes: readonly Natural[]): FindNote[] => notes.map((note) => ({ note, string }));

const findNotes = (id: string, title: string, note: string, bpm: number, asked: readonly FindNote[]): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'find', find: asked }
});

/** Every natural note on a string from the open string to fret 12, by fretboard string index. */
export const naturalsOn = (string: number): { fret: number; name: string }[] =>
	Array.from({ length: 13 }, (_, fret) => ({ fret, name: nameOf(string, fret) })).filter(
		({ name }) => !name.includes('♯')
	);

const naturalDots = (string: number): FretDot[] =>
	naturalsOn(string).map(({ fret, name }) => ({ string, fret, role: 'tone', label: name }));

const naturalWords = (string: number) =>
	naturalsOn(string)
		.map(({ fret, name }) => (fret === 0 ? `${name} open` : `${name} at fret ${fret}`))
		.join(', ');

/**
 * Two octave shapes from fretboard strings `low` and `low + 1`, each from a note at `frets[i]` to the same note two
 * strings up.
 */
const octaveFigure = (low: number, frets: readonly [number, number], caption: string): FretboardFigure => {
	const pairs = frets.map((fret, i) => {
		const from = { string: low + i, fret };
		return [from, intervalPlace(from, 12)] as const;
	});
	const dots: FretDot[] = pairs.flatMap(([from, to]) => [
		{ ...from, role: 'root', label: nameOf(from.string, from.fret) },
		{ ...to, role: 'tone', label: nameOf(to.string, to.fret) }
	]);
	const all = dots.map((dot) => dot.fret);
	return {
		kind: 'fretboard',
		from: Math.max(0, Math.min(...all) - 1),
		to: Math.max(...all) + 1,
		dots,
		caption,
		description: `Two octave shapes, each starting on a square dot. ${pairs
			.map(([from, to]) => `${placeWords(from)}, then ${placeWords(to)}`)
			.join('. ')}`
	};
};

/** Strings 6 to 4 and 5 to 3: skip a string, two frets higher. */
export const LOW_OCTAVES = octaveFigure(0, [3, 3], 'From string 6 or 5: skip a string and go two frets higher.');
/** Strings 4 to 2 and 3 to 1: skip a string, three frets higher, because the shape crosses the B string. */
export const HIGH_OCTAVES = octaveFigure(2, [3, 2], 'From string 4 or 3: skip a string and go three frets higher.');

const STRING_6_NOTES = notesOn(6, ['G', 'A', 'C', 'F', 'B', 'D', 'E', 'G']);

export const notesOnTheNeck: Lesson = {
	id: 'notes-on-the-neck',
	title: 'Notes on the neck',
	summary: 'The natural notes on strings 6 and 5, and octave shapes that carry them to the other strings.',
	needs: 'picking-down-and-up',
	sections: [
		{
			blocks: [
				{
					text: 'Barre chords, power chords and scale positions are movable shapes. Each is named by the note under its lowest finger, and that note is most often on string 6 or 5. Learn the notes on those two strings first.',
					cites: [2]
				},
				{
					text: 'Octave shapes then carry each note to the other four strings. With both, you can find any natural note on the neck.',
					cites: [3]
				}
			]
		},
		{
			heading: 'The musical alphabet',
			blocks: [
				{
					text: 'There are seven natural notes: A, B, C, D, E, F and G. After G the alphabet starts again at A.',
					cites: [2]
				},
				{
					text: 'Most neighbors are a whole step apart, which is two frets. E to F and B to C are only a half step, one fret. Every other pair has a sharp or flat between them, on the fret in the middle.',
					cites: [1]
				},
				{
					text: 'This lesson leaves out the sharps and flats. Each one sits on the fret between two natural notes, so once you know the naturals you know where they are.'
				}
			]
		},
		{
			heading: 'Strings 6 and 5',
			blocks: [
				{
					text: 'Start on the open string and walk up: two frets for each step, one fret from B to C and from E to F. On string 6 that gives E, F at fret 1, G at 3, A at 5, B at 7, C at 8, D at 10 and E again at 12.'
				},
				{ text: 'On string 5 it gives A, B at fret 2, C at 3, D at 5, E at 7, F at 8, G at 10 and A again at 12.' },
				{
					text: 'Fret 12, with two dots, is the open note an octave higher. Past it the notes repeat, so frets 0 to 12 are all there is to learn.',
					cites: [2]
				},
				{
					text: 'Use the dots on the neck as landmarks. At frets 3, 5 and 7, string 6 is G, A and B and string 5 is C, D and E.'
				},
				{
					kind: 'fretboard',
					from: 0,
					to: 12,
					dots: [...naturalDots(0), ...naturalDots(1)],
					caption: 'The natural notes on strings 6 and 5, from the open string to fret 12.',
					description: `Frets 0 to 12 on the two lowest strings. Low E string: ${naturalWords(0)}. A string: ${naturalWords(1)}`
				},
				{
					text: 'The high E string has the same notes as string 6, at the same frets. Learn string 6 and you know string 1 too.',
					cites: [2]
				}
			]
		},
		{
			heading: 'Octave shapes',
			blocks: [
				{
					text: 'An octave is the same note, higher. From a note on string 6 or 5, skip one string and go two frets higher. That note has the same name.',
					cites: [2, 3]
				},
				LOW_OCTAVES,
				{
					text: 'From string 4 or 3 the shape crosses the B string, so it needs one more fret: skip a string and go three frets higher. This is the same B string shift as in [[intervals-on-the-neck]].',
					cites: [3]
				},
				HIGH_OCTAVES,
				{
					text: 'To name a note on string 4 or 3, go back down the shape: two strings lower and two frets lower, onto string 6 or 5, where you know the name.',
					cites: [3]
				}
			]
		},
		{
			heading: 'Finding a note',
			blocks: [
				{
					text: 'Each drill names a note and a string on beat 1. The place shows on beat 3, where you play it. Find it before it shows, and say its name as you play it.'
				},
				{
					text: 'In the octave drills, find the note on string 6 or 5 first, then move it up with the octave shape. Do not count frets from the open string.'
				}
			]
		}
	],
	sources: [SOURCES.halfAndWholeSteps, SOURCES.fretboardNotes, SOURCES.octaves],
	drills: [
		findNotes(
			'notes-on-the-neck/string-6',
			'Natural notes on string 6',
			'Use the dots at frets 3, 5 and 7: G, A and B.',
			START_BPM,
			STRING_6_NOTES
		),
		findNotes(
			'notes-on-the-neck/string-5',
			'Natural notes on string 5',
			'Use the dots at frets 3, 5 and 7: C, D and E.',
			START_BPM,
			notesOn(5, ['C', 'D', 'G', 'E', 'B', 'F', 'A', 'C'])
		),
		findNotes(
			'notes-on-the-neck/octaves-on-strings-4-and-3',
			'By octave shape, strings 4 and 3',
			'Find the note on string 6 or 5, then skip a string and go two frets higher.',
			START_BPM,
			[...notesOn(4, ['G', 'A']), ...notesOn(3, ['C', 'D']), ...notesOn(4, ['F', 'B']), ...notesOn(3, ['E', 'F'])]
		),
		findNotes(
			'notes-on-the-neck/octaves-on-strings-2-and-1',
			'By octave shape, strings 2 and 1',
			'Find the note on string 4 or 3, then skip a string and go three frets higher.',
			START_BPM,
			[...notesOn(2, ['G', 'F']), ...notesOn(1, ['A', 'C']), ...notesOn(2, ['A', 'E']), ...notesOn(1, ['D', 'B'])]
		),
		findNotes(
			'notes-on-the-neck/string-6-faster',
			'Natural notes on string 6, faster',
			'The first drill again. Name each note from its landmark, not by counting from the open string.',
			FASTER_BPM,
			STRING_6_NOTES
		)
	]
};

/** What a chord note is to its chord. */
export type ChordTone = 'root' | 'third' | 'fifth';

/** The label a figure writes in a dot for each chord note. */
export const TONE_LABELS: Readonly<Record<ChordTone, string>> = { root: 'R', third: '3', fifth: '5' };

const TONE_OF_INTERVAL: Readonly<Record<number, ChordTone>> = { 0: 'root', 3: 'third', 4: 'third', 7: 'fifth' };

/** Each string an open chord sounds, with its note and what that note is in the chord. Low E first. */
export const chordTones = (shape: ChordShape) => {
	const { root } = parseChordSymbol(shape.name);
	return shape.frets.flatMap((fret, string) => {
		if (fret === null) return [];
		const tone = TONE_OF_INTERVAL[pitchClass(noteAt(TUNINGS.guitar, string, fret) - root)];
		if (!tone) throw new RangeError(`${shape.name} has a note on string ${string} that is not a root, third or fifth`);
		return [{ string, fret, name: nameOf(string, fret), tone }];
	});
};

/** An open chord on the neck, every dot labeled root, third or fifth. */
const toneFigure = (shape: ChordShape, caption: string): FretboardFigure => {
	const tones = chordTones(shape);
	return {
		kind: 'fretboard',
		from: 0,
		to: 3,
		dots: tones.map(({ string, fret, tone }) => ({
			string,
			fret,
			role: tone === 'root' ? 'root' : 'tone',
			label: TONE_LABELS[tone]
		})),
		caption,
		description: `${shape.name} on frets 0 to 3. ${tones
			.map(
				({ string, fret, name, tone }) =>
					`${STRING_NAMES[string]} string ${fret === 0 ? 'open' : `at fret ${fret}`}: ${name}, the ${tone}`
			)
			.join('. ')}`
	};
};

/** The first four strings an open chord sounds, lowest first, as quarter notes of tab: its root comes first. */
export const fromTheRoot = (shape: ChordShape): TabNote[] =>
	shape.frets.flatMap((fret, string) => (fret === null ? [] : [{ string: 6 - string, fret }])).slice(0, 4);

const tabDrill = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	shapes: readonly ChordShape[]
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'tab', instrument: 'guitar', notes: shapes.flatMap(fromTheRoot) }
});

const changes = (id: string, title: string, note: string, bpm: number, chords: readonly string[]): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'changes', chords: chords.map((chord) => ({ chord })) }
});

const E_TO_EM = ['E', 'Em', 'E', 'Em', 'E', 'Em', 'E', 'Em'];

export const howAChordIsBuilt: Lesson = {
	id: 'how-a-chord-is-built',
	title: 'How a chord is built',
	summary: 'Root, third and fifth inside the open chords, and the one note that turns major into minor.',
	needs: 'first-chords',
	sections: [
		{
			blocks: [
				{
					text: 'A major or minor chord is three notes stacked in thirds. The lowest of the three is the root, and it names the chord. The next is the third, and the top one is the fifth.',
					cites: [1, 2]
				},
				{
					text: 'In a major chord the third is four half steps above the root. In a minor chord it is three. The fifth is seven half steps above the root in both. So the third alone decides major or minor.',
					cites: [1, 2, 3]
				},
				{
					text: 'A guitar chord rings up to six strings but has only three note names. The extra strings repeat the root, third or fifth in another octave. This lesson finds each of them in the open chords of [[first-chords]].'
				}
			]
		},
		{
			heading: 'E and Em',
			blocks: [
				{
					text: 'E is E, G♯ and B. The root E is on the open low E string, on the D string at fret 2 and on the open high E string. The fifth B is on the A string at fret 2 and on the open B string. The only third is G♯, on the G string at fret 1.'
				},
				toneFigure(OPEN_CHORDS.E, 'E: R is the root, 3 the third and 5 the fifth. The square dots are roots.'),
				{
					text: 'Lift finger 1 off the G string and the third drops one fret, from G♯ to the open G. That is Em: E, G and B. Nothing else moves.'
				},
				{
					text: 'Fender fingers Em with fingers 2 and 3, the same two fingers as in E, so the change is only finger 1. The player draws Em with fingers 1 and 2, as playing lesson 3 does. Either works.',
					cites: [3]
				},
				toneFigure(OPEN_CHORDS.Em, 'Em: the third is now the open G string, one fret lower.')
			]
		},
		{
			heading: 'A and Am',
			blocks: [
				{
					text: 'A is A, C♯ and E. The third, C♯, is on the B string at fret 2. Move it down one fret to C and the chord is Am: A, C and E.'
				},
				toneFigure(OPEN_CHORDS.A, 'A: the third is on the B string at fret 2.'),
				toneFigure(OPEN_CHORDS.Am, 'Am: the third is on the B string at fret 1, one fret lower.'),
				{
					text: 'Am is fingered with other fingers than A, but only the note on the B string changes. Listen for it: it is the note that makes the chord sound darker.'
				}
			]
		},
		{
			heading: 'D, G and C',
			blocks: [
				{
					text: 'The other major chords of playing lesson 3 are built the same way. D is D, F♯ and A. G is G, B and D. C is C, E and G. In each, find the root first, then the third.'
				},
				toneFigure(OPEN_CHORDS.D, 'D: the root is the open D string. The third, F♯, is on the high E string.'),
				toneFigure(OPEN_CHORDS.G, 'G: the third, B, is on the A string and the open B string.'),
				toneFigure(OPEN_CHORDS.C, 'C: the third, E, is on the D string and the open high E string.'),
				{
					text: 'In every open chord here the lowest string you play is the root. That is why D starts on the open D string, and A, Am and C on the A string: a lower string would put another note under the root.'
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'The first two drills change between a major chord and its minor, one chord a bar. Strum each chord once and let it ring. As it changes, say the name of the note that moves: G♯ to G, or C♯ to C.'
				},
				{
					text: 'The tab drills pick the first four strings of each chord, lowest first, so the root always sounds first. Hold the whole chord down while you pick it, and say root, third or fifth for each note.'
				}
			]
		}
	],
	sources: [SOURCES.triads, SOURCES.triad, SOURCES.eMinorChord],
	drills: [
		changes(
			'how-a-chord-is-built/e-to-em',
			'E to Em',
			'Keep fingers 2 and 3 down and lift only finger 1. Say "G sharp" on E and "G" on Em.',
			START_BPM,
			E_TO_EM
		),
		changes(
			'how-a-chord-is-built/a-to-am',
			'A to Am',
			'The note on the B string moves from fret 2 to fret 1. Say "C sharp" on A and "C" on Am.',
			START_BPM,
			['A', 'Am', 'A', 'Am', 'A', 'Am', 'A', 'Am']
		),
		tabDrill(
			'how-a-chord-is-built/major-from-the-root',
			'Major chords from the root',
			'E, A, D, G and C, one a bar, each picked from its root up.',
			START_BPM,
			[OPEN_CHORDS.E, OPEN_CHORDS.A, OPEN_CHORDS.D, OPEN_CHORDS.G, OPEN_CHORDS.C]
		),
		tabDrill(
			'how-a-chord-is-built/major-and-minor-from-the-root',
			'Major and minor from the root',
			'E, Em, A and Am picked from the root up. Listen for the fourth note: it is the third.',
			START_BPM,
			[OPEN_CHORDS.E, OPEN_CHORDS.Em, OPEN_CHORDS.A, OPEN_CHORDS.Am]
		),
		changes(
			'how-a-chord-is-built/e-to-em-faster',
			'E to Em, faster',
			'The first drill again. Lift and drop only finger 1.',
			FASTER_BPM,
			E_TO_EM
		)
	]
};

const A = 9;

/** The strings a form or a position is played on, by fretboard index, with the string's number as in tab. */
const stringNumber = (string: number) => 6 - string;

/** One way to hold a chord, from `chordShapes`: its CAGED form, frets, fingers and barre. */
type FormShape = ReturnType<typeof chordShapes>[number];

/** A chord's CAGED forms in order up the neck, each as a diagram named by its form. */
export const formsOf = (root: number, quality: ChordQuality) =>
	chordShapes('guitar', root, quality).map((shape) => ({
		form: shape.form as CagedForm,
		shape,
		diagram: {
			name: `${shape.form} form`,
			frets: shape.frets,
			fingers: shape.fingers,
			...(shape.barre ? { barre: shape.barre } : {}),
			...(shape.base > 1 ? { base: shape.base } : {})
		} satisfies ChordShape
	}));

/** C major in its five forms, from the open C up to the D form at fret 10: C, A, G, E and D. */
export const C_FORMS = formsOf(C, '');
/** A minor in its five forms, from the open Am: A, G, E, D and C. */
export const AM_FORMS = formsOf(A, 'm');

/** Every place a shape frets or plays open. */
export const formPlaces = (shape: Pick<FormShape, 'frets'>, shift = 0): FretPlace[] =>
	shape.frets.flatMap((fret, string) => (fret === null ? [] : [{ string, fret: fret + shift }]));

const samePlace = (a: FretPlace, b: FretPlace) => a.string === b.string && a.fret === b.fret;

/** The places two forms both play: where they meet on the neck. */
export const sharedPlaces = (a: Pick<FormShape, 'frets'>, b: Pick<FormShape, 'frets'>): FretPlace[] =>
	formPlaces(a).filter((place) => formPlaces(b).some((other) => samePlace(place, other)));

/** The frets a form covers, open strings included. */
export const formSpan = (shape: Pick<FormShape, 'frets'>) => {
	const frets = formPlaces(shape).map((place) => place.fret);
	return { from: Math.min(...frets), to: Math.max(...frets) };
};

const fretWords = (fret: number) => (fret === 0 ? 'open' : `at fret ${fret}`);

/** C major's five forms on one neck, each bracketed, with every C as a root. */
const formsFigure = (): FretboardFigure => {
	const places = C_FORMS.flatMap(({ shape }) => formPlaces(shape)).filter(
		(place, i, all) => all.findIndex((other) => samePlace(place, other)) === i
	);
	const dots: FretDot[] = places.map(({ string, fret }) => {
		const name = nameOf(string, fret);
		return { string, fret, role: name === 'C' ? 'root' : 'tone', label: name };
	});
	const meets = C_FORMS.slice(1).map(({ form, shape }, i) => {
		const shared = sharedPlaces(C_FORMS[i].shape, shape).map(
			({ string, fret }) => `${nameOf(string, fret)} on string ${stringNumber(string)} ${fretWords(fret)}`
		);
		return `The ${C_FORMS[i].form} and ${form} forms share ${shared.join(', ')}`;
	});
	return {
		kind: 'fretboard',
		from: 0,
		to: 13,
		dots,
		spans: C_FORMS.map(({ form, shape }) => ({ ...formSpan(shape), label: `${form} form` })),
		caption:
			'C major in its five forms. Two neighboring brackets meet on the fret where both forms play the same notes.',
		description: `Every note of C major's five forms from the nut to fret 13, the C's as squares. ${C_FORMS.map(
			({ form, shape }) => {
				const { from, to } = formSpan(shape);
				return `${form} form: frets ${from} to ${to}`;
			}
		).join('. ')}. ${meets.join('. ')}`
	};
};

const formChanges = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	chord: string,
	forms: readonly CagedForm[]
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'changes', chords: forms.map((form) => ({ chord, form })), strum: 'onTheBeat' }
});

const C_UP = C_FORMS.map(({ form }) => form);

export const fiveShapesOfOneChord: Lesson = {
	id: 'five-shapes-of-one-chord',
	title: 'Five shapes of one chord',
	summary: 'CAGED: the C, A, G, E and D forms of one chord, in order up the neck, and the notes neighbors share.',
	needs: 'barre-chords',
	sections: [
		{
			blocks: [
				{
					text: 'Every major or minor chord can be played in five places on the neck. Each place moves one open chord shape up the neck: C, A, G, E or D. That is where the name CAGED comes from.',
					cites: [1, 2, 3]
				},
				{
					text: 'Playing lesson 10 moved the E and A shapes up the neck as barre chords. The index finger takes the place of the nut. The C, G and D shapes move the same way, and each one moved is called a form: the C form, the G form and so on.',
					cites: [1, 2]
				},
				{
					text: 'Each form has its root on a known string. The E and G forms have it on string 6, the A and C forms on string 5 and the D form on string 4.',
					cites: [3]
				}
			]
		},
		{
			heading: 'C major up the neck',
			blocks: [
				{
					text: 'The open C chord is the C form. Going up the neck, the A form comes next at fret 3, then the G form from fret 5, the E form at fret 8 and the D form from fret 10. After the D form the C form comes back at fret 12, an octave higher.',
					cites: [1, 2]
				},
				{
					kind: 'chords',
					chords: C_FORMS.map(({ diagram }) => diagram),
					note: 'C major five times. The square dots in the fretboard below are the same C notes.',
					caption: 'C major in the C, A, G, E and D forms, in order up the neck.',
					description: `Five chord diagrams of C major. ${C_FORMS.map(
						({ form, shape }) =>
							`${form} form: ${shape.frets
								.map((fret, string) =>
									fret === null
										? `${STRING_NAMES[string]} string silent`
										: `${STRING_NAMES[string]} string ${fret === 0 ? 'open' : `at fret ${fret}`}`
								)
								.join(', ')}`
					).join('. ')}`
				},
				{
					text: 'The order is the same for every chord: C, A, G, E, D, then C again. Only the form you start from changes. A minor starts on the open Am, which is the A form, so its order is A, G, E, D, C.',
					cites: [2]
				}
			]
		},
		{
			heading: 'Where two forms meet',
			blocks: [
				{
					text: 'Two neighboring forms always share at least one note. One form ends on the fret where the next begins, and the notes on that fret belong to both.',
					cites: [2]
				},
				formsFigure(),
				{
					text: 'The C and A forms share the C on string 5 at fret 3. The A and G forms share all of fret 5 on strings 4, 3 and 2: G, C and E, a whole C chord. The G and E forms share both C notes at fret 8, on strings 6 and 1. The E and D forms share the C on string 4 at fret 10.'
				},
				{
					text: 'Use the shared notes to move. Before you leave a form, find the note it shares with the next one: the next form is built around it.'
				}
			]
		},
		{
			heading: 'Any chord, any form',
			blocks: [
				{
					text: 'To play a chord in a form, put the form root on the chord root. For C in the E form, find C on string 6 at fret 8, the same as in [[notes-on-the-neck]]. For C in the A form, find C on string 5 at fret 3.'
				},
				{
					text: 'Minor chords have the same five forms, each one built from an open minor shape. The A minor drill plays them: the open Am, then the G form from fret 2, the E form at fret 5, the D form from fret 7 and the C form from fret 9.'
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'Each form gets one bar, strummed down on every beat, and the drill goes through the forms twice. Move to the next form during beat 4. Say the name of the form as you strum it.'
				}
			]
		}
	],
	sources: [SOURCES.barChord, SOURCES.cagedGuide, SOURCES.cagedScales],
	drills: [
		formChanges(
			'five-shapes-of-one-chord/c-up-the-neck',
			'C major up the neck',
			'C, A, G, E and D forms, a bar each. Every chord is C.',
			START_BPM,
			'C',
			C_UP
		),
		formChanges(
			'five-shapes-of-one-chord/c-down-the-neck',
			'C major back down',
			'D, E, G, A and C forms, from fret 10 back to the open C.',
			START_BPM,
			'C',
			[...C_UP].reverse()
		),
		formChanges(
			'five-shapes-of-one-chord/am-up-the-neck',
			'A minor up the neck',
			'A, G, E, D and C forms, from the open Am to fret 9.',
			START_BPM,
			'Am',
			AM_FORMS.map(({ form }) => form)
		),
		formChanges(
			'five-shapes-of-one-chord/c-up-the-neck-faster',
			'C major up the neck, faster',
			'The first drill again. Move on beat 4, so each form lands on beat 1.',
			FASTER_BPM,
			'C',
			C_UP
		)
	]
};

/**
 * The places of a chord form inside a scale position: the form's shape moved by octaves until every note it plays
 * is in the position.
 */
export const formInPosition = (shape: Pick<FormShape, 'frets'>, position: ScalePosition): FretPlace[] => {
	for (const shift of [0, 12, -12, 24]) {
		const places = formPlaces(shape, shift);
		if (places.every((place) => position.places.some((other) => samePlace(place, other)))) return places;
	}
	throw new RangeError(`No octave of the ${position.form} form fits its position`);
};

/** One key's five positions, each with the chord form it sits on. */
const positionsOf = (root: number, scale: ScaleName, quality: ChordQuality) => {
	const forms = chordShapes('guitar', root, quality);
	return scalePositions(TUNINGS.guitar, root, scale).map((position) => {
		const shape = forms.find((one) => one.form === position.form);
		if (!shape) throw new RangeError(`No ${position.form} form for the position`);
		return { position, chord: formInPosition(shape, position) };
	});
};

/** A minor pentatonic in five positions, from the one at fret 5, each on its form of Am. */
export const PENTATONIC_POSITIONS = positionsOf(A, 'minorPentatonic', 'm');
/** G major in five positions, from the one at fret 2, each on its form of G. */
export const MAJOR_POSITIONS = positionsOf(G, 'major', '');

/** A position as dots: roots as squares, the chord form filled and the other scale notes as outlines. */
const positionDots = ({ position, chord }: (typeof PENTATONIC_POSITIONS)[number], root: number): FretDot[] =>
	position.places.map(({ string, fret, note }) => ({
		string,
		fret,
		role:
			pitchClass(note) === root ? 'root' : chord.some((place) => samePlace(place, { string, fret })) ? 'tone' : 'scale',
		label: nameOf(string, fret)
	}));

const placeList = (places: readonly FretPlace[]) =>
	[...places]
		.sort((a, b) => b.string - a.string || a.fret - b.fret)
		.map(({ string, fret }) => `string ${stringNumber(string)} ${fretWords(fret)}`)
		.join(', ');

/** One position on its own board, a fret either side. */
const positionFigure = (
	placed: (typeof PENTATONIC_POSITIONS)[number],
	index: number,
	root: number,
	chordName: string
): FretboardFigure => {
	const { position, chord } = placed;
	return {
		kind: 'fretboard',
		from: position.lowest - 1,
		to: position.highest + 1,
		dots: positionDots(placed, root),
		caption: `Position ${index + 1}, frets ${position.lowest} to ${position.highest}, on the ${position.form} form of ${chordName}.`,
		description: `Position ${index + 1}: ${position.places.length} notes from fret ${position.lowest} to fret ${position.highest}. The ${position.form} form of ${chordName} is filled in, on ${placeList(chord)}. Every ${NOTE_NAMES_SHARP[root]} is a square`
	};
};

/** A position as tab places, lowest note first. */
const tabPlaces = (position: ScalePosition): TabPlace[] =>
	position.places.map(({ string, fret }) => ({ string: stringNumber(string), fret }));

/** Up a line and back down it, the top note played once. */
const upAndDown = <T>(line: readonly T[]): T[] => [...line, ...line.slice(0, -1).reverse()];

/** Eighth notes picked down and up in turn, the last one held to the end of its bar. */
export const eighths = (places: readonly TabPlace[]): TabNote[] => {
	const notes: TabNote[] = places.map((place, i) => ({ ...place, length: 0.5, stroke: i % 2 === 0 ? 'down' : 'up' }));
	const left = (4 - ((places.length * 0.5) % 4)) % 4;
	notes[notes.length - 1] = { ...notes[notes.length - 1], length: 0.5 + left };
	return notes;
};

const positionTab = (id: string, title: string, note: string, bpm: number, notes: readonly TabNote[]): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'tab', instrument: 'guitar', notes }
});

/** Each position up and back down, one after another. */
const eachPosition = (positions: readonly { position: ScalePosition }[]) =>
	positions.flatMap(({ position }) => eighths(upAndDown(tabPlaces(position))));

/**
 * Up through positions 1 to 3, two strings in each: strings 6 and 5 in position 1, 4 and 3 in position 2, 2 and 1
 * in position 3. Each shift goes on up the string it is on, so every note is the next one of the scale.
 */
export const PENTATONIC_CLIMB: TabPlace[] = PENTATONIC_POSITIONS.slice(0, 3)
	.reduce<{ string: number; fret: number; note: number }[]>((line, { position }, i) => {
		const last = line.at(-1)?.note ?? -Infinity;
		const lowest = Math.max(0, 2 * i - 1);
		return [
			...line,
			...position.places.filter((place) => place.string >= lowest && place.string <= 2 * i + 1 && place.note > last)
		];
	}, [])
	.map(({ string, fret }) => ({ string: stringNumber(string), fret }));

const FIRST_THREE_PENTATONIC = eachPosition(PENTATONIC_POSITIONS.slice(0, 3));

export const fivePositionsOfThePentatonic: Lesson = {
	id: 'five-positions-of-the-pentatonic',
	title: 'Five positions of the pentatonic',
	summary: 'A minor pentatonic in five positions up the neck, each on a form of Am, and how two positions join.',
	needs: 'minor-pentatonic',
	sections: [
		{
			blocks: [
				{
					text: 'Playing lesson 7 taught A minor pentatonic at fret 5. That is one of five positions. Together the five cover the neck, and each one is named for the chord form it sits on.',
					cites: [2]
				},
				{
					text: 'A minor pentatonic is A, C, D, E and G. A, C and E are the A minor chord, so every position holds one of the five forms of Am from [[five-shapes-of-one-chord]]. D and G sit around it.',
					cites: [1]
				}
			]
		},
		{
			heading: 'The five positions',
			blocks: [
				{
					text: 'In each figure the A notes are squares, the rest of the chord form is filled and every other note of the scale is an outline. Find the chord form first, then the notes around it.'
				},
				{
					text: 'Position 1 is the one from playing lesson 7. It sits on the E form of Am: the Em shape barred at fret 5.'
				},
				positionFigure(PENTATONIC_POSITIONS[0], 0, A, 'Am'),
				{
					text: 'Position 2 sits on the D form, with its root on string 4 at fret 7. Position 3 sits on the C form, with its root on string 5 at fret 12.'
				},
				positionFigure(PENTATONIC_POSITIONS[1], 1, A, 'Am'),
				positionFigure(PENTATONIC_POSITIONS[2], 2, A, 'Am'),
				{
					text: 'Position 4 sits on the A form at fret 12: the open Am, an octave higher. Position 5 sits on the G form. It is also at frets 2 to 5, twelve frets lower, and from there it joins position 1.'
				},
				positionFigure(PENTATONIC_POSITIONS[3], 3, A, 'Am'),
				positionFigure(PENTATONIC_POSITIONS[4], 4, A, 'Am'),
				{
					text: 'Every position has two notes on each string. Use one finger for each fret, finger 1 on the lowest fret. Position 3 spans five frets: finger 1 takes fret 9 and finger 4 stretches to fret 13 on string 2.'
				}
			]
		},
		{
			heading: 'How two positions join',
			blocks: [
				{
					text: 'Neighboring positions share notes. The top note on each string of position 1 is the bottom note of position 2 on the same string. The same is true of every pair, so the five positions are one pattern cut into overlapping pieces.',
					cites: [3]
				},
				{
					kind: 'fretboard',
					from: 4,
					to: 11,
					dots: [...positionDots(PENTATONIC_POSITIONS[0], A), ...positionDots(PENTATONIC_POSITIONS[1], A)].filter(
						(dot, i, all) => all.findIndex((other) => samePlace(dot, other)) === i
					),
					spans: PENTATONIC_POSITIONS.slice(0, 2).map(({ position }, i) => ({
						from: position.lowest,
						to: position.highest,
						label: `Position ${i + 1}`
					})),
					caption: 'Positions 1 and 2 together. The notes at frets 7 and 8 belong to both.',
					description: `Positions 1 and 2 on one board, frets 5 to 10. They share ${placeList(
						PENTATONIC_POSITIONS[0].position.places.filter((place) =>
							PENTATONIC_POSITIONS[1].position.places.some((other) => samePlace(place, other))
						)
					)}`
				},
				{
					text: 'To move from one position to the next, keep going up a string past the shared note. On string 5, play D and E in position 1, then G at fret 10. The hand is now in position 2.'
				},
				{
					text: 'The climb drill goes up two strings in each position: strings 6 and 5 in position 1, 4 and 3 in position 2, then 2 and 1 in position 3. It shifts on string 5 to G at fret 10 and on string 3 to G at fret 12, then comes back down the same way.'
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'The position drills play each position up and back down in eighth notes, picking down and up in turn. Before each position starts, look at where its chord form is.'
				}
			]
		}
	],
	sources: [SOURCES.pentatonicScale, SOURCES.cagedPentatonic, SOURCES.connectPentatonic],
	drills: [
		positionTab(
			'five-positions-of-the-pentatonic/positions-1-to-3',
			'Positions 1 to 3',
			'Each position up and down, three bars each. Move the hand during the held last note.',
			START_BPM,
			FIRST_THREE_PENTATONIC
		),
		positionTab(
			'five-positions-of-the-pentatonic/positions-4-and-5',
			'Positions 4 and 5',
			'Position 4 from fret 12 on the A form, then position 5 from fret 14 on the G form.',
			START_BPM,
			eachPosition(PENTATONIC_POSITIONS.slice(3))
		),
		positionTab(
			'five-positions-of-the-pentatonic/climb',
			'Climb through positions 1 to 3',
			'Two strings in each position. Shift on string 5 and on string 3, and come back down the same way.',
			START_BPM,
			eighths(upAndDown(PENTATONIC_CLIMB))
		),
		positionTab(
			'five-positions-of-the-pentatonic/positions-1-to-3-faster',
			'Positions 1 to 3, faster',
			'The first drill again. Find each chord form before you play its position.',
			FASTER_BPM,
			FIRST_THREE_PENTATONIC
		)
	]
};

/**
 * Thirds through a position: each note with the note two steps above it. Up the position when `down` is false, and
 * down it, from the top, when it is true.
 */
export const thirds = (position: ScalePosition, down = false): TabPlace[] => {
	const places = tabPlaces(position);
	const pairs = places.slice(0, -2).map((place, i) => [place, places[i + 2]]);
	return down ? pairs.reverse().flatMap(([low, high]) => [high, low]) : pairs.flat();
};

const FIRST_THREE_MAJOR = eachPosition(MAJOR_POSITIONS.slice(0, 3));

export const majorScalePositions: Lesson = {
	id: 'major-scale-positions',
	title: 'Major scale positions',
	summary: 'G major in five positions, each built on a form of the G chord, played in steps and in thirds.',
	needs: 'minor-pentatonic',
	sections: [
		{
			blocks: [
				{
					text: 'The major scale fills the same five places on the neck. Each position holds one form of the major chord, and the other notes of the scale sit around it.',
					cites: [2]
				},
				{
					text: 'A major scale goes up in whole steps and half steps: whole, whole, half, whole, whole, whole, half. From G that gives G, A, B, C, D, E and F♯.',
					cites: [1]
				},
				{
					text: 'Leave out C and F♯, the 4th and the 7th, and what is left is G major pentatonic: G, A, B, D and E. So each major position is a pentatonic position with two notes added.',
					cites: [4]
				},
				{
					text: 'These positions have two or three notes on each string and span four or five frets. There are other ways to finger the scale, such as three notes on every string. This lesson keeps to the five positions, so the chord forms stay in view.',
					cites: [3]
				}
			]
		},
		{
			heading: 'The five positions of G major',
			blocks: [
				{
					text: 'A position does not start on G. It starts on the lowest note of the scale on string 6 inside the position. Position 1 starts on F♯ at fret 2, one fret below the root.',
					cites: [3]
				},
				{
					text: 'Position 1 sits on the E form of G: the E shape barred at fret 3. Position 2 sits on the D form, with its root on string 4 at fret 5.'
				},
				positionFigure(MAJOR_POSITIONS[0], 0, G, 'G'),
				positionFigure(MAJOR_POSITIONS[1], 1, G, 'G'),
				{
					text: 'Position 3 sits on the C form, with its root on string 5 at fret 10. Position 4 sits on the A form, barred at fret 10.'
				},
				positionFigure(MAJOR_POSITIONS[2], 2, G, 'G'),
				positionFigure(MAJOR_POSITIONS[3], 3, G, 'G'),
				{
					text: 'Position 5 sits on the G form: the open G chord, twelve frets higher. Past it, position 1 starts again at fret 14.'
				},
				positionFigure(MAJOR_POSITIONS[4], 4, G, 'G'),
				{
					text: 'Use one finger for each fret, starting with finger 1 on the lowest fret. Where a position spans five frets, finger 1 or finger 4 reaches one fret further.',
					cites: [3]
				},
				{
					text: 'Neighboring positions overlap, as the pentatonic positions do, so one position leads into the next.',
					cites: [3]
				}
			]
		},
		{
			heading: 'Steps and thirds',
			blocks: [
				{ text: 'In steps, play a position from its lowest note to its highest and back down, every note in turn.' },
				{
					text: 'In thirds, skip one note each time: F♯ A, G B, A C, and on up. Each pair is a third. The thirds drill goes up position 1, down position 2, up position 3 and so on, so the hand only moves up the neck.'
				},
				{
					text: 'Pick down and up in turn. Every note gets its own pick stroke, even where two notes in a row are on the same string.'
				}
			]
		}
	],
	sources: [SOURCES.majorScales, SOURCES.cagedScales, SOURCES.majorScalePatterns, SOURCES.pentatonicScale],
	drills: [
		positionTab(
			'major-scale-positions/steps-positions-1-to-3',
			'In steps, positions 1 to 3',
			'Each position up and down. Find its G chord form before you start it.',
			START_BPM,
			FIRST_THREE_MAJOR
		),
		positionTab(
			'major-scale-positions/steps-positions-4-and-5',
			'In steps, positions 4 and 5',
			'Position 4 on the A form at fret 10, then position 5 on the G form from fret 12.',
			START_BPM,
			eachPosition(MAJOR_POSITIONS.slice(3))
		),
		positionTab(
			'major-scale-positions/thirds',
			'In thirds, all five positions',
			'Up position 1, down position 2, and on up the neck. Each pair skips one note.',
			START_BPM,
			MAJOR_POSITIONS.flatMap(({ position }, i) => eighths(thirds(position, i % 2 === 1)))
		),
		positionTab(
			'major-scale-positions/steps-positions-1-to-3-faster',
			'In steps, positions 1 to 3, faster',
			'The first drill again. Keep each finger over its fret.',
			FASTER_BPM,
			FIRST_THREE_MAJOR
		)
	]
};

/** A natural minor in five positions, from the one at fret 5, each on the same frame as the pentatonic. */
export const MINOR_POSITIONS = scalePositions(TUNINGS.guitar, A, 'minor');
/** C major in five positions, from the one at fret 7. */
export const C_MAJOR_POSITIONS = scalePositions(TUNINGS.guitar, C, 'major');

/** The two notes the natural minor adds to the minor pentatonic, as pitch classes: the 2nd and the ♭6th. */
const B_AND_F = [11, 5];

/** A position of A natural minor: the A's as squares, the pentatonic as outlines and the two added notes as triangles. */
export const minorPositionDots = (position: ScalePosition): FretDot[] =>
	position.places.map(({ string, fret, note }) => ({
		string,
		fret,
		role: pitchClass(note) === A ? 'root' : B_AND_F.includes(pitchClass(note)) ? 'added' : 'scale',
		label: nameOf(string, fret)
	}));

/** The same position as C major: every C a square and every other note an outline. */
export const relativeMajorDots = (position: ScalePosition): FretDot[] =>
	position.places.map(({ string, fret, note }) => ({
		string,
		fret,
		role: pitchClass(note) === C ? 'root' : 'scale',
		label: nameOf(string, fret)
	}));

const sameNotes = (a: ScalePosition, b: ScalePosition) =>
	a.places.length === b.places.length &&
	a.places.every((place, i) => place.string === b.places[i].string && (place.fret - b.places[i].fret) % 12 === 0);

/** Each position of A minor with the position of C major that holds the same notes, an octave apart or not. */
export const RELATIVE_POSITIONS = MINOR_POSITIONS.map((minor) => {
	const major = C_MAJOR_POSITIONS.find((one) => sameNotes(one, minor));
	if (!major) throw new RangeError(`No C major position holds A minor's ${minor.form} form position`);
	return { minor, major };
});

/** The notes of a position from the first note of a pitch class to the last, low to high. */
export const rootToRoot = (position: ScalePosition, root: number): TabPlace[] => {
	const first = position.places.findIndex((place) => pitchClass(place.note) === root);
	const last = position.places.findLastIndex((place) => pitchClass(place.note) === root);
	return tabPlaces({ ...position, places: position.places.slice(first, last + 1) });
};

const MINOR_FIRST = MINOR_POSITIONS[0];
const PENTATONIC_THEN_MINOR = [
	...eighths(upAndDown(tabPlaces(PENTATONIC_POSITIONS[0].position))),
	...eighths(upAndDown(tabPlaces(MINOR_FIRST)))
];

export const minorScaleAndRelativeMinor: Lesson = {
	id: 'minor-scale-and-relative-minor',
	title: 'The minor scale and the relative minor',
	summary: 'The natural minor is the minor pentatonic with two more notes. A minor and C major share every position.',
	needs: 'minor-pentatonic',
	sections: [
		{
			blocks: [
				{
					text: 'A natural minor is A, B, C, D, E, F and G. Up from A it goes whole, half, whole, whole, half, whole, whole.',
					cites: [1]
				},
				{
					text: 'The minor pentatonic of playing lesson 7 is the same scale with two notes left out: the 2nd and the ♭6th. In A those are B and F. Put them back and the pentatonic becomes the natural minor.',
					cites: [2]
				}
			]
		},
		{
			heading: 'Two notes in a position you know',
			blocks: [
				{
					text: 'The position at fret 5 keeps every note of the pentatonic. In the figure the A notes are squares, the rest of the pentatonic is outlined and the two added notes are triangles.'
				},
				{
					kind: 'fretboard',
					from: 4,
					to: 10,
					dots: minorPositionDots(MINOR_FIRST),
					caption: 'A natural minor at fret 5. The triangles are B and F, the notes the pentatonic leaves out.',
					description: `A natural minor from fret ${MINOR_FIRST.lowest} to fret ${MINOR_FIRST.highest}: the pentatonic of playing lesson 7 with B and F added. B is on ${placeList(
						MINOR_FIRST.places.filter((place) => pitchClass(place.note) === 11)
					)}. F is on ${placeList(MINOR_FIRST.places.filter((place) => pitchClass(place.note) === 5))}`
				},
				{
					text: 'B is always two frets above an A on the same string, and F one fret above an E. On string 6, B sits at fret 7 between A and C. On string 5, F sits at fret 8, right after E.'
				},
				{
					text: 'Keep one finger for each fret from 5 to 8. The F on string 2 takes finger 2 at fret 6. The B on string 4 is at fret 9, so finger 4 reaches one fret further.'
				},
				{
					text: 'Listen for the two notes. B is a whole step above A, and F only a half step above E. Hold each one for a beat, then let it fall to the note below.'
				}
			]
		},
		{
			heading: 'The relative minor',
			blocks: [
				{
					text: 'A natural minor has the same seven notes as C major. Two keys that share every note are relative keys: A minor is the relative minor of C major, and C major the relative major of A minor.',
					cites: [1, 3]
				},
				{
					text: 'The relative minor starts on the 6th degree of the major scale, three half steps below its root. On one string that is three frets down: C at fret 8 of string 6, A at fret 5.',
					cites: [1, 3]
				},
				{
					kind: 'fretboard',
					from: 4,
					to: 10,
					dots: relativeMajorDots(MINOR_FIRST),
					caption: 'The same position as C major. Now every C is a square.',
					description: `The same notes as the last figure, from fret ${MINOR_FIRST.lowest} to fret ${MINOR_FIRST.highest}, read as C major. The C notes are on ${placeList(
						MINOR_FIRST.places.filter((place) => pitchClass(place.note) === C)
					)}`
				},
				{
					text: `So every position of A minor is a position of C major. Position 1 of A minor, on the E form of Am, holds the same notes as the position on the G form of C. In every pair the form of C comes one step before the form of Am in C, A, G, E, D: ${RELATIVE_POSITIONS.map(
						({ minor, major }) => `${major.form} with ${minor.form}`
					).join(', ')}.`
				},
				{
					text: 'The notes are the same, but the scales are not. What makes the position A minor or C major is the note a line comes home to, and the chord under it. Over Am, rest on A. Over C, rest on C.',
					cites: [2]
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'The first drill plays the pentatonic up and down, then the natural minor in the same place, so you hear the two notes arrive. Each drill picks eighth notes, down and up in turn.'
				},
				{
					text: 'The third drill stays in the position at fret 5. It plays C major from the C on string 6 to the C on string 1 and back, then A minor from A to A. Your hand does not move. Only the note you start and end on changes.'
				}
			]
		}
	],
	sources: [SOURCES.minorScales, SOURCES.minorScalesOnGuitar, SOURCES.relativeKey],
	drills: [
		positionTab(
			'minor-scale-and-relative-minor/pentatonic-then-minor',
			'Pentatonic, then natural minor',
			'The pentatonic at fret 5 up and down, then the natural minor in the same place. Listen for B and F.',
			START_BPM,
			PENTATONIC_THEN_MINOR
		),
		positionTab(
			'minor-scale-and-relative-minor/minor-in-thirds',
			'Natural minor in thirds',
			'Up the position in thirds, then back down. Each pair skips one note.',
			START_BPM,
			[...eighths(thirds(MINOR_FIRST)), ...eighths(thirds(MINOR_FIRST, true))]
		),
		positionTab(
			'minor-scale-and-relative-minor/c-major-then-a-minor',
			'C major, then A minor',
			'One position, two scales. Start and end C major on C, then A minor on A.',
			START_BPM,
			[...eighths(upAndDown(rootToRoot(MINOR_FIRST, C))), ...eighths(upAndDown(rootToRoot(MINOR_FIRST, A)))]
		),
		positionTab(
			'minor-scale-and-relative-minor/pentatonic-then-minor-faster',
			'Pentatonic, then natural minor, faster',
			'The first drill again. Keep finger 4 ready for the B at fret 9.',
			FASTER_BPM,
			PENTATONIC_THEN_MINOR
		)
	]
};

/** How each chord of a major key is laid out when I has its root on one string. */
type KeyLayout = {
	key: number;
	/** The string I is on, by fretboard index: 0 for string 6, 1 for string 5. */
	string: 0 | 1;
};

/** I on string 6, as in G. ii, iii and vii° stay on string 6; IV, V and vi are on string 5. */
export const G_LAYOUT: KeyLayout = { key: G, string: 0 };
/** I on string 5, as in C. ii, iii and vii° stay on string 5; IV, V and vi are on string 6. */
export const C_LAYOUT: KeyLayout = { key: C, string: 1 };

/** The degrees whose root sits on the same string as I. */
const ON_I_STRING = new Set([0, 1, 2, 6]);
/** The CAGED form whose root is on each of strings 6 and 5. */
const FORM_ON: readonly CagedForm[] = ['E', 'A'];

/** One chord of a key as a barre chord: its numeral, symbol, form and where its root is. */
export type KeyChord = {
	degree: number;
	numeral: string;
	symbol: string;
	form: CagedForm;
	root: FretPlace;
	diagram: ChordShape;
};

/** The seven chords of a key, I to vii°, each on string 6 or 5 in the E or A form. */
export const keyChords = ({ key, string }: KeyLayout): KeyChord[] =>
	[0, 1, 2, 3, 4, 5, 6].map((degree) => {
		const chord = diatonicChord(key, 'major', degree);
		const on = ON_I_STRING.has(degree) ? string : 1 - string;
		const form = FORM_ON[on];
		const shape = chordShapes('guitar', chord.root, chord.quality).find((one) => one.form === form);
		if (!shape) throw new RangeError(`No ${form} form for degree ${degree + 1} of ${NOTE_NAMES_SHARP[key]}`);
		const symbol = chordSymbol(chord, NOTE_NAMES_SHARP);
		const fret = shape.frets[on];
		if (fret === null) throw new RangeError(`The ${form} form of ${symbol} leaves its root string out`);
		return {
			degree,
			numeral: romanNumeral(chord, 'major'),
			symbol,
			form,
			root: { string: on, fret },
			diagram: {
				name: symbol,
				frets: shape.frets,
				fingers: shape.fingers,
				...(shape.barre ? { barre: shape.barre } : {}),
				...(shape.base > 1 ? { base: shape.base } : {})
			}
		};
	});

export const G_CHORDS = keyChords(G_LAYOUT);
export const C_CHORDS = keyChords(C_LAYOUT);

/** The roots of a key's seven chords, each labeled by numeral: I a square, the major chords filled, the rest outlined. */
const rootsFigure = (chords: readonly KeyChord[], keyName: string, caption: string): FretboardFigure => {
	const frets = chords.map((chord) => chord.root.fret);
	return {
		kind: 'fretboard',
		from: Math.max(0, Math.min(...frets) - 1),
		to: Math.max(...frets) + 1,
		dots: chords.map(({ degree, numeral, root }) => ({
			...root,
			role: degree === 0 ? 'root' : numeral === numeral.toUpperCase() ? 'tone' : 'scale',
			label: numeral
		})),
		caption,
		description: `The roots of the seven chords of ${keyName} major. I is a square, the major chords IV and V are filled, and the minor and diminished chords are outlined. ${[
			0, 1
		]
			.map(
				(string) =>
					`String ${stringNumber(string)}: ${chords
						.filter((chord) => chord.root.string === string)
						.sort((a, b) => a.root.fret - b.root.fret)
						.map(({ numeral, symbol, root }) => `${numeral} (${symbol}) at fret ${root.fret}`)
						.join(', ')}`
			)
			.join('. ')}`
	};
};

const describeChords = (chords: readonly KeyChord[]) =>
	chords
		.map(
			({ numeral, symbol, form, root }) =>
				`${symbol}, ${numeral}: ${form} form, root on string ${stringNumber(root.string)} at fret ${root.fret}`
		)
		.join('. ');

/** A chord changes drill through a key's chords in an order of degrees, one chord a bar, strummed on each beat. */
const keyChanges = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	chords: readonly KeyChord[],
	order: readonly number[]
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: {
		type: 'changes',
		chords: order.map((degree) => ({ chord: chords[degree].symbol, form: chords[degree].form })),
		strum: 'onTheBeat'
	}
});

export const sevenChordsUpTheNeck: Lesson = {
	id: 'seven-chords-up-the-neck',
	title: 'The seven chords of a key, up the neck',
	summary: 'The chords of a major key as barre chords on strings 6 and 5, and where IV and V sit next to I.',
	needs: 'barre-chords',
	sections: [
		{
			blocks: [
				{
					text: 'A major key has seven chords, one on each note of its scale. I, IV and V are major, ii, iii and vi are minor, and vii° is diminished. Why is in the keys lesson [[chords-in-a-key]]. This lesson finds all seven on the neck.',
					cites: [1, 2]
				},
				{
					text: '[[chords-in-a-key-on-guitar]] played four of them as open chords. Barre chords from playing lesson 10 reach all seven, and the same pattern of frets works in every key.'
				}
			]
		},
		{
			heading: 'I on string 6',
			blocks: [
				{
					text: 'Put the root of I on string 6. The roots of ii and iii are two and four frets up the same string. Cross to string 5 at the same three frets and you have IV, V and vi.',
					cites: [3]
				},
				rootsFigure(
					G_CHORDS,
					'G',
					'The roots of the seven chords of G. Move the whole pattern up two frets and it is the key of A.'
				),
				{
					text: 'In G that is G, Am and Bm at frets 3, 5 and 7 on string 6, then C, D and Em at frets 3, 5 and 7 on string 5. vii°, F♯°, is one fret below I on string 6.'
				},
				{
					text: 'Each root takes a barre shape. A chord with its root on string 6 is in the E form, and one with its root on string 5 in the A form, major or minor as its numeral says. The diminished chord is the E form of a diminished triad on the four low strings.',
					cites: [2, 4]
				},
				{
					kind: 'chords',
					chords: G_CHORDS.map((chord) => chord.diagram),
					note: 'I to vii° in G. The number beside a diagram is the fret it starts at.',
					caption: 'The seven chords of G major as barre chords on strings 6 and 5.',
					description: `Seven chord diagrams. ${describeChords(G_CHORDS)}`
				}
			]
		},
		{
			heading: 'I on string 5',
			blocks: [
				{
					text: 'Put the root of I on string 5 instead, and the pattern turns over. ii and iii are still two and four frets up the same string. IV, V and vi move to string 6: IV two frets below I, V at the same fret, vi two frets above.'
				},
				rootsFigure(C_CHORDS, 'C', 'The roots of the seven chords of C, with I on string 5 at fret 3.'),
				{
					text: 'In C that is C, Dm and Em at frets 3, 5 and 7 on string 5, then F, G and Am at frets 1, 3 and 5 on string 6. vii°, B°, is again one fret below I, on string 5, in the A form.'
				},
				{ text: 'Learn both layouts. With two of them, every key has a place for its chords low on the neck.' }
			]
		},
		{
			heading: 'IV and V beside I',
			blocks: [
				{
					text: 'In both layouts, IV and V are on the next string over, within two frets of I. The hand reaches I, IV and V without moving more than two frets.',
					cites: [3]
				},
				{
					text: 'Around the circle is the other order from the keys lesson: I, IV, vii°, iii, vi, ii, V and back to I. Each root is a fourth above the last, except C to F♯ in G, which is a half step wider.'
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'One chord a bar, strummed down on every beat, and each drill goes through its chords twice. Say each numeral as you strum it, not the chord name.'
				}
			]
		}
	],
	sources: [SOURCES.romanNumeralAnalysis, SOURCES.majorScaleChords, SOURCES.fretboardProgressions, SOURCES.barChord],
	drills: [
		keyChanges(
			'seven-chords-up-the-neck/up-the-scale-in-g',
			'Up the scale in G',
			'I to vii° and back to I. I, ii and iii climb string 6, then IV, V and vi cross to string 5.',
			START_BPM,
			G_CHORDS,
			CHORD_ORDERS.up
		),
		keyChanges(
			'seven-chords-up-the-neck/up-the-scale-in-c',
			'Up the scale in C',
			'I on string 5 at fret 3. IV, V and vi are on string 6 at frets 1, 3 and 5.',
			START_BPM,
			C_CHORDS,
			CHORD_ORDERS.up
		),
		keyChanges(
			'seven-chords-up-the-neck/around-the-circle-in-g',
			'Around the circle in G',
			'G, C, F♯°, Bm, Em, Am, D, G. Each root is a fourth above the last.',
			START_BPM,
			G_CHORDS,
			CHORD_ORDERS.circle
		),
		keyChanges(
			'seven-chords-up-the-neck/up-the-scale-in-g-faster',
			'Up the scale in G, faster',
			'The first drill again. Move during beat 4, so each chord lands on beat 1.',
			FASTER_BPM,
			G_CHORDS,
			CHORD_ORDERS.up
		)
	]
};

/** Strings 3, 2 and 1, by fretboard index, lowest first. */
const TOP_THREE = [3, 4, 5] as const;
/** The highest fret a triad shape of lesson 10 reaches, so every shape fits on a neck with a cutaway or without. */
const TRIAD_FRETS = 15;

/** How lesson 10 names each triad shape: by the chord note on string 1. */
export const TOP_NAMES: Readonly<Record<TriadTop, string>> = {
	root: 'Root on top',
	third: 'Third on top',
	fifth: 'Fifth on top'
};

const octaveMove = (shape: TriadShape, frets: number): TriadShape => ({
	...shape,
	places: shape.places.map((place) => ({ ...place, fret: place.fret + frets, note: place.note + frets })),
	lowest: shape.lowest + frets,
	highest: shape.highest + frets
});

/** Every close shape of a triad on strings 3, 2 and 1, from the nut to fret 15, lowest on the neck first. */
export const triadPlaces = (root: number, quality: ChordQuality): TriadShape[] =>
	triadShapes(TUNINGS.guitar, root, quality, TOP_THREE)
		.flatMap((shape) => [octaveMove(shape, -12), shape, octaveMove(shape, 12)])
		.filter((shape) => shape.lowest >= 0 && shape.highest <= TRIAD_FRETS)
		.sort((a, b) => a.lowest - b.lowest || a.highest - b.highest);

/** How many frets the fingers move in all, string by string, from one triad shape to another. */
export const fretsMoved = (from: TriadShape, to: TriadShape) =>
	from.places.reduce((sum, place, i) => sum + Math.abs(place.fret - to.places[i].fret), 0);

/** The shape of a chord closest to one held: the fewest frets moved in all, and the lower shape when two tie. */
export const closestShape = (from: TriadShape, chord: Pick<Chord, 'root' | 'quality'>): TriadShape =>
	triadPlaces(chord.root, chord.quality).reduce((best, shape) =>
		fretsMoved(from, shape) < fretsMoved(from, best) ? shape : best
	);

/** G major's three shapes on the top three strings: root, third and fifth on top, up the neck. */
export const G_TRIADS = triadPlaces(G, '');

/** One chord of a progression on the top three strings. */
export type TriadChord = { numeral: string; symbol: string; shape: TriadShape };

/** A progression in G, starting from G with the third on top, each next chord in the shape closest to the last. */
export const closeMoves = (name: ProgressionName): TriadChord[] => {
	const start = G_TRIADS.find((shape) => shape.top === 'third');
	if (!start) throw new RangeError('G has no shape with the third on top');
	return progressionChords(G, 'major', name).reduce<TriadChord[]>((line, chord) => {
		const last = line.at(-1);
		const shape = last ? closestShape(last.shape, chord) : start;
		return [...line, { numeral: romanNumeral(chord, 'major'), symbol: chordSymbol(chord, NOTE_NAMES_SHARP), shape }];
	}, []);
};

export const ONE_FOUR_FIVE = closeMoves('1451');
export const ONE_FIVE_SIX_FOUR = closeMoves('1564');

/** What each note of a triad shape is to the chord whose root is given. */
const triadTone = (note: number, root: number): ChordTone => {
	const tone = TONE_OF_INTERVAL[pitchClass(note - root)];
	if (!tone) throw new RangeError(`${NOTE_NAMES_SHARP[pitchClass(note)]} is not in the triad`);
	return tone;
};

const fretList = (shape: TriadShape) => shape.places.map((place) => place.fret).join(', ');

/** The three shapes of G on one board, each note labeled root, third or fifth and each shape bracketed by its name. */
const gTriadsFigure = (): FretboardFigure => ({
	kind: 'fretboard',
	from: Math.min(...G_TRIADS.map((shape) => shape.lowest)) - 1,
	to: Math.max(...G_TRIADS.map((shape) => shape.highest)) + 1,
	dots: G_TRIADS.flatMap((shape) =>
		shape.places.map(({ string, fret, note }) => {
			const tone = triadTone(note, G);
			return { string, fret, role: tone === 'root' ? 'root' : 'tone', label: TONE_LABELS[tone] } satisfies FretDot;
		})
	),
	spans: G_TRIADS.map((shape) => ({ from: shape.lowest, to: shape.highest, label: TOP_NAMES[shape.top] })),
	caption: 'G on strings 3, 2 and 1, three times up the neck. Each shape is named by its note on string 1.',
	description: `The three shapes of G major on strings 3, 2 and 1. ${G_TRIADS.map(
		(shape) =>
			`${TOP_NAMES[shape.top]}, frets ${fretList(shape)}: ${shape.places
				.map(
					({ string, fret, note }) =>
						`string ${stringNumber(string)} ${nameOf(string, fret)}, the ${triadTone(note, G)}`
				)
				.join(', ')}`
	).join('. ')}`
});

/** A progression's chords and shapes as a table, with what each shape keeps from the chord before it. */
const movesTable = (chords: readonly TriadChord[], caption: string): Figure => ({
	kind: 'table',
	caption,
	head: ['Chord', 'Frets on strings 3, 2, 1', 'On top', 'Frets moved'],
	rows: chords.map(({ numeral, symbol, shape }, i) => [
		`${numeral}, ${symbol}`,
		fretList(shape),
		TOP_NAMES[shape.top].replace(' on top', ''),
		i === 0 ? 'Start' : String(fretsMoved(chords[i - 1].shape, shape))
	])
});

/** The three strings of a triad shape struck together with one down stroke, for `length` beats. */
const strike = (shape: TriadShape, length: number): TabNote => {
	const [low, ...rest] = shape.places;
	return {
		string: stringNumber(low.string),
		fret: low.fret,
		length,
		stroke: 'down',
		with: rest.map(({ string, fret }) => ({ string: stringNumber(string), fret }))
	};
};

/** One bar for a shape: its three notes picked down from string 3, then all three struck on beat 4. */
const pickThenStrike = (shape: TriadShape): TabNote[] => [
	...shape.places.map(({ string, fret }): TabNote => ({ string: stringNumber(string), fret, stroke: 'down' })),
	strike(shape, 1)
];

/** G in its three shapes up the neck and back to the middle one, one bar each. */
const G_IN_THREE_PLACES = [0, 1, 2, 1].flatMap((i) => pickThenStrike(G_TRIADS[i]));

/** A progression twice through, one chord a bar, struck on beats 1 and 3. */
const struckTwice = (chords: readonly TriadChord[]): TabNote[] =>
	[...chords, ...chords].flatMap(({ shape }) => [strike(shape, 2), strike(shape, 2)]);

const shapeOf = (top: TriadTop) => {
	const shape = G_TRIADS.find((one) => one.top === top);
	if (!shape) throw new RangeError(`G has no shape with the ${top} on top`);
	return shape;
};

export const triadsOnTheTopThreeStrings: Lesson = {
	id: 'triads-on-the-top-three-strings',
	title: 'Triads on the top three strings',
	summary: 'Three shapes of each triad on strings 3, 2 and 1, and moving to the closest shape of the next chord.',
	needs: 'barre-chords',
	sections: [
		{
			blocks: [
				{
					text: 'A triad is three notes: root, third and fifth. [[how-a-chord-is-built]] found them inside open chords, where most notes ring twice. On strings 3, 2 and 1 each note sounds once, so a triad there is a small shape that fits over a band or another guitar.',
					cites: [1, 4]
				},
				{
					text: 'The three notes can be stacked in three orders. With the root at the bottom the triad is in root position, with the third at the bottom it is in first inversion, and with the fifth at the bottom in second inversion.',
					cites: [1, 2]
				},
				{
					text: 'This lesson names each shape by the note on top, on string 1: root on top, third on top or fifth on top. The top note is the one a listener hears first, and the one to follow when chords change.'
				}
			]
		},
		{
			heading: 'Three shapes of G',
			blocks: [
				{
					text: `Root on top: frets ${fretList(shapeOf('root'))}. B, the third, is on string 3, D on string 2 and G on string 1. It is the top of the E form barre chord at fret 3.`,
					cites: [4]
				},
				{
					text: `Third on top: frets ${fretList(shapeOf('third'))}. D is on string 3, G on string 2 and B on string 1. It is the open D chord shape moved up, the top of the D form of G.`,
					cites: [4]
				},
				{
					text: `Fifth on top: frets ${fretList(shapeOf('fifth'))}. G, B and D, in root position, with D on string 1. It is the top of the A form at fret 10.`
				},
				gTriadsFigure(),
				{
					text: 'The order goes root, third, fifth on top as you climb, then starts again 12 frets higher. Each shape shares its top note with the next shape’s middle string, so you can find one from the other. [[five-shapes-of-one-chord]] showed the same chord in five barre forms; these are their top three strings.'
				},
				{
					text: 'Every major triad has these three shapes in the same order. For a minor triad, find the 3 in each shape and lower it one fret.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Moving to the closest shape',
			blocks: [
				{
					text: 'To change chords, keep any note the next chord shares and move the other fingers to its nearest notes. Each finger then moves a fret or two at most, and the top note moves by a step instead of a leap.',
					cites: [3]
				},
				{
					text: 'Count the frets the three fingers move in all and pick the shape with the fewest. When two shapes are just as close, this lesson takes the lower one.'
				},
				movesTable(
					ONE_FOUR_FIVE,
					'I IV V I in G on strings 3, 2 and 1, each chord in the shape closest to the one before.'
				),
				{
					text: 'G to C keeps G on string 2. C to D shares no note, so each finger steps up or down. D back to G keeps D on string 3, and you are home on the shape you started from.'
				},
				movesTable(ONE_FIVE_SIX_FOUR, 'I V vi IV in G, each chord in the shape closest to the one before.'),
				{
					text: 'Em to C moves one finger one fret: B to C on string 1. Em is a minor triad, so it is the same three shapes with the third one fret lower.'
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'The first drill picks each shape of G one string at a time, down from string 3, then strikes all three on beat 4. Say the name of the shape before you play it. Rest the side of your picking hand on strings 6 to 4 so they do not ring.'
				},
				{
					text: 'The progression drills strike each chord on beats 1 and 3 and go through twice. Move during beat 4, and keep a finger down when the next chord keeps its note.'
				}
			]
		}
	],
	sources: [SOURCES.triads, SOURCES.inversion, SOURCES.voiceLeading, SOURCES.whyTriads],
	drills: [
		positionTab(
			'triads-on-the-top-three-strings/g-in-three-places',
			'G in three places',
			'Root on top at fret 3, third on top at fret 7, fifth on top at fret 10, then back to fret 7.',
			START_BPM,
			G_IN_THREE_PLACES
		),
		positionTab(
			'triads-on-the-top-three-strings/one-four-five',
			'I IV V I, close moves',
			'G, C, D, G. C keeps G on string 2, and D back to G keeps D on string 3.',
			START_BPM,
			struckTwice(ONE_FOUR_FIVE)
		),
		positionTab(
			'triads-on-the-top-three-strings/one-five-six-four',
			'I V vi IV, close moves',
			'G, D, Em, C. From Em to C only string 1 moves, one fret.',
			START_BPM,
			struckTwice(ONE_FIVE_SIX_FOUR)
		),
		positionTab(
			'triads-on-the-top-three-strings/g-in-three-places-faster',
			'G in three places, faster',
			'The first drill again. Name each shape by its top note as you reach it.',
			FASTER_BPM,
			G_IN_THREE_PLACES
		)
	]
};

/** G major in thirds on strings 2 and 1, from the G at fret 8 of string 2. */
export const G_THIRDS = scaleInPairs(TUNINGS.guitar, G, 'major', 'thirds', [4, 5]);
/** G major in sixths on strings 3 and 1, from the open G and E strings. */
export const G_SIXTHS = scaleInPairs(TUNINGS.guitar, G, 'major', 'sixths', [3, 5]);

/** A scale's pairs with the first one again an octave up, so a run ends on the root. */
export const toTheOctave = (pairs: readonly IntervalPair[]): IntervalPair[] => {
	const [first] = pairs;
	const up = (place: IntervalPair['lower']) => ({ ...place, fret: place.fret + 12, note: place.note + 12 });
	return [...pairs, { ...first, lower: up(first.lower), upper: up(first.upper) }];
};

/** Both notes of a pair struck together, down, for `length` beats. */
const pairNote = ({ lower, upper }: IntervalPair, length: number): TabNote => ({
	string: stringNumber(lower.string),
	fret: lower.fret,
	length,
	stroke: 'down',
	with: [{ string: stringNumber(upper.string), fret: upper.fret }]
});

/** Up a scale's pairs to the octave and back down, one pair a beat, the last one held for two. */
export const pairsTogether = (pairs: readonly IntervalPair[]): TabNote[] => {
	const line = upAndDown(toTheOctave(pairs));
	return line.map((pair, i) => pairNote(pair, i === line.length - 1 ? 2 : 1));
};

/** The same run one note at a time, the lower note then the upper, in eighth notes. */
export const pairsBroken = (pairs: readonly IntervalPair[]): TabNote[] =>
	eighths(
		upAndDown(toTheOctave(pairs)).flatMap(({ lower, upper }) =>
			[lower, upper].map(({ string, fret }) => ({ string: stringNumber(string), fret }))
		)
	);

const capitalized = (word: string) => word[0].toUpperCase() + word.slice(1);
const pairNames = ({ lower, upper }: IntervalPair) =>
	`${nameOf(lower.string, lower.fret)} and ${nameOf(upper.string, upper.fret)}`;

/** The chords of G major, I to vii°, by numeral and symbol. */
const G_KEY_CHORDS = [0, 1, 2, 3, 4, 5, 6].map((degree) => {
	const chord = diatonicChord(G, 'major', degree);
	return `${romanNumeral(chord, 'major')}, ${chordSymbol(chord, NOTE_NAMES_SHARP)}`;
});

/** Every pair of a scale on the neck: G's as squares, the other notes outlined, each labeled with its name. */
const pairsFigure = (pairs: readonly IntervalPair[], caption: string, words: string): FretboardFigure => {
	const places = pairs.flatMap(({ lower, upper }) => [lower, upper]);
	const frets = places.map((place) => place.fret);
	return {
		kind: 'fretboard',
		from: Math.max(0, Math.min(...frets) - 1),
		to: Math.max(...frets) + 1,
		dots: places.map(({ string, fret, note }) => ({
			string,
			fret,
			role: pitchClass(note) === G ? 'root' : 'scale',
			label: nameOf(string, fret)
		})),
		caption,
		description: `${words} ${pairs
			.map((pair) => `${pairNames(pair)}: frets ${pair.lower.fret} and ${pair.upper.fret}`)
			.join('. ')}`
	};
};

const SIXTHS_TOGETHER = pairsTogether(G_SIXTHS);
const THIRDS_TOGETHER = pairsTogether(G_THIRDS);

export const thirdsAndSixths: Lesson = {
	id: 'thirds-and-sixths',
	title: 'Thirds and sixths along a string pair',
	summary: 'The major scale in two-note shapes, and which thirds and sixths are major and which minor.',
	needs: 'minor-pentatonic',
	sections: [
		{
			blocks: [
				{
					text: 'Two notes of a scale played together are the smallest harmony there is. A third is a note and the scale note two steps above it, such as G and B. A major third is four half steps wide and a minor third three.',
					cites: [1, 4]
				},
				{
					text: '[[intervals-on-the-neck]] found thirds from any note. This lesson keeps to the notes of one key, G major, and plays the whole scale in thirds along one pair of strings.',
					cites: [4]
				}
			]
		},
		{
			heading: 'G major in thirds on strings 2 and 1',
			blocks: [
				{
					text: 'Put each note of G major on string 2 and the note two scale steps up on string 1. String 1 is a fourth above string 2, so the upper note sits one or two frets lower than the lower note.',
					cites: [3]
				},
				{
					kind: 'table',
					caption: 'G major in thirds on strings 2 and 1, and the chord built on each note of the scale.',
					head: ['Notes', 'Fret on string 2', 'Fret on string 1', 'Third', 'Chord on the lower note'],
					rows: G_THIRDS.map((pair, i) => [
						pairNames(pair),
						String(pair.lower.fret),
						String(pair.upper.fret),
						capitalized(pair.quality),
						G_KEY_CHORDS[i]
					])
				},
				{
					text: 'A scale in thirds runs major, minor, minor, major, major, minor, minor. That is the same order as the chords of the key, I, ii, iii, IV, V, vi and vii°, because each third is the bottom of the chord built on its lower note. vii° is diminished, but its lower third is minor.',
					cites: [3]
				},
				{
					text: 'On strings 2 and 1 a major third is the upper note one fret lower, and a minor third two frets lower.',
					cites: [3]
				},
				{
					text: 'Fret the upper note with finger 1 and the lower with finger 2 for a major third, or finger 3 for a minor one. Keep the same two fingers and slide the pair up the neck.'
				},
				pairsFigure(
					G_THIRDS.slice(0, 5),
					'The first five thirds of G major on strings 2 and 1, from G and B to D and F♯. The G is a square.',
					'G major in thirds, string 2 with string 1, low to high, as far as D and F♯.'
				),
				{
					text: 'The same shapes work on strings 4 and 3, 5 and 4 and 6 and 5. On strings 3 and 2 each shape sits one fret higher on string 2, because the G and B strings are a major third apart, not a fourth.',
					cites: [3, 4]
				}
			]
		},
		{
			heading: 'Sixths: thirds turned over',
			blocks: [
				{
					text: 'Move the upper note of a third down an octave and it lands under the lower note. The two notes are now a sixth apart. A major third turns into a minor sixth, and a minor third into a major sixth.',
					cites: [1, 2]
				},
				{
					text: 'Sixths sit well on strings 3 and 1, with string 2 between them. String 1 is a major sixth above string 3, so a major sixth is two notes at the same fret and a minor sixth has the upper note one fret lower.',
					cites: [3]
				},
				{
					kind: 'table',
					caption: 'G major in sixths on strings 3 and 1.',
					head: ['Notes', 'Fret on string 3', 'Fret on string 1', 'Sixth'],
					rows: G_SIXTHS.map((pair) => [
						pairNames(pair),
						String(pair.lower.fret),
						String(pair.upper.fret),
						capitalized(pair.quality)
					])
				},
				pairsFigure(
					toTheOctave(G_SIXTHS),
					'G major in sixths on strings 3 and 1, from the open strings to fret 12.',
					'G major in sixths, string 3 with string 1, low to high.'
				),
				{
					text: 'String 2 must stay silent. Let the finger on string 3 lean over and touch string 2, then strike all three strings with one down stroke: only the two fretted notes sound.',
					cites: [3]
				},
				{
					text: 'The first pair is the open G and E strings, with no finger on string 3. Lay finger 1 lightly across string 2 to mute it.'
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'Each drill goes up the scale to the octave and back down, one pair a beat. Strike both notes with one down stroke, and say major or minor for each pair as you play it.'
				},
				{
					text: 'The second drill picks the same thirds one note at a time, lower then upper, down and up in turn. Keep both fingers down for the whole pair.'
				}
			]
		}
	],
	sources: [SOURCES.intervals, SOURCES.inversion, SOURCES.thirdsAndSixths, SOURCES.diatonicThirds],
	drills: [
		positionTab(
			'thirds-and-sixths/thirds-on-strings-2-and-1',
			'Thirds on strings 2 and 1',
			'G major from fret 8 to fret 20 and back. Major thirds are one fret apart, minor thirds two.',
			START_BPM,
			THIRDS_TOGETHER
		),
		positionTab(
			'thirds-and-sixths/thirds-one-note-at-a-time',
			'Thirds, one note at a time',
			'The same pairs as eighth notes, string 2 then string 1, picked down and up.',
			START_BPM,
			pairsBroken(G_THIRDS)
		),
		positionTab(
			'thirds-and-sixths/sixths-on-strings-3-and-1',
			'Sixths on strings 3 and 1',
			'From the open G and E strings to fret 12 and back. Mute string 2 with the finger on string 3.',
			START_BPM,
			SIXTHS_TOGETHER
		),
		positionTab(
			'thirds-and-sixths/thirds-on-strings-2-and-1-faster',
			'Thirds on strings 2 and 1, faster',
			'The first drill again. Slide the pair, and keep the same two fingers on it.',
			FASTER_BPM,
			THIRDS_TOGETHER
		)
	]
};
