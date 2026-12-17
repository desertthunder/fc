import { SCALE_DEGREE_EAR_DRILLS } from './ear-drills';
import type { ScaleName, PatternName } from '@fc/theory';
import { START_BPM } from './guitar-playing';
import { SOURCES } from './sources';
import { textCard, written } from './written';
import type { ExampleStep, KeyboardNote, LessonDrill, StaffFigure } from './content';
import type { Concept } from './types';

const C = 0;
const D = 2;
const F = 5;

const scaleDrill = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	key: number,
	scale: ScaleName,
	pattern: PatternName,
	noteLength: 1 | 0.5 = 1
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm,
	settings: { type: 'scale', key, scale, pattern, noteLength }
});

/** One note a beat, the last held for two. */
const line = (notes: readonly number[]): ExampleStep[] =>
	notes.map((note, i) => ({ beats: i === notes.length - 1 ? 2 : 1, notes: [note] }));

const NATURALS: readonly KeyboardNote[] = [
	{ midi: 60, name: 'C' },
	{ midi: 62, name: 'D' },
	{ midi: 64, name: 'E' },
	{ midi: 65, name: 'F' },
	{ midi: 67, name: 'G' },
	{ midi: 69, name: 'A' },
	{ midi: 71, name: 'B' },
	{ midi: 72, name: 'C' }
];

export const halfStepsAndWholeSteps: Concept = written({
	id: 'half-steps-and-whole-steps',
	title: 'Half steps and whole steps',
	aka: ['Semitones and tones', 'Sharps and flats', 'Enharmonic notes'],
	summary: 'The two step sizes between notes, sharps and flats, and why one note can have two names.',
	tags: ['notes'],
	buildsOn: ['note-names'],
	sections: [
		{
			blocks: [
				{
					text: 'A half step is the smallest distance between two notes in Western music. A whole step is two half steps.',
					cites: [1]
				},
				{
					text: 'Most neighboring letter names are a whole step apart, with one note between them. E and F have nothing between them, and nor do B and C: each pair is only a half step apart.',
					cites: [1]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: NATURALS,
					caption: 'The natural notes from C to C. E to F and B to C are half steps. Every other pair is a whole step.',
					description:
						'One octave from middle C with the seven natural notes named. There is a black key between every pair of neighbors except E and F, and B and C'
				},
				{
					kind: 'example',
					title: 'Twelve half steps',
					detail: 'Every note from C up to the next C',
					steps: line([60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72])
				},
				{
					kind: 'example',
					title: 'Six whole steps',
					detail: 'C, D, E, F♯, G♯, A♯ and C',
					steps: line([60, 62, 64, 66, 68, 70, 72])
				}
			]
		},
		{
			heading: 'Sharps and flats',
			blocks: [
				{
					text: 'A sharp (♯) raises a note by a half step, and a flat (♭) lowers it by a half step. A natural (♮) cancels either one.',
					cites: [1]
				},
				{
					text: 'So the note between C and D has two names: C♯, a half step above C, or D♭, a half step below D. Two names for one sound are called enharmonic. Even a natural note has other names: E♯ is F, and C♭ is B.',
					cites: [1]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 61, name: 'C♯' },
						{ midi: 63, name: 'E♭' },
						{ midi: 66, name: 'F♯' },
						{ midi: 68, name: 'A♭' },
						{ midi: 70, name: 'B♭' }
					],
					caption: 'Each note between two naturals, with one of its names: C♯ is also D♭, E♭ is D♯, and so on.',
					description:
						'One octave from middle C with the five notes between the naturals named: C sharp, E flat, F sharp, A flat and B flat'
				},
				{
					text: 'Which name is written depends on the scale. A major scale uses each letter once, so D major has C♯ and A♭ major has D♭, the same sound. [[key-signatures]] lists the sharps and flats of each key.'
				}
			]
		},
		{
			heading: 'Counting steps',
			blocks: [
				{
					text: 'Any distance can be counted in half steps. C up to E is four half steps, or two whole steps. [[intervals]] gives these distances their names, and the [[major-scale]] is a pattern of whole and half steps.'
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'On the keyboard a half step is the very next key, black or white, and a whole step skips one key. The drill plays every key from C up to C and back, the chromatic scale. Name each black key both ways as you pass it.'
				}
			]
		}
	],
	guitar: [
		{
			blocks: [
				{
					text: 'On the neck one fret is a half step and two frets are a whole step. Each sharp sits one fret above its natural note. The drill asks for sharps on strings 6 and 5: find the natural, then go up one fret.'
				}
			]
		}
	],
	cards: [
		textCard(
			'half-step',
			'What is a half step?',
			'The smallest distance between two notes in Western music. A whole step is two half steps.'
		),
		textCard(
			'signs',
			'What do a sharp, a flat and a natural sign do?',
			'A sharp raises a note by a half step and a flat lowers it by a half step. A natural cancels either one.'
		),
		textCard(
			'enharmonic',
			'What does enharmonic mean?',
			'Two names for one sound, such as C♯ and D♭. Natural notes have other names too: E♯ is F.'
		),
		textCard(
			'which-name',
			'Which name does a major scale use for a note with two names?',
			'The one that keeps each letter once. D major writes C♯ and A♭ major writes D♭ for the same sound.'
		)
	],
	sources: [SOURCES.halfAndWholeSteps],
	drills: [
		scaleDrill(
			'half-steps-and-whole-steps/chromatic-c',
			'Chromatic scale from C',
			'Every key in turn, one a beat. Say each black key as a sharp going up and as a flat coming down.',
			66,
			C,
			'chromatic',
			'upDown1'
		),
		{
			id: 'half-steps-and-whole-steps/sharps-on-strings-6-and-5',
			title: 'Sharps on strings 6 and 5',
			note: 'Find the natural note first, then move one fret up.',
			instrument: 'guitar',
			bpm: START_BPM,
			settings: {
				type: 'find',
				accidentals: true,
				find: [
					{ note: 'F♯', string: 6 },
					{ note: 'A♯', string: 6 },
					{ note: 'C♯', string: 5 },
					{ note: 'G♯', string: 6 },
					{ note: 'D♯', string: 5 },
					{ note: 'F♯', string: 5 },
					{ note: 'C♯', string: 6 },
					{ note: 'A♯', string: 5 }
				]
			}
		}
	]
});

