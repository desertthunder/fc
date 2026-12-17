import type { TabNote } from '@fc/drills';
import { keysChanges, played } from './outside-the-key';
import { positionTab } from './guitar-concepts';
import { SOURCES } from './sources';
import { bothHands, handsFigure } from './two-hands';
import { textCard, written } from './written';
import type { ExampleFigure, KeyboardFigure, TableFigure } from './content';
import type { Concept } from './types';

/** Chords as written MIDI notes, played in turn, `beats` each. */
const voiced = (title: string, detail: string, chords: readonly (readonly number[])[], beats = 2): ExampleFigure => ({
	kind: 'example',
	title,
	detail,
	steps: chords.map((notes) => ({ beats, notes }))
});

/** Keys from the C below middle C up two octaves, with `notes` marked. */
const keyboard = (notes: KeyboardFigure['notes'], caption: string, description: string): KeyboardFigure => ({
	kind: 'keyboard',
	from: 48,
	to: 72,
	notes,
	caption,
	description
});

/**
 * G7 and D♭7 voiced so their shared notes fall on the same two keys: B (C♭ in D♭7) below middle C, and the F above
 * it. A test reads these figures to check the two chords share their third and seventh.
 */
const G7 = keyboard(
	[
		{ midi: 55, name: 'G', root: true },
		{ midi: 59, name: 'B', says: 'the third, shared with D♭7' },
		{ midi: 62, name: 'D' },
		{ midi: 65, name: 'F', says: 'the seventh, shared with D♭7' }
	],
	'G7, V7 in C. B is its third and F its seventh.',
	'Two octaves of keys from the C below middle C, with G, B, D and F marked from the G below middle C. G, the root, is a square'
);

const D_FLAT_7 = keyboard(
	[
		{ midi: 49, name: 'D♭', root: true },
		{ midi: 59, name: 'C♭', says: 'the seventh, shared with G7' },
		{ midi: 65, name: 'F', says: 'the third, shared with G7' },
		{ midi: 68, name: 'A♭' }
	],
	'D♭7, the tritone substitute. Its seventh, C♭, is the same key as B, and its third is the same F.',
	'Two octaves of keys from the C below middle C, with D♭ marked near the bottom and C♭, F and A♭ marked from the B below middle C. D♭, the root, is a square. C♭ and F are the same keys G7 uses for B and F'
);

export const tritoneSubstitution: Concept = written({
	id: 'tritone-substitution',
	title: 'Tritone substitution',
	aka: ['Tritone sub', '♭II7'],
	summary: 'Swap a dominant seventh for the one a tritone away: they share their third and seventh.',
	tags: ['harmony'],
	buildsOn: ['ii-v-i', 'secondary-dominants'],
	sections: [
		{
			blocks: [
				{
					text: 'A tritone substitution replaces a dominant seventh chord with the dominant seventh whose root is a tritone away, six half steps. In C major, D♭7 can stand in for G7 before C. As a numeral, V7 becomes ♭II7.',
					cites: [1]
				},
				{
					text: 'It works because the two chords share the notes that matter. The third and seventh of G7 are B and F, a tritone apart, and that tritone is what pulls toward C. D♭7 has the same two notes the other way round: F is its third and C♭, which sounds as B, is its seventh.',
					cites: [1]
				},
				G7,
				D_FLAT_7
			]
		},
		{
			heading: 'In ii V I',
			blocks: [
				{
					text: 'In Dm7, G7, Cmaj7, swap G7 for D♭7. The roots now fall by half steps, D, D♭, C, in place of the leap down a fifth from G to C. The chord does the same job, so the progression still lands home.',
					cites: [1]
				},
				played('ii V I in C', 'Dm7, G7, Cmaj7', ['Dm7', 'G7', 'Cmaj7', 'Cmaj7']),
				played('With the tritone substitute', 'Dm7, D♭7, Cmaj7', ['Dm7', 'D♭7', 'Cmaj7', 'Cmaj7'])
			]
		}
	],
	cards: [
		textCard(
			'pull',
			'Why does G7 pull to C?',
			'Its third and seventh, B and F, are a tritone apart, and that tritone pulls toward C.'
		),
		textCard(
			'swap',
			'Which chord can stand in for G7 before C?',
			'D♭7, the dominant seventh whose root is a tritone away. As a numeral, V7 becomes ♭II7.'
		),
		textCard(
			'shared-notes',
			'Why can D♭7 replace G7?',
			'They share their third and seventh. G7 has B and F. D♭7 has F and C♭, which sounds as B.'
		),
		textCard(
			'bass',
			'What does a tritone substitution do to the bass of Dm7, G7, Cmaj7?',
			'The roots fall by half steps, D, D♭, C, in place of the leap down a fifth from G to C.'
		)
	],
	sources: [SOURCES.tritoneSubstitution],
	drills: [
		keysChanges(
			'tritone-substitution/ii-v-i-in-c',
			'ii ♭II7 I in C',
			'Dm7, D♭7, Cmaj7. The roots fall by half steps.',
			72,
			['Dm7', 'D♭7', 'Cmaj7', 'Cmaj7']
		),
		keysChanges(
			'tritone-substitution/both-in-c',
			'G7, then D♭7, in C',
			'The same ii V I twice: with G7, then with D♭7. Hold on to B and F.',
			72,
			['Dm7', 'G7', 'Cmaj7', 'Cmaj7', 'Dm7', 'D♭7', 'Cmaj7', 'Cmaj7']
		),
		keysChanges('tritone-substitution/ii-v-i-in-f', 'ii ♭II7 I in F', 'Gm7, G♭7, Fmaj7. The same move in F.', 72, [
			'Gm7',
			'G♭7',
			'Fmaj7',
			'Fmaj7'
		])
	]
});

