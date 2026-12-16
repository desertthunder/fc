import type { FindInterval, FindNote, StrumPatternName, TabNote } from '@fc/drills';
import {
	intervalShape,
	noteAt,
	NOTE_NAMES_SHARP,
	parseChordSymbol,
	pitchClass,
	type ProgressionName,
	TUNINGS
} from '@fc/theory';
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
