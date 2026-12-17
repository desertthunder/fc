import type { StrumPatternName } from '@fc/drills';
import { chordIntervals, parseChordSymbol } from '@fc/theory';
import { SOURCES } from './sources';
import { bothHands, handsFigure } from './two-hands';
import { textCard, written } from './written';
import type { ExampleFigure, KeyboardFigure, LessonDrill, TableFigure } from './content';
import type { Concept } from './types';

const C = 0;
const F = 5;
const A = 9;
const E = 4;
const G = 7;

/** The lowest root a chord here starts on: F below middle C. */
const LOWEST_ROOT = 53;

/** A chord symbol's notes in root position, its root from F below middle C up to the E above it. */
const notesOf = (symbol: string): number[] => {
	const { root, quality } = parseChordSymbol(symbol);
	const bottom = LOWEST_ROOT + ((root - LOWEST_ROOT + 120) % 12);
	return chordIntervals(quality).map((interval) => bottom + interval);
};

/** Chords played in turn, `beats` each. */
export const played = (title: string, detail: string, symbols: readonly string[], beats = 2): ExampleFigure => ({
	kind: 'example',
	title,
	detail,
	steps: symbols.map((symbol) => ({ beats, notes: notesOf(symbol) }))
});

/** One chord on a keyboard, its root a square, each note named as `names` spells it. */
const chordFigure = (
	symbol: string,
	names: readonly string[],
	caption: string,
	description: string
): KeyboardFigure => ({
	kind: 'keyboard',
	from: 48,
	to: 72,
	notes: notesOf(symbol).map((midi, i) => ({ midi, name: names[i], ...(i === 0 ? { root: true } : {}) })),
	caption,
	description
});

export const keysChanges = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	symbols: readonly string[]
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm,
	settings: { type: 'changes', instrument: 'keys', chords: symbols.map((chord) => ({ chord })) }
});

const guitarChanges = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	symbols: readonly string[],
	strum: StrumPatternName = 'downDownUp'
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'changes', chords: symbols.map((chord) => ({ chord })), strum }
});

const blues = (id: string, title: string, note: string, bpm: number, key: number, guitar = false): LessonDrill => ({
	id,
	title,
	note,
	instrument: guitar ? 'guitar' : 'keys',
	bpm,
	settings: guitar
		? { type: 'progression', key, scale: 'major', progression: 'blues', strum: 'shuffle' }
		: { type: 'progression', key, scale: 'major', progression: 'blues', voicing: 'led' }
});

/** The twelve bars as numerals, four to a line. */
const PLAIN = ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'I7'];

const grid = (bars: readonly string[], caption: string): TableFigure => ({
	kind: 'table',
	caption,
	head: ['Line', 'Bar 1', 'Bar 2', 'Bar 3', 'Bar 4'],
	rows: [0, 1, 2].map((line) => [String(line + 1), ...bars.slice(line * 4, line * 4 + 4)])
});

/** The numerals of the form in A: A7, D7 and E7. */
const IN_A: Readonly<Record<string, string>> = { I7: 'A7', IV7: 'D7', V7: 'E7' };
const inA = (bars: readonly string[]) => bars.map((bar) => IN_A[bar]);

/** The form with a quick change in bar 2 and a turnaround to V in bar 12. */
const QUICK_AND_TURNAROUND = PLAIN.map((bar, i) => (i === 1 ? 'IV7' : i === 11 ? 'V7' : bar));