/** Open A on string 5 under each of `frets` on string 4, in eighth notes. */
const overOpenA = (frets: readonly number[]): TabNote[] =>
	frets.flatMap((fret): TabNote[] => [
		{ string: 5, fret: 0, length: 0.5, stroke: 'down' },
		{ string: 4, fret, length: 0.5, stroke: 'up' }
	]);

export const pedalPointsAndDrones: Concept = written({
	id: 'pedal-points-and-drones',
	title: 'Pedal points and drones',
	aka: ['Pedal tone', 'Drone'],
	summary: 'One note held or repeated while the chords above it change.',
	tags: ['harmony'],
	buildsOn: ['chords-in-a-key'],
	sections: [
		{
			blocks: [
				{
					text: 'A pedal point is a note held or repeated, usually in the bass, while the harmony above it moves. It starts as part of the chord. The chords then change and some of them clash with it, until the harmony comes back to a chord it fits.',
					cites: [1]
				},
				{
					text: 'Most pedals sit on the tonic or the dominant: C or G in C major. A pedal in a higher part than the bass is an inverted pedal.',
					cites: [1]
				},
				keyboard(
					[
						{ midi: 48, name: 'C', root: true, says: 'the pedal' },
						{ midi: 55, name: 'G' },
						{ midi: 59, name: 'B' },
						{ midi: 62, name: 'D' }
					],
					'G over a held C. C is not a note of G, so the two clash until the chords return to C.',
					'Two octaves of keys from the C below middle C. The lowest C is a square, the pedal, with G, B and D marked above it'
				),
				voiced('Tonic pedal in C', 'C held under C, F, G and C', [
					[48, 52, 55, 60],
					[48, 53, 57, 60],
					[48, 55, 59, 62],
					[48, 52, 55, 60]
				]),
				voiced('Dominant pedal in C', 'G held under C, Dm and G7, then C', [
					[43, 48, 52, 55],
					[43, 50, 53, 57],
					[43, 47, 50, 53],
					[48, 52, 55, 60]
				])
			]
		},
		{
			heading: 'Drones',
			blocks: [
				{
					text: 'A drone is a note or chord that sounds through most or all of a piece. The difference is length: a drone is a long pedal point, and it does not have to resolve. Bagpipes sound up to three drones, and in Indian music the tanpura holds one under the melody.',
					cites: [1, 2]
				}
			]
		}
	],
	guitar: [
		{
			heading: 'The drill',
			blocks: [
				{
					text: 'The open A string is the drone. Pick it on every down stroke and play a melody on the D string on every up stroke: E, F♯ and G against the A that never stops.'
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'In the last drill the left hand holds C, the C below middle C, for the whole drill, while the right hand plays C, F, G and C above it. Keep the key down and listen for G to clash with it.'
				},
				handsFigure(
					48,
					72,
					[
						[48, 'C', 'L'],
						[59, 'B', 'R'],
						[62, 'D', 'R'],
						[67, 'G', 'R']
					],
					'G over a pedal on C: C held in the left hand, B, D and G in the right.',
					'Two octaves of keys from the C below middle C. The left hand holds the low C, and the right hand has B, D and G'
				)
			]
		}
	],
	cards: [
		textCard(
			'clash',
			'What happens to the chords above a pedal point?',
			'They change, and some clash with the held note until the harmony comes back to a chord it fits.'
		),
		textCard('which-note', 'Which notes do most pedals sit on?', 'The tonic or the dominant: C or G in C major.'),
		textCard('inverted', 'What is an inverted pedal?', 'A pedal in a higher part than the bass.'),
		textCard(
			'drone',
			'How is a drone different from a pedal point?',
			'It is longer. It sounds through most or all of a piece and does not have to resolve.'
		)
	],
	sources: [SOURCES.pedalPoint, SOURCES.drone],
	drills: [
		keysChanges('pedal-points/tonic-in-c', 'Tonic pedal in C', 'C, F/C, G/C, C. The bass stays on C.', 72, [
			'C',
			'F/C',
			'G/C',
			'C'
		]),
		keysChanges(
			'pedal-points/dominant-in-c',
			'Dominant pedal in C',
			'C/G, Dm/G, G7, then C. G stays in the bass.',
			72,
			['C/G', 'Dm/G', 'G7', 'C']
		),
		bothHands(keysChanges('', '', '', 60, ['C', 'F', 'G', 'C']), {
			id: 'pedal-points/c-over-a-pedal',
			title: 'C, F, G, C over a pedal on C',
			note: 'The left hand holds C from the first beat to the last. Only the right hand moves.',
			left: { pedal: 'C' }
		}),
		positionTab(
			'pedal-points/open-a-drone',
			'Open A drone',
			'Open A on every down stroke, a melody on the D string on every up stroke.',
			80,
			overOpenA([2, 4, 5, 4, 2, 4, 2, 0])
		)
	]
});

