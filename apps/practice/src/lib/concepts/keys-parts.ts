import type { ChordOrderName, PatternName, ScaleName } from '@fc/theory';
import type { ExampleStep, KeyboardNote, LessonDrill } from './content';
import type { Part } from './types';

/** Every keys drill of these parts starts here, as the guitar drills of the same concepts do. */
const START_BPM = 60;

const C = 0;
const A = 9;

const scaleDrill = (
	id: string,
	title: string,
	note: string,
	key: number,
	scale: ScaleName,
	pattern: PatternName
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm: START_BPM,
	settings: { type: 'scale', key, scale, pattern }
});

const chordsDrill = (
	id: string,
	title: string,
	note: string,
	key: number,
	scale: ScaleName,
	order: ChordOrderName | readonly number[],
	voicing: 'root' | 'led'
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm: START_BPM,
	settings: { type: 'chords', key, scale, order, voicing }
});

/** Chords or notes of two beats each. */
const twoBeats = (chords: readonly (readonly number[])[]): ExampleStep[] =>
	chords.map((notes) => ({ beats: 2, notes }));

const NATURAL_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NATURAL_STEPS = [0, 2, 4, 5, 7, 9, 11];

/** The white keys from C3 to C5, each named, with middle C said as such. */
const WHITE_KEYS: readonly KeyboardNote[] = [3, 4].flatMap((octave) =>
	NATURAL_STEPS.map((step, i) => {
		const midi = 12 * (octave + 1) + step;
		return { midi, name: NATURAL_NAMES[i], ...(midi === 60 ? { says: 'middle C' } : {}) };
	})
);

export const NOTE_NAMES_KEYS: Part = {
	sections: [
		{
			blocks: [
				{
					text: 'The white keys are the seven natural notes. The black keys sit in groups of two and three, and those groups show where you are. C is the white key just left of each group of two. F is the white key just left of each group of three.',
					cites: [4]
				},
				{
					kind: 'keyboard',
					from: 48,
					to: 72,
					notes: [...WHITE_KEYS, { midi: 72, name: 'C' }],
					caption:
						'The white keys from C3 to C5. C is left of each group of two black keys, F left of each group of three.',
					description:
						'Two octaves of keys from C3 to C5 with every white key named: C, D, E, F, G, A, B, then C, D, E, F, G, A, B and C. Middle C is the C in the middle'
				},
				{
					text: 'There is no black key between E and F or between B and C. Those are the two half steps between neighbors. Every other pair of white keys has a black key between them.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Middle C and octaves',
			blocks: [
				{
					text: 'Middle C is the C nearest the middle of the keyboard, written C4. The next C up is C5 and the one below it C3. From one C to the next is an octave, and the same pattern of white and black keys starts again.',
					cites: [4]
				},
				{
					kind: 'example',
					title: 'C in three octaves',
					detail: 'C3, middle C and C5',
					steps: twoBeats([[48], [60], [72]])
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'The first drill plays C major up two octaves from C3 and back down, on white keys only. Say each name as you play it, and say "middle C" as you pass it.'
				},
				{
					text: 'The second plays A minor, also on white keys only. Find A from the group of three black keys: F is the white key left of it, then G, then A.'
				}
			]
		}
	],
	drills: [
		scaleDrill(
			'notes-on-keys/c-major-two-octaves',
			'White keys from C3',
			'C major up and down two octaves. Say each name as you play it.',
			C,
			'major',
			'upDown2'
		),
		scaleDrill(
			'notes-on-keys/white-keys-from-a',
			'White keys from A',
			'A minor up and down one octave. Find A as the third white key from F.',
			A,
			'minor',
			'upDown1'
		)
	]
};

/** The five intervals of the concept, counted up from middle C. */
const FROM_C: readonly { name: string; key: string; semitones: number }[] = [
	{ name: 'minor third', key: 'E♭', semitones: 3 },
	{ name: 'major third', key: 'E', semitones: 4 },
	{ name: 'fourth', key: 'F', semitones: 5 },
	{ name: 'fifth', key: 'G', semitones: 7 },
	{ name: 'octave', key: 'C', semitones: 12 }
];

export const INTERVALS_KEYS: Part = {
	sections: [
		{
			blocks: [
				{
					text: 'On the keyboard the very next key, black or white, is one half step higher. To count an interval, start on the lower key and count every key up to the higher one, black keys too.'
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true },
						...FROM_C.map(({ name, key, semitones }) => ({
							midi: 60 + semitones,
							name: key,
							says: `${semitones} half steps up, a ${name}`
						}))
					],
					caption: 'From C: E♭ is a minor third, E a major third, F a fourth, G a fifth and the next C an octave.',
					description: `One octave from middle C, with C marked as the start. ${FROM_C.map(
						({ name, key, semitones }) => `${key} is ${semitones} keys up, a ${name}`
					).join('. ')}`
				},
				{
					kind: 'example',
					title: 'Five intervals from C',
					detail: 'C, then each note above it, then both together',
					steps: FROM_C.flatMap(({ semitones }) => [
						{ beats: 1, notes: [60] },
						{ beats: 1, notes: [60 + semitones] },
						{ beats: 2, notes: [60, 60 + semitones] }
					])
				}
			]
		},
		{
			heading: 'Thirds in a scale',
			blocks: [
				{
					text: 'In C major the thirds are not all the same size. C to E is four half steps, a major third. D to F is three, a minor third, because it passes the half step from E to F.'
				},
				{
					kind: 'example',
					title: 'C to E, then D to F',
					detail: 'A major third, then a minor third',
					steps: twoBeats([
						[60, 64],
						[62, 65]
					])
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'The first drill plays C major in thirds: C E, D F, E G and on up. Count the half steps of each third and say major or minor. The second plays 1, 3, 5, 3 from each note of the C major chord: a third, then a fifth above the first note.'
				}
			]
		}
	],
	drills: [
		scaleDrill(
			'intervals-on-keys/thirds-in-c',
			'Thirds in C major',
			'C E, D F, E G and on up. Say major or minor for each third.',
			C,
			'major',
			'thirds'
		),
		scaleDrill(
			'intervals-on-keys/one-three-five-in-c',
			'1, 3, 5, 3 in C major',
			'From C the second note is a third up and the third a fifth up.',
			C,
			'major',
			'sequenceUpThirds'
		)
	]
};