export const twelveBarBlues: Concept = written({
	id: 'twelve-bar-blues',
	title: 'Twelve-bar blues',
	aka: ['Blues changes'],
	summary: 'Twelve bars of I7, IV7 and V7, with the quick change and the turnaround.',
	tags: ['harmony', 'form'],
	buildsOn: ['harmonic-function', 'seventh-chords'],
	sections: [
		{
			blocks: [
				{
					text: 'The twelve-bar blues is a form: twelve bars in three lines of four, built from I, IV and V. Every chord is usually a dominant seventh, so in A the three are A7, D7 and E7.',
					cites: [1]
				},
				grid(PLAIN, 'The twelve bars, four to a line. Read across, then down.'),
				{
					text: 'The first line stays on I. The second moves to IV for two bars and comes back. The third line goes V, IV, I, I: that pattern became the standard ending.',
					cites: [1]
				},
				played('Twelve-bar blues in A', 'A7, D7 and E7, four beats a bar', inA(PLAIN), 4)
			]
		},
		{
			heading: 'Quick change and turnaround',
			blocks: [
				{ text: 'The quick change puts IV in bar 2, so the first line goes I, IV, I, I.', cites: [1] },
				{
					text: 'A turnaround is a passage at the end of a section that leads into the next one. In the blues, bar 12 can end on V, which pulls you back to bar 1.',
					cites: [2]
				},
				grid(QUICK_AND_TURNAROUND, 'The same form with the quick change in bar 2 and V in bar 12.'),
				played('With the quick change and turnaround', 'D7 in bar 2, E7 in bar 12', inA(QUICK_AND_TURNAROUND), 4),
				{
					text: 'The Progressions page has its three chords as I IV V I in any key: [[progressions?key=A&scale=major&progression=1451]].'
				}
			]
		}
	],
	guitar: [
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'Both drills strum the form with the shuffle from [[swing-and-shuffle]]: down long, up short, on every beat. In A the chords are A7, D7 and E7. In E they are E7, A7 and B7.'
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'The last two drills give the left hand the root of each bar: C, F and G in C, then G, C and D in G. Counting the bars is easier when the left hand marks each change.'
				},
				handsFigure(
					36,
					60,
					[
						[36, 'C', 'L'],
						[48, 'C', 'R'],
						[52, 'E', 'R'],
						[55, 'G', 'R'],
						[58, 'B♭', 'R']
					],
					'C7 over its root: C in the left hand, C, E, G and B♭ in the right.',
					'Two octaves of keys from the C two octaves below middle C. The left hand has the low C, and the right hand C, E, G and B flat an octave above'
				)
			]
		}
	],
	cards: [
		textCard(
			'lines',
			'How do the three lines of a twelve-bar blues go?',
			'The first stays on I. The second goes to IV for two bars and comes back. The third goes V, IV, I, I.'
		),
		textCard(
			'sevenths',
			'What kind of chord is each chord of a blues, usually?',
			'A dominant seventh: A7, D7 and E7 in A.'
		),
		textCard('quick-change', 'What is the quick change?', 'IV in bar 2, so the first line goes I, IV, I, I.'),
		textCard(
			'turnaround',
			'What is a turnaround?',
			'A passage at the end of a section that leads into the next one. In the blues, bar 12 can end on V to pull you back to bar 1.'
		)
	],
	sources: [SOURCES.twelveBarBlues, SOURCES.turnaround],
	drills: [
		blues('twelve-bar-blues/c', 'Twelve-bar blues in C', 'C7, F7 and G7. Count the bars in lines of four.', 96, C),
		blues('twelve-bar-blues/f', 'Twelve-bar blues in F', 'F7, B♭7 and C7. The same numerals in a new key.', 96, F),
		bothHands(blues('', '', '', 72, C), {
			id: 'twelve-bar-blues/c-over-roots',
			title: 'Twelve-bar blues in C, over roots',
			note: 'C, F and G in the left hand, one a bar. Count the bars in lines of four.',
			left: 'roots'
		}),
		bothHands(blues('', '', '', 72, G), {
			id: 'twelve-bar-blues/g-over-roots',
			title: 'Twelve-bar blues in G, over roots',
			note: 'G, C and D in the left hand. The same numerals in a new key.',
			left: 'roots'
		}),
		blues(
			'twelve-bar-blues/a-shuffle',
			'Twelve-bar blues in A, shuffled',
			'A7, D7 and E7 with a shuffle strum.',
			90,
			A,
			true
		),
		blues(
			'twelve-bar-blues/e-shuffle',
			'Twelve-bar blues in E, shuffled',
			'E7, A7 and B7 with a shuffle strum.',
			90,
			E,
			true
		)
	]
});

