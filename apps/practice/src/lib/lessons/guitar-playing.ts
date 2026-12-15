import type { TabNote, TabStroke } from '@fc/drills';
import type { FretDot } from '@fc/ui';
import { SOURCES } from './sources';
import type { Lesson, LessonDrill } from './types';

/** Every guitar lesson starts its drills here. */
const START_BPM = 60;
/** The last drill of a lesson is its first one again, at this tempo. */
const FASTER_BPM = 80;

const tab = (id: string, title: string, note: string, bpm: number, notes: readonly TabNote[]): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'tab', instrument: 'guitar', notes }
});

/** Notes in order, `[string, fret]` each, all one length. */
const line = (places: readonly (readonly [number, number])[], length = 1): TabNote[] =>
	places.map(([string, fret]) => ({ string, fret, length }));

/** The same notes picked down, up, down, up, starting with a downstroke. */
const alternate = (notes: readonly TabNote[]): TabNote[] =>
	notes.map((note, i) => ({ ...note, stroke: (i % 2 === 0 ? 'down' : 'up') satisfies TabStroke }));

/** Strings 6 to 1 and back, open. */
const OPEN_STRINGS = line([
	[6, 0],
	[5, 0],
	[4, 0],
	[3, 0],
	[2, 0],
	[1, 0],
	[1, 0],
	[2, 0],
	[3, 0],
	[4, 0],
	[5, 0],
	[6, 0]
]);

/** The natural notes on strings 6, 5 and 4 up to fret 3, from low E to F. */
const LOW_NATURALS: readonly (readonly [number, number])[] = [
	[6, 0],
	[6, 1],
	[6, 3],
	[5, 0],
	[5, 2],
	[5, 3],
	[4, 0],
	[4, 2],
	[4, 3]
];

/** The natural notes on strings 3, 2 and 1 up to fret 3, from G to high G. */
const HIGH_NATURALS: readonly (readonly [number, number])[] = [
	[3, 0],
	[3, 2],
	[2, 0],
	[2, 1],
	[2, 3],
	[1, 0],
	[1, 1],
	[1, 3]
];

/** Up, then back down without playing the top note twice. */
const upAndDown = (places: readonly (readonly [number, number])[]) => [...places, ...places.slice(0, -1).reverse()];

/** Natural notes to fret 3, as fretboard dots. The figure counts strings from low E at 0. */
const NATURAL_DOTS: FretDot[] = [
	['E', 'F', 'G'],
	['A', 'B', 'C'],
	['D', 'E', 'F'],
	['G', 'A'],
	['B', 'C', 'D'],
	['E', 'F', 'G']
].flatMap((names, string) => {
	const frets = [
		[0, 1, 3],
		[0, 2, 3],
		[0, 2, 3],
		[0, 2],
		[0, 1, 3],
		[0, 1, 3]
	][string];
	return names.map((label, i) => ({ string, fret: frets[i], role: 'tone' as const, label }));
});