const C_MAJOR: readonly number[] = [60, 64, 67];
const C_MINOR: readonly number[] = [60, 63, 67];

const triadKeys = (third: string, thirdMidi: number): KeyboardNote[] => [
	{ midi: 60, name: 'C', root: true },
	{ midi: thirdMidi, name: third, says: 'the third' },
	{ midi: 67, name: 'G', says: 'the fifth' }
];

export const TRIADS_KEYS: Part = {
	sections: [
		{
			blocks: [
				{
					text: 'On the keyboard a triad in root position is three keys with one white key skipped between each: C, E and G. Play it with the thumb on the root, the middle finger on the third and the little finger on the fifth.'
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: triadKeys('E', 64),
					caption: 'C major: C, E and G. E is four keys above C.',
					description:
						'One octave from middle C. C is the root, E four keys up is the third and G seven keys up is the fifth'
				},
				{
					text: 'Move the third down one key, from E to E♭, and the chord is C minor. The root and the fifth stay where they are.',
					cites: [1]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: triadKeys('E♭', 63),
					caption: 'C minor: C, E♭ and G. The third is now three keys above C, on a black key.',
					description:
						'One octave from middle C. C is the root, the black key E♭ three keys up is the third and G seven keys up is the fifth'
				},
				{
					kind: 'example',
					title: 'C major, then C minor',
					detail: 'Only the middle note moves',
					steps: twoBeats([C_MAJOR, C_MINOR, C_MAJOR, C_MINOR])
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'The first drill plays C, F, G and C, all major, each in root position. The second plays Am, Dm, Em and Am, all minor. Keep the same hand shape for every chord and move the whole hand to each new root.'
				}
			]
		}
	],
	drills: [
		chordsDrill(
			'triads-on-keys/major-in-c',
			'Major triads in C',
			'C, F, G and C in root position. Thumb on the root.',
			C,
			'major',
			[0, 3, 4, 0],
			'root'
		),
		chordsDrill(
			'triads-on-keys/minor-in-a',
			'Minor triads in A minor',
			'Am, Dm, Em and Am in root position. Each third is three keys above its root.',
			A,
			'minor',
			[0, 3, 4, 0],
			'root'
		)
	]
};