export const secondaryDominants: Concept = written({
	id: 'secondary-dominants',
	title: 'Secondary dominants',
	aka: ['Applied dominants', 'Five of five'],
	summary: 'The dominant of a chord other than I, borrowed for a moment to point at it.',
	tags: ['harmony'],
	buildsOn: ['harmonic-function', 'seventh-chords'],
	sections: [
		{
			blocks: [
				{
					text: 'V7 pulls to I. A secondary dominant does the same for another chord of the key: it is the dominant of that chord, set to resolve to it. It is written with a slash, as V/V, said "five of five".',
					cites: [1]
				},
				{
					text: 'In C major, V is G, and the dominant of G is D7. D7 is not in C major: its F♯ is the note a half step below G that leads into it. So D7 to G sounds like a short visit to the key of G.',
					cites: [1]
				},
				chordFigure(
					'D7',
					['D', 'F♯', 'A', 'C'],
					'D7, V/V in C. F♯ is not in C major: it leads up to G.',
					'Two octaves of keys from the C below middle C, with D, F♯, A and C marked from the D above middle C. D, the root, is a square'
				),
				played('V/V in C', 'C, D7, G, C', ['C', 'D7', 'G', 'C'])
			]
		},
		{
			heading: 'Other targets',
			blocks: [
				{
					text: 'Any major or minor chord of the key can have one. A7 is V/ii and leads to Dm. E7 is V/vi and leads to Am. The diminished vii° is not a target, and neither is I, whose dominant is plain V.',
					cites: [1]
				},
				played('V/ii and V/vi in C', 'C, A7, Dm, E7, Am, G7, C', ['C', 'A7', 'Dm', 'E7', 'Am', 'G7', 'C'])
			]
		}
	],
	cards: [
		textCard(
			'target',
			'What does a secondary dominant do?',
			"It is the dominant of a chord other than I and resolves to it, like a short visit to that chord's key."
		),
		textCard(
			'five-of-five',
			'In C major, what is V/V, and which note marks it as outside the key?',
			'D7, the dominant of G. Its F♯ is a half step below G and leads into it.'
		),
		textCard(
			'no-target',
			'Which chords of a major key have no secondary dominant?',
			'vii°, because it is diminished, and I, whose dominant is plain V.'
		)
	],
	sources: [SOURCES.secondaryChord],
	drills: [
		keysChanges('secondary-dominants/v-of-v', 'V/V in C', 'C, D7, G, C. Hear F♯ pull up to G.', 72, [
			'C',
			'D7',
			'G',
			'C'
		]),
		keysChanges('secondary-dominants/v-of-ii', 'V/ii in C', 'C, A7, Dm, G7. C♯ leads up to D.', 72, [
			'C',
			'A7',
			'Dm',
			'G7'
		]),
		keysChanges('secondary-dominants/v-of-vi', 'V/vi in C', 'C, E7, Am, F. G♯ leads up to A.', 72, [
			'C',
			'E7',
			'Am',
			'F'
		])
	]
});

export const borrowedChords: Concept = written({
	id: 'borrowed-chords',
	title: 'Borrowed chords',
	aka: ['Modal mixture'],
	summary: 'Chords taken from the parallel minor or major key.',
	tags: ['harmony'],
	buildsOn: ['harmonic-function', 'natural-minor'],
	sections: [
		{
			blocks: [
				{
					text: 'A parallel major and minor share a home note: C major and C minor. Borrowing takes a chord from one and uses it in the other. It changes the color of a chord, not its job.',
					cites: [1]
				},
				{
					text: 'Most borrowing goes from minor into major. iv takes the flat sixth: Fm in C major, with A♭ in place of A. ♭VI, ♭III and ♭VII lower their roots: A♭, E♭ and B♭ in C. The flat before the numeral means the root is a half step lower than in major.',
					cites: [1]
				},
				chordFigure(
					'Fm',
					['F', 'A♭', 'C'],
					'Fm, iv borrowed from C minor. A♭ replaces the A of F major.',
					'Two octaves of keys from the C below middle C, with F, A♭ and C marked from the F below middle C. F, the root, is a square'
				),
				played('IV, then iv, in C', 'C, F, Fm, C', ['C', 'F', 'Fm', 'C']),
				played('♭VI and ♭VII in C', 'C, A♭, B♭, C', ['C', 'A♭', 'B♭', 'C'])
			]
		},
		{
			heading: 'The other way',
			blocks: [
				{
					text: 'A minor piece that ends on a major I has borrowed it from the parallel major. That ending is called a Picardy third.',
					cites: [1]
				}
			]
		}
	],
	guitar: [
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'Two borrowed chords that sit well on the open strings. In D, C is ♭VII, borrowed from D minor. In G, Cm is iv, borrowed from G minor: play it as a barre chord at fret 3.'
				}
			]
		}
	],
	cards: [
		textCard(
			'parallel',
			'Where does a borrowed chord come from?',
			'The parallel key, the one with the same home note. C major borrows from C minor.'
		),
		textCard('color', 'Does borrowing a chord change its job?', "No. It changes the chord's color."),
		textCard(
			'flat-numeral',
			'What does the flat in ♭VII mean?',
			'The root is a half step lower than in major: B♭, not B, in C.'
		),
		textCard(
			'picardy',
			'What is a Picardy third?',
			'A minor piece that ends on a major I, borrowed from the parallel major.'
		)
	],
	sources: [SOURCES.modalMixture],
	drills: [
		keysChanges('borrowed-chords/iv-in-c', 'IV, then iv, in C', 'C, F, Fm, C. Only A moves, down to A♭.', 72, [
			'C',
			'F',
			'Fm',
			'C'
		]),
		keysChanges('borrowed-chords/flat-vi-flat-vii', '♭VI and ♭VII in C', 'C, A♭, B♭, C. Two roots from C minor.', 72, [
			'C',
			'A♭',
			'B♭',
			'C'
		]),
		guitarChanges('borrowed-chords/d-flat-vii', '♭VII in D', 'D, C, G, D. C is borrowed from D minor.', 72, [
			'D',
			'C',
			'G',
			'D'
		]),
		guitarChanges('borrowed-chords/g-minor-iv', 'iv in G', 'G, C, Cm, G. Move from C to the Cm barre.', 66, [
			'G',
			'C',
			'Cm',
			'G'
		])
	]
});