export const neckAndOpenStrings: Lesson = {
	id: 'neck-and-open-strings',
	title: 'The neck and the open strings',
	summary: 'String names and numbers, frets, tuning, and how to read a chord diagram and tab.',
	sections: [
		{
			blocks: [
				{
					text: 'A guitar has six strings. From the thickest to the thinnest they are tuned E2, A2, D3, G3, B3 and E4. Each string is a perfect fourth above the one before it, except G to B, which is a major third.',
					cites: [1]
				},
				{
					text: 'Guitarists number the strings from the thinnest. String 1 is high E and string 6 is low E. String 6 is the one nearest your face when you play.',
					cites: [2]
				},
				{
					text: 'Guitar music is written an octave above where it sounds. Low E is written on the third ledger line below the treble staff.'
				}
			]
		},
		{
			heading: 'Frets',
			blocks: [
				{
					text: 'Each fret raises a string by a half step. Press just behind the fret wire with a fingertip, not on top of it, and the string sounds that fret. Fret 0 is the open string.'
				},
				{
					text: 'Between frets 0 and 3 every string holds two or three natural notes. On the low E string those are E at fret 0, F at fret 1 and G at fret 3. F is one fret above E because E to F is a half step. Every other step between neighbors is a whole step, two frets.'
				},
				{
					kind: 'fretboard',
					from: 0,
					to: 3,
					dots: NATURAL_DOTS,
					caption: 'The natural notes from the open strings to fret 3.',
					description:
						'Frets 0 to 3 on all six strings. Low E string: E, F at fret 1, G at fret 3. A string: A, B at fret 2, C at fret 3. D string: D, E at fret 2, F at fret 3. G string: G, A at fret 2. B string: B, C at fret 1, D at fret 3. High E string: E, F at fret 1, G at fret 3'
				}
			]
		},
		{
			heading: 'Tuning',
			blocks: [
				{
					text: 'Tune each open string to its note with a tuner before you play. To check one string against another, fret the lower string at fret 5 and it should match the next open string. The G string is the exception: its fourth fret matches the open B, because G to B is a third and not a fourth.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Reading a chord diagram',
			blocks: [
				{
					text: 'A chord diagram is the neck standing up, facing you. The vertical lines are the strings, with low E on the left. The horizontal lines are the frets, and the thick line at the top is the nut. A dot is a place to press, and a number by it is the finger: 1 for the index finger to 4 for the little finger.',
					cites: [3]
				},
				{
					text: 'An O above a string means play it open. An X means leave it silent. A number such as 5 beside the top fret means the shape starts at that fret, not at the nut.',
					cites: [3]
				},
				{
					kind: 'chords',
					chords: [
						{ name: 'Em', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
						{ name: 'C', frets: [null, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] }
					],
					note: 'Em plays all six strings. C leaves out the low E string, marked X. Lesson 3 teaches both.',
					caption: 'Two chord diagrams, to read rather than play yet.',
					description:
						'Two chord diagrams. Em: all six strings, with the A and D strings at fret 2. C: the low E string silent, A string at fret 3, D string at fret 2, G open, B string at fret 1, high E open'
				}
			]
		},
		{
			heading: 'Reading tab',
			blocks: [
				{
					text: 'Tab draws one line for each string. String 1, high E, is the top line, the way you see the strings when you look down at the guitar. A number on a line is the fret to press on that string, and 0 is the open string.',
					cites: [3, 4]
				},
				{
					text: 'Tab on its own usually leaves the rhythm out. In these drills each number sits where it falls in the bar, and the staff switch above the tab shows the same notes in treble clef.',
					cites: [4]
				},
				{
					kind: 'tab',
					bars: [
						[6, 5, 4, 3, 2, 1].map((string, at) => ({ string, fret: 0, at })),
						[3, 2, 1].flatMap((string, i) => [
							{ string, fret: 0, at: i * 2 },
							{ string, fret: string === 3 ? 2 : 1, at: i * 2 + 1 }
						])
					],
					slots: 8,
					noteNames: true,
					caption: 'The open strings from low to high, then two notes on each of the top three strings.',
					description:
						'Two bars of tab. Bar 1: the six open strings, low E to high E. Bar 2: the G string open and at fret 2, the B string open and at fret 1, then the high E string open and at fret 1'
				}
			]
		}
	],
	sources: [SOURCES.standardTuning, SOURCES.stringNames, SOURCES.guitarNotation, SOURCES.guitarTab],
	drills: [
		tab(
			'neck-and-open-strings/open-strings',
			'Open strings by name',
			'Each open string once, low E to high E and back. Say its name as you play it.',
			START_BPM,
			OPEN_STRINGS
		),
		tab(
			'neck-and-open-strings/low-naturals',
			'Natural notes on strings 6, 5 and 4',
			'E to F and back, frets 0 to 3. Use the finger that matches the fret: 1 for fret 1, 2 for fret 2, 3 for fret 3.',
			START_BPM,
			line(upAndDown(LOW_NATURALS))
		),
		tab(
			'neck-and-open-strings/high-naturals',
			'Natural notes on strings 3, 2 and 1',
			'G to high G and back. The B string has C at fret 1, so the half step from B to C is one fret.',
			START_BPM,
			line(upAndDown(HIGH_NATURALS))
		),
		tab(
			'neck-and-open-strings/open-strings-faster',
			'Open strings by name, faster',
			'The first drill again. Let each string ring until the next one sounds.',
			FASTER_BPM,
			OPEN_STRINGS
		)
	]
};

/** One bar of quarter-note downstrokes on each open string, low E to high E. */
const QUARTER_DOWNS: TabNote[] = [6, 5, 4, 3, 2, 1].flatMap((string) =>
	Array.from({ length: 4 }, () => ({ string, fret: 0, stroke: 'down' as const }))
);

/** Eighth notes on the G string: two bars open, two bars at fret 2. */
const ONE_STRING_EIGHTHS = alternate([
	...Array.from({ length: 16 }, () => ({ string: 3, fret: 0, length: 0.5 })),
	...Array.from({ length: 16 }, () => ({ string: 3, fret: 2, length: 0.5 }))
]);

/** Open-string pairs in eighths: two notes on each string, then one. */
const CROSSINGS = alternate(
	line(
		[
			...Array.from({ length: 2 }, () => [
				[4, 0],
				[4, 0],
				[3, 0],
				[3, 0]
			]),
			...Array.from({ length: 2 }, () => [
				[3, 0],
				[3, 0],
				[2, 0],
				[2, 0]
			]),
			...Array.from({ length: 4 }, () => [
				[4, 0],
				[3, 0]
			]),
			...Array.from({ length: 4 }, () => [
				[3, 0],
				[2, 0]
			])
		].flat() as [number, number][],
		0.5
	)
);

/** Frets 5, 6, 7 and 8 on each string, low E to high E, then 8 to 5 on the way back. */
const FIFTH_POSITION = alternate(
	line(
		[
			...[6, 5, 4, 3, 2, 1].flatMap((string) => [5, 6, 7, 8].map((fret) => [string, fret] as const)),
			...[1, 2, 3, 4, 5, 6].flatMap((string) => [8, 7, 6, 5].map((fret) => [string, fret] as const))
		],
		0.5
	)
);

export const pickingDownAndUp: Lesson = {
	id: 'picking-down-and-up',
	title: 'Picking: down and up',
	summary: 'Downstrokes, alternate picking and crossing strings, before any chord.',
	sections: [
		{
			blocks: [
				{
					text: 'Every later lesson picks notes, so this one trains the picking hand on its own. Hold the pick between the pad of your thumb and the side of your index finger, with the index finger pointing toward the tip. Let only a little of the tip show for single notes. Hold it firmly but not tightly: too tight and the hand cramps, too loose and the pick slips.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Down and up',
			blocks: [
				{
					text: 'A downstroke moves the pick toward the floor and an upstroke moves it back toward your face. Tab marks each note with the stroke to use.',
					cites: [2]
				},
				{
					text: 'The marks are the same signs as down-bow and up-bow in string parts: a square bracket open at the bottom for a downstroke and a V for an upstroke. A violinist reads them as the direction of the bow, and a guitarist as the direction of the pick.',
					cites: [3]
				},
				{
					kind: 'tab',
					bars: [
						[0, 2, 4, 6].map((at) => ({ string: 3, fret: 0, at, stroke: 'down' as const })),
						Array.from({ length: 8 }, (_, at) => ({
							string: 3,
							fret: 0,
							at,
							stroke: at % 2 === 0 ? ('down' as const) : ('up' as const)
						}))
					],
					caption: 'Quarter notes picked down, then eighth notes picked down and up.',
					description:
						'Two bars of tab on the open G string. Bar 1: four quarter notes, each a downstroke. Bar 2: eight eighth notes, down and up in turn'
				}
			]
		},
		{
			heading: 'Alternate picking',
			blocks: [
				{
					text: 'Alternate picking keeps down and up strictly in turn. In eighth notes the downstroke falls on the beat and the upstroke between beats. The hand keeps that swing even when a note is left out, so it stays in time.',
					cites: [4]
				},
				{
					text: 'Keep the motion small. The pick only needs to pass just beyond the string, so it is ready for the stroke back.'
				}
			]
		},
		{
			heading: 'Crossing strings',
			blocks: [
				{
					text: 'Moving to the next string does not change the order of strokes. After a downstroke on the D string the next note is an upstroke, whether it is on the D string or the G string. Crossing on every note is harder than crossing every second note, so the drills take them in that order.',
					cites: [4]
				},
				{
					text: 'The last drill adds the fretting hand. Put the index finger at fret 5 and give each finger its own fret: 1 at fret 5, 2 at 6, 3 at 7, 4 at 8. This is fifth position. Play the four frets on each string from low E to high E, then come back.'
				}
			]
		}
	],
	sources: [SOURCES.holdAPick, SOURCES.readingTab, SOURCES.bowStroke, SOURCES.alternatePicking],
	drills: [
		tab(
			'picking-down-and-up/quarter-downs',
			'Quarter-note downstrokes',
			'Four downstrokes on each open string, low E to high E. Every stroke the same size and the same loudness.',
			START_BPM,
			QUARTER_DOWNS
		),
		tab(
			'picking-down-and-up/one-string-eighths',
			'Alternate eighths on one string',
			'Down on the beat, up between beats. Two bars on the open G string, then two at fret 2.',
			START_BPM,
			ONE_STRING_EIGHTHS
		),
		tab(
			'picking-down-and-up/two-string-crossings',
			'Crossing two strings',
			'Two notes on each string, then one. The strokes keep alternating when the string changes.',
			START_BPM,
			CROSSINGS
		),
		tab(
			'picking-down-and-up/fifth-position',
			'1-2-3-4 in fifth position',
			'One finger per fret from fret 5, alternate picking all the way. Each string starts on a downstroke.',
			START_BPM,
			FIFTH_POSITION
		),
		tab(
			'picking-down-and-up/quarter-downs-faster',
			'Quarter-note downstrokes, faster',
			'The first drill again. Keep the strokes as even as they were at 60.',
			FASTER_BPM,
			QUARTER_DOWNS
		)
	]
};
