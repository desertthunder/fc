import { pitchClass, type ScaleName, SCALES, scalePositions, TUNINGS } from '@fc/theory';
import { spellScale } from '../scale-reference';
import { eachPosition, positionTab } from './guitar-concepts';
import { START_BPM } from './guitar-playing';
import { scale } from './melody-and-scales';
import { SOURCES } from './sources';
import type { ExampleFigure, KeyboardFigure, LessonDrill } from './content';
import type { Concept } from './types';
import { textCard, written } from './written';

const C = 0;
const F = 5;
const G = 7;
const B = 11;

/** The scale's notes from a root, up one octave to the root again, as MIDI notes. */
const scaleMidi = (root: number, name: ScaleName): number[] => [
	...SCALES[name].intervals.map((interval) => root + interval),
	root + 12
];

/** Middle C, where every keyboard figure and example here starts its octave. */
const MIDDLE_C = 60;

/** The lowest note of a root's octave at or above middle C. */
const fromMiddleC = (root: number) => MIDDLE_C + pitchClass(root);

/**
 * One octave of a scale on the keyboard, every note named. With `home`, the notes are those of the scale from `root`
 * and the squares are `home`: the parent scale with one of its modes picked out.
 */
const scaleKeys = (
	root: number,
	name: ScaleName,
	caption: string,
	description: string,
	home = root
): KeyboardFigure => {
	const low = fromMiddleC(home);
	const names = new Map(spellScale({ root, scale: name }).map((note) => [note.pitchClass, note.name]));
	const midi = SCALES[name].intervals
		.map((interval) => pitchClass(root + interval))
		.map((pc) => low + pitchClass(pc - home))
		.toSorted((a, b) => a - b);
	return {
		kind: 'keyboard',
		from: low,
		to: low + 12,
		notes: [...midi, low + 12].map((note) => ({
			midi: note,
			name: names.get(pitchClass(note)) ?? '',
			...(pitchClass(note) === pitchClass(home) ? { root: true } : {})
		})),
		caption,
		description
	};
};

/** A scale played up one octave from its root and back down, in eighth notes. */
const scaleExample = (title: string, detail: string, root: number, name: ScaleName): ExampleFigure => {
	const up = scaleMidi(fromMiddleC(root), name);
	return {
		kind: 'example',
		title,
		detail,
		steps: [...up, ...up.slice(0, -1).toReversed()].map((note) => ({ beats: 0.5, notes: [note] }))
	};
};

/** A link to the Scales page with a scale picked, such as `[[scales?root=G&scale=phrygianDominant]]`. */
const lookup = (root: string, name: ScaleName) => `[[scales?root=${root}&scale=${name}]]`;

/** The notes of a scale from a root as the Scales page spells them, such as "C D E♭ F G A♭ B". */
const spelled = (root: number, name: ScaleName) =>
	spellScale({ root, scale: name })
		.map((note) => note.name)
		.join(' ');

/** A scale in the first position `scalePositions` gives for it, up and back down in eighth notes. */
const inOnePosition = (root: number, name: ScaleName) =>
	eachPosition([{ position: scalePositions(TUNINGS.guitar, root, name)[0] }]);

/** The first fret of that position. */
const positionFret = (root: number, name: ScaleName) => scalePositions(TUNINGS.guitar, root, name)[0].lowest;

const SYMMETRIC_DRILLS: LessonDrill[] = [
	scale(
		'symmetric-scales/c-whole-tone',
		'C Whole tone',
		'Six whole steps. No note sounds like home until you come back to C.',
		72,
		C,
		'wholeTone',
		'upDown1'
	),
	scale(
		'symmetric-scales/c-whole-half-diminished',
		'C Whole-half diminished',
		'Whole step, half step, all the way up. Eight notes before C comes back.',
		66,
		C,
		'wholeHalfDiminished',
		'upDown1'
	),
	scale(
		'symmetric-scales/c-chromatic',
		'C Chromatic',
		'All twelve notes, every key in turn.',
		72,
		C,
		'chromatic',
		'upDown1'
	),
	positionTab(
		'symmetric-scales/g-half-whole-diminished-on-guitar',
		'G Half-whole diminished',
		`One position from fret ${positionFret(G, 'halfWholeDiminished')}. Half step, whole step: the notes to play over G7♭9.`,
		START_BPM,
		inOnePosition(G, 'halfWholeDiminished')
	)
];

