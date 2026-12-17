import { SOURCES } from './sources';
import type { ExampleStep } from './content';
import type { Concept } from './types';
import { textCard, written } from './written';

/** The chords the form examples play, as MIDI notes in close position around middle C. */
export const CHORD_NOTES = {
	C: [48, 55, 60, 64],
	Dm: [50, 57, 62, 65],
	Em: [52, 59, 64, 67],
	F: [53, 57, 60, 65],
	G: [43, 55, 59, 62],
	G7: [43, 53, 59, 62],
	Am: [45, 57, 60, 64]
} as const;

export type ChordName = keyof typeof CHORD_NOTES;

/** Chords one after another, each lasting `beats`, moved up by `octaves`. */
export const chordSteps = (names: readonly ChordName[], beats = 2, octaves = 0): ExampleStep[] =>
	names.map((name) => ({ beats, notes: CHORD_NOTES[name].map((note) => note + 12 * octaves) }));

/** The sections of the AABA example. The last A ends on the home chord, and the bridge ends on G, the V chord. */
export const AABA = {
	a: ['C', 'Am', 'F', 'G'],
	lastA: ['C', 'Am', 'G', 'C'],
	b: ['F', 'Em', 'Dm', 'G']
} as const satisfies Record<string, readonly ChordName[]>;

const VERSE: readonly ChordName[] = ['Am', 'F', 'C', 'G'];
const CHORUS: readonly ChordName[] = ['C', 'G', 'F', 'C'];