/** A major key, its relative minor and its first note on the treble staff. */
type SignatureKey = { major: string; minor: string; tonic: string };

/** The major keys with one to seven sharps, in the order each adds one. */
export const SHARP_KEYS: readonly SignatureKey[] = [
	{ major: 'G', minor: 'E', tonic: 'G4' },
	{ major: 'D', minor: 'B', tonic: 'D5' },
	{ major: 'A', minor: 'F♯', tonic: 'A4' },
	{ major: 'E', minor: 'C♯', tonic: 'E5' },
	{ major: 'B', minor: 'G♯', tonic: 'B4' },
	{ major: 'F♯', minor: 'D♯', tonic: 'F♯4' },
	{ major: 'C♯', minor: 'A♯', tonic: 'C♯5' }
];

/** The major keys with one to seven flats, in the order each adds one. */
export const FLAT_KEYS: readonly SignatureKey[] = [
	{ major: 'F', minor: 'D', tonic: 'F4' },
	{ major: 'B♭', minor: 'G', tonic: 'B♭4' },
	{ major: 'E♭', minor: 'C', tonic: 'E♭5' },
	{ major: 'A♭', minor: 'F', tonic: 'A♭4' },
	{ major: 'D♭', minor: 'B♭', tonic: 'D♭5' },
	{ major: 'G♭', minor: 'E♭', tonic: 'G♭4' },
	{ major: 'C♭', minor: 'A♭', tonic: 'C♭5' }
];

const SHARPS = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const FLATS = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

const counted = (count: number, sign: string) => `${count} ${sign}${count === 1 ? '' : 's'}`;

/** One key signature on a treble staff, with the major key's first note after it. */
const signatureFigure = ({ major, minor, tonic }: SignatureKey, i: number, sharps: boolean): StaffFigure => {
	const count = i + 1;
	const signs = (sharps ? SHARPS : FLATS).slice(0, count).map((letter) => `${letter}${sharps ? '♯' : '♭'}`);
	return {
		kind: 'staff',
		clef: 'treble',
		key: sharps ? count : -count,
		notes: [{ pitches: [tonic], name: `${major} major` }],
		caption: `${major} major and ${minor} minor: ${counted(count, sharps ? 'sharp' : 'flat')}, ${signs.join(' ')}.`,
		description: `The key signature of ${major} major and ${minor} minor, then ${major}, the first note of ${major} major`
	};
};