/** C in root position, first inversion and second inversion, from middle C up. */
const C_ORDERS: readonly { title: string; notes: readonly KeyboardNote[]; words: string }[] = [
	{
		title: 'Root position',
		notes: [
			{ midi: 60, name: 'C', root: true },
			{ midi: 64, name: 'E' },
			{ midi: 67, name: 'G' }
		],
		words: 'C at the bottom, then E and G'
	},
	{
		title: 'First inversion',
		notes: [
			{ midi: 64, name: 'E', says: 'the third, at the bottom' },
			{ midi: 67, name: 'G' },
			{ midi: 72, name: 'C', root: true }
		],
		words: 'E at the bottom, then G and C'
	},
	{
		title: 'Second inversion',
		notes: [
			{ midi: 67, name: 'G', says: 'the fifth, at the bottom' },
			{ midi: 72, name: 'C', root: true },
			{ midi: 76, name: 'E' }
		],
		words: 'G at the bottom, then C and E'
	}
];

/** I IV V I in C, each chord on the notes closest to the one before, as the first inversions drill plays it. */
const CLOSE_ONE_FOUR_FIVE = [
	[48, 52, 55],
	[48, 53, 57],
	[47, 50, 55],
	[48, 52, 55]
];

export const INVERSIONS_KEYS: Part = {
	sections: [
		{
			blocks: [
				{
					text: 'On the keyboard the three orders of C are three hand shapes over the same three notes. Take the bottom note of one and put it on top, an octave higher, and you have the next.',
					cites: [2]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 77,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 64, name: 'E' },
						{ midi: 67, name: 'G' },
						{ midi: 72, name: 'C', root: true },
						{ midi: 76, name: 'E' }
					],
					caption:
						'C, E and G from middle C, and the next C and E above them. The three orders of C sit inside these keys.',
					description: `From middle C to the F above the next C. ${C_ORDERS.map(({ title, words }) => `${title}: ${words}`).join('. ')}`
				},
				{
					kind: 'example',
					title: 'C in three orders',
					detail: 'Root position, first inversion, second inversion, then root position an octave up',
					steps: twoBeats([...C_ORDERS.map(({ notes }) => notes.map((note) => note.midi)), [72, 76, 79]])
				}
			]
		},
		{
			heading: 'Moving to the closest inversion',
			blocks: [
				{
					text: 'Play C in root position, then F. F is F, A and C: keep the C, and move E up one key to F and G up two keys to A. That is F in second inversion, with C at the bottom.'
				},
				{
					text: 'F to G shares no note, so each finger moves down to the nearest note of G: C to B, F to D and A to G. That is G in first inversion. From there C is close again: B up to C, D up to E, and G stays.'
				},
				{
					kind: 'example',
					title: 'I IV V I in C, close moves',
					detail: 'C, F in second inversion, G in first inversion, C',
					steps: twoBeats(CLOSE_ONE_FOUR_FIVE)
				},
				{
					kind: 'example',
					title: 'I IV V I in C, all in root position',
					detail: 'The whole hand jumps to each root',
					steps: twoBeats([
						[48, 52, 55],
						[53, 57, 60],
						[55, 59, 62],
						[48, 52, 55]
					])
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'Both drills play each chord on the notes closest to the one before. Before each change, look for the note the next chord keeps and leave that finger down.'
				}
			]
		}
	],
	drills: [
		chordsDrill(
			'inversions-on-keys/one-four-five-close',
			'I IV V I in C, close moves',
			'C, then F in second inversion and G in first. C stays down from C to F.',
			C,
			'major',
			[0, 3, 4, 0],
			'led'
		),
		chordsDrill(
			'inversions-on-keys/one-six-four-five-close',
			'I vi IV V in C, close moves',
			'C to Am moves one note, G up to A. Am to F moves one more, E up to F.',
			C,
			'major',
			[0, 5, 3, 4],
			'led'
		)
	]
};