export const symmetricScales: Concept = written({
	id: 'symmetric-scales',
	title: 'Symmetric scales',
	summary: 'Whole tone, the two diminished scales and the chromatic scale: one pattern of steps, repeated.',
	aka: ['Whole tone scale', 'Diminished scale', 'Octatonic scale', 'Chromatic scale'],
	tags: ['scales'],
	buildsOn: ['half-steps-and-whole-steps', 'major-scale'],
	sections: [
		{
			blocks: [
				{
					text: 'A symmetric scale repeats one pattern of steps all the way up the octave. Start it on another of its own notes and the same pattern begins again, so it has only a few different versions, whatever note it starts on.',
					cites: [1]
				},
				{
					kind: 'table',
					caption: 'The four symmetric scales, the step pattern each repeats and the chord each fits.',
					head: ['Scale', 'Steps', 'Notes', 'Different versions', 'Fits'],
					rows: [
						['Whole tone', 'Whole', '6', '2', 'A dominant seventh with a raised fifth, such as C7♯5'],
						['Half-whole diminished', 'Half, whole', '8', '3', 'A dominant seventh with a flat ninth, such as C7♭9'],
						['Whole-half diminished', 'Whole, half', '8', '3', 'A diminished seventh, such as Cdim7'],
						['Chromatic', 'Half', '12', '1', 'No one chord: it holds every note']
					]
				}
			]
		},
		{
			heading: 'Whole tone',
			blocks: [
				{
					text: `${lookup('C', 'wholeTone')} is six whole steps: ${spelled(C, 'wholeTone')}. There are only two whole tone scales. This one, and the one a half step higher, hold all twelve notes between them.`,
					cites: [1, 2]
				},
				{
					text: 'It fits a dominant seventh chord with a raised fifth, such as C7♯5: C, E, G♯ and B♭ are all in it.',
					cites: [2]
				},
				scaleKeys(
					C,
					'wholeTone',
					'C whole tone: six notes, a whole step apart.',
					'One octave from middle C with the whole tone scale marked: C, D, E, F sharp, G sharp, A sharp and C. C is a square'
				),
				scaleExample('C whole tone', 'Up one octave and back down', C, 'wholeTone')
			]
		},
		{
			heading: 'The two diminished scales',
			blocks: [
				{
					text: `The diminished scales take turns of half and whole steps, eight notes to the octave. ${lookup('C', 'halfWholeDiminished')} starts with the half step and ${lookup('C', 'wholeHalfDiminished')} with the whole step. Each is a mode of the other, and there are only three of each.`,
					cites: [1, 2, 3]
				},
				{
					text: 'Half-whole fits a dominant seventh with a flat ninth, such as C7♭9. Whole-half fits a diminished seventh chord. C whole-half holds Cdim7, C E♭ G♭ A, and a note a whole step above each.',
					cites: [1, 3]
				},
				scaleKeys(
					C,
					'halfWholeDiminished',
					'C half-whole diminished: half step, whole step, eight notes before C comes back.',
					'One octave from middle C with the half-whole diminished scale marked: C, D flat, E flat, E, F sharp, G, A, B flat and C. C is a square'
				),
				scaleExample('C half-whole diminished', 'Up one octave and back down', C, 'halfWholeDiminished')
			]
		},
		{
			heading: 'Chromatic',
			blocks: [
				{
					text: `${lookup('C', 'chromatic')} is twelve half steps in a row: all twelve notes. Every note it starts on gives the same twelve, so there is only one. It is usually written with sharps going up and flats coming down.`,
					cites: [4]
				},
				scaleExample('C chromatic', 'Every note from C up to the next C and back', C, 'chromatic')
			]
		}
	],
	keys: [
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'Whole tone, then whole-half diminished, then chromatic, each from C. Keep your hand loose on the chromatic scale and let the thumb cross under on the white keys.'
				}
			]
		}
	],
	guitar: [
		{
			heading: 'The drill',
			blocks: [
				{
					text: `G half-whole diminished in one position, from fret ${positionFret(G, 'halfWholeDiminished')}. It has three notes on most strings. Use one finger for each fret and keep the hand in place. Play it over G7: its A♭ is the flat ninth of the chord.`
				}
			]
		}
	],
	cards: [
		textCard(
			'repeats',
			'What makes a scale symmetric?',
			'It repeats one pattern of steps all the way up the octave, so it has only a few different versions.'
		),
		textCard(
			'whole-tone',
			'How many whole tone scales are there?',
			'Two. C whole tone and the one a half step higher hold all twelve notes between them.'
		),
		textCard(
			'whole-tone-chord',
			'Which chord does the whole tone scale fit?',
			'A dominant seventh with a raised fifth, such as C7♯5.'
		),
		textCard(
			'diminished-chords',
			'Which chords do the two diminished scales fit?',
			'Half-whole fits a dominant seventh with a flat ninth, such as C7♭9. Whole-half fits a diminished seventh chord.'
		)
	],
	sources: [SOURCES.collections, SOURCES.jazzScale, SOURCES.octatonicScale, SOURCES.modes],
	drills: SYMMETRIC_DRILLS
});