/** The Tonnetz app, where these moves are walked one triangle at a time. */
const TONNETZ_APP = '[Tonnetz](https://tntz.functionalcomposer.dev)';

const MOVES: TableFigure = {
	kind: 'table',
	caption: 'The three moves from C major. Each changes one note and keeps two.',
	head: ['Move', 'From', 'To', 'The note that moves'],
	rows: [
		['P, parallel', 'C', 'Cm', 'E down a half step to E♭'],
		['L, leading tone', 'C', 'Em', 'C down a half step to B'],
		['R, relative', 'C', 'Am', 'G up a whole step to A']
	]
};

export const tonnetzMoves: Concept = written({
	id: 'tonnetz-moves',
	title: 'Tonnetz moves',
	aka: ['P, L and R', 'Neo-Riemannian moves'],
	summary: 'The three moves that change one note of a triad: parallel, leading tone and relative.',
	tags: ['harmony'],
	buildsOn: ['triads', 'voice-leading'],
	sections: [
		{
			blocks: [
				{
					text: 'Three moves turn a major or minor triad into another one by changing a single note. The other two notes stay put, so each move is the smallest voice leading there is. They are called P, L and R.',
					cites: [1]
				},
				MOVES,
				{
					text: 'From a minor triad each move runs the other way: P raises the third, L raises the fifth and R lowers the root. So doing the same move twice brings you back where you started.',
					cites: [1]
				},
				keyboard(
					[
						{ midi: 60, name: 'C', root: true },
						{ midi: 64, name: 'E', says: 'P lowers it to E♭' },
						{ midi: 67, name: 'G', says: 'R raises it to A' }
					],
					'C major. P moves E, L moves C and R moves G.',
					'Two octaves of keys from the C below middle C, with middle C, E and G marked. C, the root, is a square'
				),
				voiced('P, L and R from C', 'C, Cm, C, Em, C, Am, C', [
					[60, 64, 67],
					[60, 63, 67],
					[60, 64, 67],
					[59, 64, 67],
					[60, 64, 67],
					[60, 64, 69],
					[60, 64, 67]
				])
			]
		},
		{
			heading: 'On the Tonnetz',
			blocks: [
				{
					text: 'The Tonnetz is a grid of notes laid out by fifths and thirds. Each triangle on it is a major or minor triad, and two triangles that share a side share two notes. So P, L and R are the three steps to a neighboring triangle.',
					cites: [1]
				},
				{
					text: `Chains of moves travel across the grid. R then L, again and again, walks C, Am, F, Dm, B♭: down the circle of fifths, one note at a time. Try it in ${TONNETZ_APP}.`
				},
				voiced('R and L in turn', 'C, Am, F, Dm, B♭', [
					[60, 64, 67],
					[60, 64, 69],
					[60, 65, 69],
					[62, 65, 69],
					[62, 65, 70]
				])
			]
		}
	],
	cards: [
		textCard(
			'one-note',
			'What do the P, L and R moves have in common?',
			'Each changes one note of a major or minor triad and keeps the other two.'
		),
		textCard(
			'from-c',
			'Where do P, L and R take C major?',
			'P lowers E to E♭ for Cm. L lowers C to B for Em. R raises G to A for Am.'
		),
		textCard(
			'twice',
			'What happens when you do the same move twice?',
			'You are back where you started. From a minor triad each move runs the other way.'
		),
		textCard(
			'r-then-l',
			'Where does R then L, again and again, go from C?',
			'C, Am, F, Dm, B♭: down the circle of fifths, one note at a time.'
		)
	],
	sources: [SOURCES.neoRiemannian],
	drills: [
		keysChanges(
			'tonnetz-moves/p-l-r-from-c',
			'P, L and R from C',
			'C, Cm, C, Em, C, Am. One note moves each time.',
			72,
			['C', 'Cm', 'C', 'Em', 'C', 'Am', 'C', 'C']
		),
		keysChanges('tonnetz-moves/r-and-l', 'R and L in turn', 'C, Am, F, Dm, B♭, Gm, E♭, Cm. R, L, R, L.', 72, [
			'C',
			'Am',
			'F',
			'Dm',
			'B♭',
			'Gm',
			'E♭',
			'Cm'
		]),
		keysChanges('tonnetz-moves/p-and-l', 'P and L in turn', 'C, Cm, A♭, A♭m, E, Em, then back to C.', 72, [
			'C',
			'Cm',
			'A♭',
			'A♭m',
			'E',
			'Em',
			'C',
			'C'
		])
	]
});