export const songSections: Concept = written({
	id: 'song-sections',
	title: 'Song sections',
	summary: 'Intro, verse, chorus and bridge, what each one does, and the orders songs put them in.',
	aka: ['Song form', 'Song structure', 'Verse-chorus form', 'AABA form', '32-bar form'],
	tags: ['form'],
	buildsOn: ['four-chord-progressions'],
	sections: [
		{
			blocks: [
				{
					text: 'A song is built from sections, each a few phrases long. A section in a pop or rock song usually lasts 8 to 24 bars. Each kind of section has a job, and the order they come in is the song’s form.',
					cites: [1]
				},
				{
					text: 'The verse comes back with new words each time and moves the story on. The chorus comes back with the same words and holds the title or the hook. It is the high point: the melody sits higher and the sound is fuller than in the verse.',
					cites: [1, 2]
				},
				{
					text: 'A prechorus can sit between them and build toward the chorus. A bridge is a contrast. It moves away from the home chord, often ends on V, and usually comes once, before the last chorus.',
					cites: [1, 2]
				},
				{
					text: 'An intro leads from silence into the first section and is often only instruments. An outro winds the song down, often with a fade.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Forms as letters',
			blocks: [
				{
					text: 'A form is written as a row of capital letters, one per section. A section that comes back keeps its letter, and a new kind of section gets the next letter. Verses and choruses are often written V and C.',
					cites: [1]
				},
				{
					kind: 'table',
					caption: 'Three common forms. Intros and outros can frame any of them.',
					head: ['Form', 'Order', 'What comes back'],
					rows: [
						['Strophic', 'A A A', 'One section, with new words each time'],
						['AABA, or 32-bar form', 'A A B A', 'The A section, after a bridge that holds it back'],
						['Verse-chorus', 'Intro V C V C Bridge C Outro', 'Verse and chorus as a pair']
					]
				},
				{
					text: 'Strophic form repeats one section all the way through, a new verse of words each time. In AABA form each section is often 8 bars, so the whole is 32. The bridge leaves out the A melody, which makes its return land. Many AABA songs then play B and A once more.',
					cites: [3]
				},
				{
					kind: 'example',
					title: 'AABA in C',
					detail: 'A ends on G, B moves away from C and stops on G, the last A comes home',
					bpm: 120,
					steps: [...chordSteps(AABA.a), ...chordSteps(AABA.a), ...chordSteps(AABA.b), ...chordSteps(AABA.lastA)]
				},
				{
					text: 'Verse-chorus form repeats a cycle: verse, then chorus, with a prechorus between them when there is one. A bridge, when there is one, takes the place of a verse late in the song.',
					cites: [2]
				},
				{
					kind: 'example',
					title: 'Verse and chorus',
					detail: 'Am F C G in the verse, then C G F C an octave higher in the chorus',
					bpm: 120,
					steps: [...chordSteps(VERSE), ...chordSteps(CHORUS, 2, 1)]
				}
			]
		}
	],
	cards: [
		textCard(
			'verse-chorus',
			'How is a chorus different from a verse?',
			'A verse comes back with new words and moves the story on. A chorus comes back with the same words and holds the title or the hook.'
		),
		textCard(
			'bridge',
			'What does a bridge do in a song?',
			'It brings contrast. It moves away from the home chord, often ends on V, and usually comes once, before the last chorus.'
		),
		textCard(
			'letters',
			'How is a form written in letters?',
			'One capital letter per section. A section that comes back keeps its letter, and a new kind of section gets the next one.'
		),
		textCard('aaba', 'How long is an AABA song, most often?', '32 bars: four sections of 8.')
	],
	sources: [SOURCES.formInPopularMusic, SOURCES.verseChorusForm, SOURCES.aabaForm],
	drills: []
});

/** Four beats of each value, quarter notes to sixteenths, then a hit held for a whole bar. */
const DENSER: readonly ExampleStep[] = [
	...Array.from({ length: 4 }, () => ({ beats: 1, hit: true })),
	...Array.from({ length: 8 }, () => ({ beats: 0.5, hit: true })),
	...Array.from({ length: 16 }, () => ({ beats: 0.25, hit: true })),
	{ beats: 4, hit: true }
];

/** C major from C4 up to C5 a step at a time, then a leap down to the C below. */
const CLIMB: readonly ExampleStep[] = [
	...[60, 62, 64, 65, 67, 69, 71].map((note) => ({ beats: 0.5, notes: [note] })),
	{ beats: 2, notes: [72] },
	{ beats: 2, notes: [60] }
];

export const tensionAndRelease: Concept = written({
	id: 'tension-and-release',
	title: 'Tension and release',
	summary: 'Building up and letting go with harmony, rhythm, register and volume.',
	aka: ['Tension and resolution', 'Build and release'],
	tags: ['form', 'harmony'],
	buildsOn: ['chords-in-a-key', 'song-sections'],
	sections: [
		{
			blocks: [
				{
					text: 'Tension is the feeling that something has to happen next. Release is when it does. Harmony, rhythm and melody can each add tension, and a song moves between building it and letting it go.',
					cites: [1]
				},
				{
					text: 'Whole songs work the same way. In [[song-sections]], a prechorus builds and the chorus is the release, and a bridge stops on V so the section after it can bring the song home.'
				}
			]
		},
		{
			heading: 'Harmony',
			blocks: [
				{
					text: 'The home chord, I, sounds stable. V and V7 pull toward it. A phrase that stops on V sounds unfinished. V to I sounds finished, so it ends phrases and songs.',
					cites: [2]
				},
				{
					kind: 'example',
					title: 'Stopping on V',
					detail: 'C, F, then G held: it sounds unfinished',
					steps: [...chordSteps(['C', 'F']), { beats: 4, notes: CHORD_NOTES.G }]
				},
				{
					kind: 'example',
					title: 'V7 to I',
					detail: 'C, F, G7, then C: it sounds finished',
					steps: [...chordSteps(['C', 'F', 'G7']), { beats: 4, notes: CHORD_NOTES.C }]
				}
			]
		},
		{
			heading: 'Rhythm',
			blocks: [
				{
					text: 'Repeating a figure builds tension, and so does making the notes shorter and closer together. A long held note, or a stop, lets it go.',
					cites: [1]
				},
				{
					kind: 'example',
					title: 'Getting faster, then landing',
					detail: 'A bar each of quarter notes, eighths and sixteenths, then one hit held for a bar',
					steps: DENSER
				}
			]
		},
		{
			heading: 'Register',
			blocks: [
				{
					text: 'A line that moves steadily higher, or lower, builds tension. Coming back to where it started lets it go. A chorus often sits higher than the verse before it.',
					cites: [1, 3]
				},
				{
					kind: 'example',
					title: 'Climbing, then falling back',
					detail: 'C major from C up to high C, then the C an octave below',
					steps: CLIMB
				}
			]
		},
		{
			heading: 'Volume',
			blocks: [
				{
					text: 'Getting louder builds tension. A crescendo is a gradual rise in volume. Getting quieter, a diminuendo, or dropping out lets it go.',
					cites: [1, 4]
				},
				{
					kind: 'table',
					caption: 'What builds tension and what lets it go, in each part of the music.',
					head: ['Part of the music', 'Builds', 'Lets go'],
					rows: [
						['Harmony', 'V and V7, stopping on V', 'V to I, landing on I'],
						['Rhythm', 'Repeating, shorter notes', 'A held note, a stop'],
						['Register', 'Climbing higher', 'Coming back down'],
						['Volume', 'Getting louder', 'Getting quieter, dropping out']
					]
				}
			]
		}
	],
	cards: [
		textCard(
			'stop-on-v',
			'Why does a phrase that stops on V sound unfinished?',
			'V pulls toward I. V to I sounds finished, so it ends phrases and songs.'
		),
		textCard(
			'rhythm',
			'How does rhythm build tension, and how does it let it go?',
			'Repeating a figure, or making the notes shorter and closer together, builds it. A long held note or a stop lets it go.'
		),
		textCard(
			'register',
			'How does a line build tension by register?',
			'It moves steadily higher, or lower. Coming back to where it started lets the tension go.'
		),
		textCard(
			'crescendo',
			'What is a crescendo?',
			'A gradual rise in volume. It builds tension, and a diminuendo, getting quieter, lets it go.'
		)
	],
	sources: [SOURCES.tension, SOURCES.cadences, SOURCES.verseChorusForm, SOURCES.dynamics],
	drills: []
});