/** A row of a modes table: the mode, the note it starts on, its notes and the chord it is played over. */
const modeRow = (root: number, rootName: string, name: ScaleName, chord: string) => [
	SCALES[name].name,
	rootName,
	spelled(root, name),
	chord
];

const MODE_DRILLS: LessonDrill[] = [
	scale(
		'modes-of-harmonic-and-melodic-minor/g-phrygian-dominant',
		'G Phrygian dominant',
		'C harmonic minor from G. Hear the A♭ and the B against G7.',
		72,
		G,
		'phrygianDominant',
		'upDown1'
	),
	scale(
		'modes-of-harmonic-and-melodic-minor/f-lydian-dominant',
		'F Lydian dominant',
		'C melodic minor from F. Mixolydian with a raised fourth, B.',
		72,
		F,
		'lydianDominant',
		'upDown1'
	),
	scale(
		'modes-of-harmonic-and-melodic-minor/b-altered',
		'B Altered',
		'C melodic minor from B. Over B7, every note but B, E♭ and A is an altered note.',
		66,
		B,
		'altered',
		'upDown1'
	),
	scale(
		'modes-of-harmonic-and-melodic-minor/c-double-harmonic',
		'C Double harmonic',
		'Two gaps of three half steps: D♭ to E and A♭ to B.',
		66,
		C,
		'doubleHarmonic',
		'upDown1'
	),
	positionTab(
		'modes-of-harmonic-and-melodic-minor/g-phrygian-dominant-on-guitar',
		'G Phrygian dominant',
		`One position from fret ${positionFret(G, 'phrygianDominant')}. The notes to play over G7 in C minor.`,
		START_BPM,
		inOnePosition(G, 'phrygianDominant')
	),
	positionTab(
		'modes-of-harmonic-and-melodic-minor/g-altered-on-guitar',
		'G Altered',
		`One position from fret ${positionFret(G, 'altered')}. A♭ melodic minor from G: the notes to play over an altered G7.`,
		START_BPM,
		inOnePosition(G, 'altered')
	)
];