export const modulation: Concept = written({
	id: 'modulation',
	title: 'Modulation',
	aka: ['Key change'],
	summary: 'Changing key, through a chord both keys share or straight across.',
	tags: ['harmony'],
	buildsOn: ['circle-of-fifths', 'secondary-dominants'],
	sections: [
		{
			blocks: [
				{
					text: 'A modulation changes the key: the home note moves, and the music settles there. Most go to a closely related key, one whose key signature differs by at most one sharp or flat. On the circle of fifths those are the neighbors.',
					cites: [1]
				},
				{
					kind: 'circle',
					picked: 'C',
					caption: 'C major is picked. G, its neighbor, is one sharp away. D is two steps around, two sharps away.',
					description:
						'The twelve major keys around a circle, C at the top, sharps adding clockwise. C is picked, and G and F beside it are marked. D is two places clockwise from C'
				}
			]
		},
		{
			heading: 'Through a shared chord',
			blocks: [
				{
					text: 'Neighbors on the circle share four triads. A pivot chord is one of them, heard in the old key and taken in the new one. C major and G major share C, Em, G and Am. Am is vi in C and ii in G, so it can lead to D7, the V of G.',
					cites: [1]
				},
				played('C to G through Am', 'C, F, Am, D7, G', ['C', 'F', 'Am', 'D7', 'G'])
			]
		},
		{
			heading: 'Straight across',
			blocks: [
				{
					text: 'A direct modulation ends a phrase in the old key and starts the next one in the new key, with nothing between. In pop songs this often comes near the end, lifting the last chorus into a new key.',
					cites: [1]
				},
				played('C, then D', 'C, F, G7, C, then D, G, A7, D', ['C', 'F', 'G7', 'C', 'D', 'G', 'A7', 'D'])
			]
		}
	],
	cards: [
		textCard(
			'or-visit',
			'How is a modulation different from a secondary dominant?',
			'A secondary dominant visits another key for a moment. A modulation moves the home note and the music settles there.'
		),
		textCard(
			'related',
			'Which keys is a modulation most likely to go to?',
			'Closely related keys, whose key signature differs by at most one sharp or flat. They are the neighbors on the circle of fifths.'
		),
		textCard(
			'pivot',
			'What is a pivot chord?',
			'A chord both keys share, heard in the old key and taken in the new one. Am is vi in C and ii in G.'
		),
		textCard(
			'direct',
			'What is a direct modulation?',
			'One phrase ends in the old key and the next starts in the new one, with nothing between.'
		)
	],
	sources: [SOURCES.modulation],
	drills: [
		keysChanges('modulation/c-to-g', 'C to G through Am', 'C, F, Am, D7, G. Am belongs to both keys.', 72, [
			'C',
			'F',
			'Am',
			'D7',
			'G',
			'G'
		]),
		keysChanges('modulation/c-to-f', 'C to F through C7', 'C, Am, C7, F. C7 is I in C turned into V of F.', 72, [
			'C',
			'Am',
			'C7',
			'F'
		]),
		keysChanges('modulation/c-then-d', 'C, then D', 'C, F, G7, C, then up a step: D, G, A7, D.', 72, [
			'C',
			'F',
			'G7',
			'C',
			'D',
			'G',
			'A7',
			'D'
		])
	]
});