export const keySignatures: Concept = written({
	id: 'key-signatures',
	title: 'Key signatures',
	aka: ['Order of sharps', 'Order of flats'],
	summary:
		'The sharps or flats written at the start of each line, their fixed order, and how to tell the key from them.',
	tags: ['notes', 'reading'],
	buildsOn: ['half-steps-and-whole-steps', 'major-scale', 'staff-and-treble-clef'],
	sections: [
		{
			blocks: [
				{
					text: 'Every major scale but C needs sharps or flats to keep its pattern of whole and half steps. Instead of marking them on every note, music writes them once at the start of each line, just after the clef. That group of signs is the key signature. A sharp or flat in it holds for its letter in every octave, all the way through.',
					cites: [1]
				},
				{
					text: 'A signature has only sharps or only flats, and they always come in the same order. Sharps: F, C, G, D, A, E, B. Flats: B, E, A, D, G, C, F, which is the order of sharps backward. A phrase helps with the sharps: Fat Cats Go Down Alleys Eating Birds.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Reading a signature',
			blocks: [
				{
					text: 'With sharps, the key is a half step above the last sharp. One sharp, F♯, is G major. Three sharps end on G♯, so they are A major.',
					cites: [1]
				},
				{
					text: 'With flats, the second to last flat is the key. B♭ and E♭ are B♭ major. Two signatures have no rule and are learned by heart: no sharps or flats is C major, and one flat, B♭, is F major.',
					cites: [1]
				},
				{
					text: 'Each signature also belongs to a minor key, the relative minor, whose first note is three half steps below the major key’s. G major and E minor share one sharp. [[circle-of-fifths]] puts every key in order.',
					cites: [2]
				}
			]
		},
		{ heading: 'Sharp keys', blocks: SHARP_KEYS.map((key, i) => signatureFigure(key, i, true)) },
		{ heading: 'Flat keys', blocks: FLAT_KEYS.map((key, i) => signatureFigure(key, i, false)) }
	],
	keys: [
		{
			blocks: [
				{
					text: 'Before you play, read the signature and say its sharps or flats to yourself. In G major every F is played as F♯, the black key just above it, in every octave. The scale drills in [[major-scale]] and [[scale-degrees]] start from the key a signature names.'
				}
			]
		}
	],
	cards: [
		textCard(
			'sharps',
			'In what order are sharps added to a key signature?',
			'F, C, G, D, A, E, B: Fat Cats Go Down Alleys Eating Birds.'
		),
		textCard(
			'flats',
			'In what order are flats added to a key signature?',
			'B, E, A, D, G, C, F, the order of sharps backward.'
		),
		textCard(
			'reading-sharps',
			'How do you find the major key from a signature of sharps?',
			'Go a half step above the last sharp. Three sharps end on G♯, so they are A major.'
		),
		textCard(
			'reading-flats',
			'How do you find the major key from a signature of flats?',
			'The second to last flat is the key. One flat has no rule: it is F major.'
		)
	],
	sources: [SOURCES.majorScales, SOURCES.minorScales],
	drills: []
});

const C_MAJOR_TRIAD = [60, 64, 67];

/** C major's seven chords around the circle, each in root position near middle C. */
const AROUND_THE_CIRCLE: readonly (readonly number[])[] = [
	C_MAJOR_TRIAD,
	[65, 69, 72],
	[59, 62, 65],
	[64, 67, 71],
	[57, 60, 64],
	[62, 65, 69],
	[55, 59, 62],
	C_MAJOR_TRIAD
];

export const circleOfFifths: Concept = written({
	id: 'circle-of-fifths',
	title: 'Circle of fifths',
	aka: ['Circle of fourths', 'Closely related keys'],
	summary: 'Every key in order of sharps and flats, a fifth apart, with its relative minor and its closest neighbors.',
	tags: ['notes', 'harmony'],
	buildsOn: ['key-signatures', 'natural-minor'],
	sections: [
		{
			blocks: [
				{
					text: 'Order every major key by how many sharps or flats it has, and the order closes into a circle. From C, with none, each step clockwise is a fifth higher and adds a sharp: G has one, D two, A three. Each step the other way is a fifth lower and adds a flat: F has one, B♭ two, E♭ three.',
					cites: [1, 2]
				},
				{
					kind: 'circle',
					picked: 'C',
					caption: 'C major is picked. Its neighbors, G and F, are a fifth above and a fifth below it.',
					description:
						'The twelve major keys around a circle, C at the top, sharps adding clockwise and flats counterclockwise, each with its relative minor inside. C major is picked, and G and F beside it are marked'
				},
				{
					text: 'At the bottom the two sides meet. F♯ major, with six sharps, sounds the same as G♭ major with six flats, so that place has two names.',
					cites: [1, 2]
				}
			]
		},
		{
			heading: 'Relative minors',
			blocks: [
				{
					text: 'Each major key shares its signature with a minor key three half steps lower, its relative minor: A minor for C, E minor for G. The circle writes each relative minor inside its major.',
					cites: [2]
				}
			]
		},
		{
			heading: 'Close and distant',
			blocks: [
				{
					text: 'Neighbors on the circle differ by one sharp or flat, so they share six of their seven notes: G major is C major with F♯ in place of F. Music that changes key most often moves to a neighbor, because the change is small.',
					cites: [2]
				},
				{
					text: 'The further apart two places are, the fewer notes they share. C major and F♯ major, across the circle, share only B and F, which F♯ major writes as E♯.'
				}
			]
		},
		{
			heading: 'Chords around the circle',
			blocks: [
				{
					text: 'Read the circle counterclockwise and each step is a fifth down. Chords move that way all the time: V to I is one step. [[chords-in-a-key]] runs all seven chords of a key in that order: I, IV, vii°, iii, vi, ii, V and back to I.',
					cites: [2]
				},
				{
					kind: 'example',
					title: 'C major around the circle',
					detail: 'C, F, B°, Em, Am, Dm, G and C, two beats each',
					steps: AROUND_THE_CIRCLE.map((notes, i) => ({ beats: i === AROUND_THE_CIRCLE.length - 1 ? 4 : 2, notes }))
				},
				{
					text: 'Any key’s chords are on the Chords page, such as [[chords?root=G&type=major]], and its scale on the Scales page, such as [[scales?root=G&scale=major]].'
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'The drill plays the seven chords of F major, one flat, around the circle. Each chord takes the closest shape to the one before, so the hand barely moves. Watch for B♭ in every chord that has a B.'
				}
			]
		}
	],
	cards: [
		{
			slug: 'clockwise',
			front: [{ text: 'What does each step clockwise around the circle of fifths do?' }],
			back: [
				{
					text: 'It goes a fifth higher and adds a sharp. Each step the other way goes a fifth lower and adds a flat.'
				},
				{
					kind: 'circle',
					picked: 'C',
					caption: '',
					description: 'The circle of fifths with C major picked, G clockwise from it and F counterclockwise'
				}
			]
		},
		textCard(
			'neighbors',
			'How many notes do neighboring keys on the circle share?',
			'Six of their seven. G major is C major with F♯ in place of F.'
		),
		textCard(
			'bottom',
			'Which two keys share the place at the bottom of the circle?',
			'F♯ major, with six sharps, and G♭ major, with six flats. They sound the same.'
		),
		textCard(
			'chord-moves',
			'Which way around the circle do chords move most often?',
			'Counterclockwise, a fifth down each step. V to I is one step.'
		)
	],
	sources: [SOURCES.majorScales, SOURCES.circleOfFifths],
	drills: [
		{
			id: 'circle-of-fifths/f-circle',
			title: 'F major triads, around the circle',
			note: 'F, B♭, E°, Am, Dm, Gm, C and F. Say each numeral as you land.',
			instrument: 'keys',
			bpm: 60,
			settings: { type: 'chords', key: F, scale: 'major', order: 'circle', voicing: 'led', sevenths: false }
		}
	]
});

/** Each degree of C major with its name, from 1 to 7. */
export const DEGREES = [
	{ number: 1, name: 'Tonic', note: 'C', midi: 60 },
	{ number: 2, name: 'Supertonic', note: 'D', midi: 62 },
	{ number: 3, name: 'Mediant', note: 'E', midi: 64 },
	{ number: 4, name: 'Subdominant', note: 'F', midi: 65 },
	{ number: 5, name: 'Dominant', note: 'G', midi: 67 },
	{ number: 6, name: 'Submediant', note: 'A', midi: 69 },
	{ number: 7, name: 'Leading tone', note: 'B', midi: 71 }
] as const;

/** The C major chord below middle C, which every pull example sounds first. */
const TONIC_CHORD = [48, 52, 55];

export const scaleDegrees: Concept = written({
	id: 'scale-degrees',
	title: 'Scale degrees',
	aka: ['Tonic', 'Dominant', 'Leading tone', 'Tendency tones'],
	summary: 'The numbers and names of the notes of a scale, and which way each one pulls.',
	tags: ['scales'],
	buildsOn: ['major-scale'],
	sections: [
		{
			blocks: [
				{
					text: 'Each note of a scale has a number, its scale degree, counted up from the first note, the tonic: 1 to 7, then 1 again. The numbers mean the same in every key, so 5 is G in C major and D in G major.',
					cites: [1]
				},
				{
					text: 'Each degree has a name too. Super means above and sub below: the supertonic is just above the tonic, and the subdominant is a fifth below the tonic as the dominant is a fifth above it. Mediant means middle.',
					cites: [1, 2]
				},
				{
					kind: 'table',
					caption: 'The seven degrees of C major.',
					head: ['Degree', 'Name', 'In C major'],
					rows: DEGREES.map(({ number, name, note }) => [String(number), name, note])
				}
			]
		},
		{
			heading: 'Which way each pulls',
			blocks: [
				{
					text: 'The tonic is home, the note a tune most often ends on. The dominant is the next most settled. 1, 3 and 5 make the tonic chord and sound at rest over it.',
					cites: [2]
				},
				{
					text: 'The leading tone, 7, sits a half step below the tonic and pulls up to it hard. The others lean toward a settled note a step away: 4 down to 3, a half step below it, 2 down to 1, and 6 down to 5.',
					cites: [2, 3]
				},
				{
					text: 'Each example plays the tonic chord, then one degree on its own. Listen for where the held note wants to go next. 7 and 4 pull hardest, because each is a half step from a note of the chord.'
				},
				...DEGREES.slice(1).map(({ number, name, note, midi }) => ({
					kind: 'example' as const,
					title: `${number}, the ${name.toLowerCase()}`,
					detail: `The C major chord, then ${note}`,
					steps: [
						{ beats: 2, notes: TONIC_CHORD },
						{ beats: 3, notes: [midi] }
					]
				})),
				{
					kind: 'example',
					title: 'Each pull resolved',
					detail: '7 up to 1, 4 down to 3, 2 down to 1, 6 down to 5',
					steps: line([71, 72, 65, 64, 62, 60, 69, 67])
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'The drills print the degree under every note. Say the number, not the letter, as you play: the numbers carry over to every key.'
				}
			]
		}
	],
	cards: [
		textCard(
			'leading-tone',
			'Which scale degree is the leading tone?',
			'7. It sits a half step below the tonic and pulls up to it hard.'
		),
		textCard(
			'dominant',
			'Which scale degree is the dominant?',
			'5, a fifth above the tonic. It is the most settled note after the tonic.'
		),
		textCard(
			'subdominant',
			'Why is 4 called the subdominant?',
			'Sub means below: it is a fifth below the tonic, as the dominant is a fifth above it.'
		),
		textCard('pulls', 'Which way do 4, 2 and 6 lean?', 'Each down a step to a settled note: 4 to 3, 2 to 1 and 6 to 5.')
	],
	sources: [SOURCES.majorScales, SOURCES.scaleDegree, SOURCES.tendencyTones],
	drills: [
		...SCALE_DEGREE_EAR_DRILLS,
		scaleDrill(
			'scale-degrees/d-one-octave',
			'D major by number',
			'Say 1 to 7 and 1 as you go up, and back down. Slow down at 7 and hear it lead to 1.',
			72,
			D,
			'major',
			'upDown1'
		),
		scaleDrill(
			'scale-degrees/f-chord-tones',
			'F major, chord tones on the beat',
			'Eighth notes. 1, 3 and 5 land on the beat, with 2 and 4 passing between.',
			72,
			F,
			'major',
			'chordTones',
			0.5
		)
	]
});