export const modesOfHarmonicAndMelodicMinor: Concept = written({
	id: 'modes-of-harmonic-and-melodic-minor',
	title: 'Modes of harmonic and melodic minor',
	summary:
		'Phrygian dominant, Lydian dominant, Altered and the rest, with harmonic major, double harmonic and Hungarian minor.',
	aka: ['Phrygian dominant', 'Lydian dominant', 'Altered scale', 'Super Locrian', 'Harmonic major', 'Hungarian minor'],
	tags: ['scales', 'harmony'],
	buildsOn: ['modes', 'harmonic-and-melodic-minor'],
	sections: [
		{
			blocks: [
				{
					text: '[[modes]] plays the major scale from each of its notes. Harmonic and melodic minor have seven modes each, made the same way: keep the notes and move home. Each mode fits the chord its parent scale builds on that note.',
					cites: [1, 2]
				}
			]
		},
		{
			heading: 'Modes of harmonic minor',
			blocks: [
				{
					text: `${lookup('C', 'harmonicMinor')} is ${spelled(C, 'harmonicMinor')}. Started from each of its notes in turn, it gives these seven.`,
					cites: [1]
				},
				{
					kind: 'table',
					caption: 'C harmonic minor started from each of its notes, and the seventh chord it builds there.',
					head: ['Mode', 'Starts on', 'Notes', 'Played over'],
					rows: [
						modeRow(C, 'C', 'harmonicMinor', 'Cm(maj7)'),
						modeRow(2, 'D', 'locrianNatural6', 'Dm7♭5'),
						modeRow(3, 'E♭', 'ionianSharp5', 'E♭maj7♯5'),
						modeRow(F, 'F', 'dorianSharp4', 'Fm7'),
						modeRow(G, 'G', 'phrygianDominant', 'G7'),
						modeRow(8, 'A♭', 'lydianSharp2', 'A♭maj7'),
						modeRow(B, 'B', 'ultralocrian', 'Bdim7')
					]
				},
				{
					text: `The one heard most is the fifth, ${lookup('G', 'phrygianDominant')}. It fits G7, the V chord of C minor, and its A♭ adds a flat ninth to that chord.`,
					cites: [1, 2]
				},
				scaleKeys(
					C,
					'harmonicMinor',
					'G Phrygian dominant: the notes of C harmonic minor, with G as home.',
					'One octave from G above middle C with the notes of C harmonic minor marked: G, A flat, B, C, D, E flat, F and G. G is a square',
					G
				),
				scaleExample('G Phrygian dominant', 'C harmonic minor from G, up and back down', G, 'phrygianDominant'),
				{
					text: `The others: ${lookup('D', 'locrianNatural6')} over Dm7♭5, ${lookup('Eb', 'ionianSharp5')} over E♭maj7♯5, ${lookup('F', 'dorianSharp4')} over Fm7, ${lookup('Ab', 'lydianSharp2')} over A♭maj7 and ${lookup('B', 'ultralocrian')} over Bdim7.`,
					cites: [1]
				}
			]
		},
		{
			heading: 'Modes of melodic minor',
			blocks: [
				{
					text: `${lookup('C', 'melodicMinor')} is ${spelled(C, 'melodicMinor')}, with its raised sixth and seventh both ways.`,
					cites: [2]
				},
				{
					kind: 'table',
					caption: 'C melodic minor started from each of its notes, and the seventh chord it builds there.',
					head: ['Mode', 'Starts on', 'Notes', 'Played over'],
					rows: [
						modeRow(C, 'C', 'melodicMinor', 'Cm(maj7)'),
						modeRow(2, 'D', 'dorianFlat2', 'Dm7'),
						modeRow(3, 'E♭', 'lydianAugmented', 'E♭maj7♯5'),
						modeRow(F, 'F', 'lydianDominant', 'F7'),
						modeRow(G, 'G', 'mixolydianFlat6', 'G7'),
						modeRow(9, 'A', 'locrianNatural2', 'Am7♭5'),
						modeRow(B, 'B', 'altered', 'B7')
					]
				},
				{
					text: `Three of them fit dominant chords. ${lookup('F', 'lydianDominant')} fits F7 with a raised eleventh. ${lookup('G', 'mixolydianFlat6')} fits G7 with a flat thirteenth. ${lookup('B', 'altered')} fits B7 with every note around it altered: the ninth flat or sharp, the eleventh sharp and the thirteenth flat.`,
					cites: [2]
				},
				scaleKeys(
					C,
					'melodicMinor',
					'B Altered: the notes of C melodic minor, with B as home.',
					'One octave from B above middle C with the notes of C melodic minor marked: B, C, D, E flat, F, G, A and B. B is a square',
					B
				),
				scaleExample('B Altered', 'C melodic minor from B, up and back down', B, 'altered'),
				{
					text: `The others: ${lookup('D', 'dorianFlat2')} over Dm7, ${lookup('Eb', 'lydianAugmented')} over E♭maj7♯5 and ${lookup('A', 'locrianNatural2')} over Am7♭5.`,
					cites: [2]
				}
			]
		},
		{
			heading: 'Three more',
			blocks: [
				{
					text: `${lookup('C', 'harmonicMajor')} is the major scale with a lowered sixth: ${spelled(C, 'harmonicMajor')}. It is also harmonic minor with a raised third. Its A♭ gives it the minor iv chord, Fm, beside the major I chord, C.`,
					cites: [3]
				},
				{
					text: `${lookup('C', 'doubleHarmonic')} has two gaps of three half steps: ${spelled(C, 'doubleHarmonic')}. Its first, third, fifth and seventh notes make Cmaj7.`,
					cites: [4]
				},
				{
					text: `${lookup('A', 'hungarianMinor')} is harmonic minor with a raised fourth: ${spelled(9, 'hungarianMinor')}. It is the fourth mode of double harmonic: E double harmonic started from A. Its first, third, fifth and seventh notes make Am(maj7).`,
					cites: [4, 5]
				},
				scaleExample('C double harmonic', 'Up one octave and back down', C, 'doubleHarmonic')
			]
		}
	],
	keys: [
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'Phrygian dominant, Lydian dominant and Altered are each a mode of a C scale, so the keys you press barely change: only where you start and stop. Double harmonic last, for its two wide gaps.'
				}
			]
		}
	],
	guitar: [
		{
			heading: 'The drills',
			blocks: [
				{
					text: `Both drills stay in one position with G on string 6. Phrygian dominant starts at fret ${positionFret(G, 'phrygianDominant')} and Altered at fret ${positionFret(G, 'altered')}. Use one finger for each fret, and stretch for the odd fret out rather than moving the hand. Play either over G7.`
				}
			]
		}
	],
	cards: [
		textCard(
			'phrygian-dominant',
			'Which mode of harmonic minor is Phrygian dominant, and what does it fit?',
			'The fifth. G Phrygian dominant is C harmonic minor from G, and it fits G7 with a flat ninth.'
		),
		textCard(
			'lydian-dominant',
			'Which chord does Lydian dominant fit?',
			'A dominant seventh with a raised eleventh. F Lydian dominant is C melodic minor from F, over F7.'
		),
		textCard(
			'altered',
			'Which chord does the Altered scale fit?',
			'A dominant seventh with every note around it altered: the ninth flat or sharp, the eleventh sharp and the thirteenth flat.'
		),
		textCard(
			'harmonic-major',
			'What is harmonic major?',
			'The major scale with a lowered sixth: C D E F G A♭ B. It is also harmonic minor with a raised third.'
		)
	],
	sources: [
		SOURCES.harmonicMinorScale,
		SOURCES.jazzScale,
		SOURCES.harmonicMajorScale,
		SOURCES.doubleHarmonicScale,
		SOURCES.hungarianMinorScale
	],
	drills: MODE_DRILLS
});
