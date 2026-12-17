import {
	BEND_SEMITONES,
	type StrumPatternName,
	type TabFinger,
	type TabNote,
	type TabRest,
	type TabStroke
} from '@fc/drills';
import { type CagedForm, harmonicNote, NOTE_NAMES_SHARP, pitchClass, TUNINGS } from '@fc/theory';
import type { FretDot, FretHarmonic, TabBar } from '@fc/ui';
import { SOURCES } from './sources';
import { written } from './compose';
import type { ChordShape, Lesson, LessonDrill } from './content';
import type { Concept } from './types';

/** Every guitar drill list starts here. */
const START_BPM = 60;
/** The last guitar drill of a concept is its first one again, at this tempo. */
const FASTER_BPM = 80;

const tab = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	notes: readonly (TabNote | TabRest)[]
): LessonDrill => ({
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

export const neckAndOpenStrings: Concept = written({
	id: 'neck-and-open-strings',
	title: 'The neck and the open strings',
	summary: 'String names and numbers, frets, tuning, and how to read a chord diagram and tab.',
	tags: ['technique'],
	buildsOn: [],
	guitar: [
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
					note: 'Em plays all six strings. C leaves out the low E string, marked X. Both are open chords.',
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
});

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

export const pickingDownAndUp: Concept = written({
	id: 'picking-down-and-up',
	title: 'Picking: down and up',
	summary: 'Downstrokes, alternate picking and crossing strings, before any chord.',
	tags: ['technique'],
	buildsOn: ['neck-and-open-strings'],
	guitar: [
		{
			blocks: [
				{
					text: 'Almost everything on guitar picks notes, so this trains the picking hand on its own. Hold the pick between the pad of your thumb and the side of your index finger, with the index finger pointing toward the tip. Let only a little of the tip show for single notes. Hold it firmly but not tightly: too tight and the hand cramps, too loose and the pick slips.',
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
});

const changes = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	chords: readonly string[],
	strum?: StrumPatternName
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'changes', chords: chords.map((chord) => ({ chord })), ...(strum ? { strum } : {}) }
});

/** The open shapes of Open chords and Strumming, fingered as the player's chord diagrams finger them. */
export const OPEN_CHORDS = {
	Em: { name: 'Em', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 1, 2, 0, 0, 0] },
	Am: { name: 'Am', frets: [null, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
	E: { name: 'E', frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
	A: { name: 'A', frets: [null, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
	D: { name: 'D', frets: [null, null, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
	G: { name: 'G', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
	C: { name: 'C', frets: [null, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] }
} as const satisfies Record<string, ChordShape>;

/** Every chord of Open chords, one bar each. */
const SEVEN_CHORDS = ['Em', 'Am', 'E', 'A', 'D', 'G', 'C'];

export const openChords: Concept = written({
	id: 'open-chords',
	title: 'Open chords',
	summary: 'Em, Am, E, A, D, G and C, and the moves between them.',
	tags: ['chords', 'technique'],
	buildsOn: ['neck-and-open-strings'],
	guitar: [
		{
			blocks: [
				{
					text: 'An open chord leaves one or more strings unfretted, so they ring freely. The seven chords here are the open chords most songs start from. Each one sits in the first three frets.',
					cites: [1]
				},
				{
					text: 'Press with the very tip of each finger, just behind the fret wire. Getting closer to the fret does more than squeezing harder. Arch each finger so it comes down on the string from above and clears the string below it, or that open string goes dead.',
					cites: [2]
				},
				{
					text: 'Keep your thumb on the back of the neck, behind your fingers. When it creeps away you have to squeeze harder to hold the same notes.',
					cites: [2]
				},
				{
					text: 'A string marked X in a diagram stays silent. Start the strum on the first string that rings and let the pick pass over the ones below it.',
					cites: [2, 3]
				},
				{
					text: 'After you fret a chord, pick it one string at a time, low to high. Every string marked O or with a dot should ring. A string that buzzes needs the fingertip closer to the fret. A string that sounds dead is touched by the finger beside it.',
					cites: [2]
				}
			]
		},
		{
			heading: 'Em, Am and E',
			blocks: [
				{ text: 'Em takes two fingers: 1 and 2 at fret 2 on the A and D strings. Strum all six strings.' },
				{
					text: 'Am keeps finger 2 where it was, on the D string at fret 2. Finger 3 goes beside it on the G string, and finger 1 on the B string at fret 1. The low E string stays silent, so start the strum on the A string.'
				},
				{
					text: 'E is the Am shape moved across one string toward the low strings: fingers 2 and 3 on the A and D strings at fret 2, finger 1 on the G string at fret 1. Strum all six.'
				},
				{
					kind: 'chords',
					chords: [OPEN_CHORDS.Em, OPEN_CHORDS.Am, OPEN_CHORDS.E],
					note: 'Em to Am: finger 2 stays on the D string. Am and E are the same shape, one string apart.',
					caption: 'Em, Am and E.',
					description:
						'Three chord diagrams. Em: all six strings, finger 1 on the A string at fret 2, finger 2 on the D string at fret 2. Am: low E silent, finger 2 on the D string at fret 2, finger 3 on the G string at fret 2, finger 1 on the B string at fret 1. E: all six strings, finger 2 on the A string at fret 2, finger 3 on the D string at fret 2, finger 1 on the G string at fret 1'
				}
			]
		},
		{
			heading: 'A and D',
			blocks: [
				{
					text: 'A puts fingers 1, 2 and 3 side by side at fret 2 on the D, G and B strings. They will not all fit right behind the fret, so finger 3 sits a little further back. Leave out the low E string.'
				},
				{
					text: 'D is three notes on the top three strings: finger 1 on the G string at fret 2, finger 3 on the B string at fret 3 and finger 2 on the high E string at fret 2. Start the strum on the open D string and leave out the low E and A.'
				},
				{
					kind: 'chords',
					chords: [OPEN_CHORDS.A, OPEN_CHORDS.D],
					note: 'A to D: finger 3 slides along the B string from fret 2 to fret 3. Keep it touching the string as it moves.',
					caption: 'A and D.',
					description:
						'Two chord diagrams. A: low E silent, fingers 1, 2 and 3 at fret 2 on the D, G and B strings. D: low E and A silent, finger 1 on the G string at fret 2, finger 3 on the B string at fret 3, finger 2 on the high E string at fret 2'
				}
			]
		},
		{
			heading: 'G and C',
			blocks: [
				{
					text: 'G spans all six strings: finger 2 on the low E string at fret 3, finger 1 on the A string at fret 2 and finger 3 on the high E string at fret 3. The middle three strings ring open.'
				},
				{
					text: 'C is a staircase down from the A string: finger 3 at fret 3 on the A string, finger 2 at fret 2 on the D string and finger 1 at fret 1 on the B string. Leave out the low E.'
				},
				{
					kind: 'chords',
					chords: [OPEN_CHORDS.G, OPEN_CHORDS.C],
					note: 'G to C: finger 3 stays at fret 3 and crosses from the high E string to the A string. Move it first, then fingers 2 and 1 drop in.',
					caption: 'G and C.',
					description:
						'Two chord diagrams. G: all six strings, finger 2 on the low E string at fret 3, finger 1 on the A string at fret 2, finger 3 on the high E string at fret 3. C: low E silent, finger 3 on the A string at fret 3, finger 2 on the D string at fret 2, finger 1 on the B string at fret 1'
				},
				{
					text: 'D to G works the same way: finger 3 stays at fret 3 and moves one string, from the B string to the high E string. Fingers 1 and 2 cross to the low strings.'
				}
			]
		},
		{
			heading: 'Changing chords',
			blocks: [
				{
					text: 'Look for the finger that stays put or slides along its string, and let it guide the others. Keep the other fingers low over the strings and put them down together, not one at a time. Know which chord comes next before the bar ends.',
					cites: [4]
				},
				{
					text: 'In these drills the strumming hand plays down on each beat and never stops for the fretting hand. If a chord is not ready on beat 1, strum anyway. The fingers learn to arrive in time.',
					cites: [4]
				}
			]
		}
	],
	sources: [SOURCES.openChord, SOURCES.firstChords, SOURCES.guitarNotation, SOURCES.chordChanges],
	drills: [
		changes(
			'first-chords/seven-chords',
			'All seven chords, one bar each',
			'Em, Am, E, A, D, G and C. Strum down on each beat and leave out the strings marked X.',
			START_BPM,
			SEVEN_CHORDS
		),
		changes(
			'first-chords/em-am',
			'Em to Am',
			'Finger 2 stays on the D string. Lift the other one and put the new two down together.',
			START_BPM,
			['Em', 'Am', 'Em', 'Am']
		),
		changes(
			'first-chords/a-d',
			'A to D',
			'Finger 3 slides along the B string between frets 2 and 3. Start the D strum on the D string.',
			START_BPM,
			['A', 'D', 'A', 'D']
		),
		changes(
			'first-chords/g-c-g-d',
			'G to C, and D to G',
			'Finger 3 stays at fret 3 in every change and moves across the strings. Lead with it.',
			START_BPM,
			['G', 'C', 'G', 'D']
		),
		changes(
			'first-chords/seven-chords-faster',
			'All seven chords, faster',
			'The first drill again. Every string that should ring still rings.',
			FASTER_BPM,
			SEVEN_CHORDS
		)
	]
});

export const strumming: Concept = written({
	id: 'strumming',
	title: 'Strumming',
	summary: 'The hand swings down and up on every eighth and misses the strings on some.',
	tags: ['technique', 'rhythm'],
	buildsOn: ['open-chords'],
	guitar: [
		{
			blocks: [
				{
					text: 'A strum brushes the pick across several strings in one sweep. A strum pattern is a set order of strokes that repeats, here every bar.',
					cites: [1]
				},
				{
					text: 'A downstroke sweeps from the low strings to the high ones. An upstroke comes back across the top three or four strings, not all six.'
				},
				{
					text: 'Move from the wrist, loosely, and keep the elbow for accents. Strum lightly and quickly, and make the upstroke as loud as the downstroke. Angle the pick slightly across the strings.',
					cites: [2]
				}
			]
		},
		{
			heading: 'The swing',
			blocks: [
				{
					text: 'Count eighth notes: 1 & 2 & 3 & 4 &. The hand swings down on every number and up on every &, all the time, like a pendulum. That is eight swings a bar.',
					cites: [3]
				},
				{
					text: 'A pattern is made by missing the strings on some swings. The hand still moves, but passes just above the strings so the chord keeps ringing. Because the swing never stops, a down is always on a number and an up always on an &, and the hand stays in time.',
					cites: [3]
				},
				{
					text: 'The strum row under the chord diagrams shows each swing of the bar. An arrow is a stroke, and a dashed cell is a swing that misses.'
				}
			]
		},
		{
			heading: 'Three patterns',
			blocks: [
				{
					text: 'Down on the beat strums only on the numbers and misses every &. Start here: it is the swing with half its strokes held back.'
				},
				{ text: 'Down, down up adds the & of beats 2 and 4: down on 1, down up on 2 &, down on 3, down up on 4 &.' },
				{
					text: 'The eight-step pattern is down on 1, a miss on its &, down up on 2 &, a miss on 3, then up on its &, and down up on 4 &. Written out: D . D U . U D U. The miss on 3 is the hard one: the hand swings down past the strings so it can come back up on the &.',
					cites: [3]
				}
			]
		},
		{
			heading: 'Changing on the beat',
			blocks: [
				{
					text: 'Each drill changes chord every bar. Keep the strumming hand moving through the change: it sets the time, and the fretting hand has to keep up. Know the next chord before the bar ends.',
					cites: [4]
				},
				{
					text: 'The last up before beat 1 may catch a few open strings while the fingers move. That is normal. The new chord must be down by the downstroke on 1.'
				}
			]
		}
	],
	sources: [SOURCES.strum, SOURCES.howToStrum, SOURCES.pendulumStrumming, SOURCES.chordChanges],
	drills: [
		changes(
			'strumming/on-the-beat',
			'Down on the beat',
			'Em to Am. Swing up between the beats without touching the strings.',
			START_BPM,
			['Em', 'Am', 'Em', 'Am'],
			'onTheBeat'
		),
		changes(
			'strumming/down-down-up',
			'Down, down up',
			'A to D. The up strokes are as loud as the downs.',
			START_BPM,
			['A', 'D', 'A', 'D'],
			'downDownUp'
		),
		changes(
			'strumming/eight-step',
			'The eight-step pattern',
			'G, C, G, D. Swing down past the strings on 3 and catch them on the way up.',
			START_BPM,
			['G', 'C', 'G', 'D'],
			'eightStep'
		),
		changes(
			'strumming/on-the-beat-faster',
			'Down on the beat, faster',
			'The first drill again. The hand keeps swinging on every &.',
			FASTER_BPM,
			['Em', 'Am', 'Em', 'Am'],
			'onTheBeat'
		)
	]
});

export const sixteenthStrums: Concept = written({
	id: 'sixteenth-strums',
	title: 'Sixteenth strums and muted strums',
	summary: 'The same swing at twice the speed, and a strum that clicks instead of ringing.',
	tags: ['technique', 'rhythm'],
	buildsOn: ['strumming', 'sixteenth-note-grid'],
	guitar: [
		{
			blocks: [
				{
					text: 'Sixteenth notes split each beat into four. Count them 1 e & a, 2 e & a, and so on through the bar. In funk and in a lot of rock the strumming hand keeps a steady motion in sixteenths.',
					cites: [1, 2]
				},
				{
					text: 'The hand swings down on 1, up on e, down on & and up on a. That is the swing of [[strumming]] at twice the speed: a full down and up every half beat. A down still always falls on a number or an &, and an up on an e or an a.',
					cites: [2]
				}
			]
		},
		{
			heading: 'A smaller swing',
			blocks: [
				{
					text: 'Twice the speed needs half the size. Strum from the wrist, keep the pick close to the strings, and let the upstroke catch only the top three or four. Start slowly with the metronome and speed up only when every stroke lands in time.',
					cites: [2]
				},
				{
					text: 'The strum row now has sixteen cells a bar, grouped by beat under 1 e & a. An arrow is a stroke and a dashed cell is a swing that misses, as before.'
				}
			]
		},
		{
			heading: 'Muted strums',
			blocks: [
				{
					text: 'A muted strum is a click with no pitch. Keep the chord shape but let the fretting fingers go slack, so they rest on the strings without pressing them down to the frets. The strings are deadened and the strum sounds like a scratch.',
					cites: [1, 2]
				},
				{
					text: 'The strumming hand does not change: it swings exactly as before. The fretting hand presses for a ringing strum and lets go for a muted one, in time with the swing. If an open string rings through, rest the fingers flatter across the strings.',
					cites: [2]
				},
				{
					text: 'On beats 2 and 4 a muted strum takes the place of a snare drum, and a bar of strumming starts to sound like a groove. The strum row marks a muted strum with an X.'
				}
			]
		},
		{
			heading: 'Three patterns',
			blocks: [
				{ text: 'Sixteenths strums on every step: D U D U four times a beat, sixteen strokes a bar.' },
				{
					text: 'Muted on 2 and 4 goes back to eighth notes: D U X U D U X U. The downstroke on 2 and on 4 is muted, and the up after it rings again.'
				},
				{
					text: 'Sixteenths, muted on 2 and 4, puts both together: D . D U, X . D U, D . D U, X . D U. Each beat is down on the number, a miss on the e, then down up on & a. On 2 and 4 the down is muted.'
				},
				{
					text: 'When the chord changes, use the muted strum on 4. The fingers are already loose, so let them travel toward the next shape and land it by the downstroke on 1. The strokes after the mute may catch open strings while they move.'
				}
			]
		}
	],
	sources: [SOURCES.strum, SOURCES.sixteenthStrums],
	drills: [
		changes(
			'sixteenth-strums/sixteenths',
			'Sixteenths on one chord',
			'Em, sixteen strokes a bar. Keep the strokes small and the ups as loud as the downs.',
			START_BPM,
			['Em', 'Em', 'Em', 'Em'],
			'sixteenths'
		),
		changes(
			'sixteenth-strums/muted-two-and-four',
			'Muted on 2 and 4',
			'A, in eighths. Let the fingers go slack for the down on 2 and 4, and press again for the up after it.',
			START_BPM,
			['A', 'A', 'A', 'A'],
			'mutedTwoAndFour'
		),
		changes(
			'sixteenth-strums/sixteenths-muted-changes',
			'Sixteenths muted on 2 and 4, with changes',
			'Em, C, G and D. Move to the next chord from the muted strum on 4.',
			START_BPM,
			['Em', 'C', 'G', 'D'],
			'sixteenthsMuted'
		),
		changes(
			'sixteenth-strums/sixteenths-faster',
			'Sixteenths on one chord, faster',
			'The first drill again. The swing stays small and even.',
			FASTER_BPM,
			['Em', 'Em', 'Em', 'Em'],
			'sixteenths'
		)
	]
});

/** The power chords in standard tuning, fingered as the player's chord diagrams finger them. */
export const POWER_CHORDS = {
	E5: { name: 'E5', frets: [0, 2, null, null, null, null], fingers: [0, 1, 0, 0, 0, 0] },
	F5: { name: 'F5', frets: [1, 3, null, null, null, null], fingers: [1, 3, 0, 0, 0, 0] },
	G5: { name: 'G5', frets: [3, 5, null, null, null, null], fingers: [1, 3, 0, 0, 0, 0], base: 3 },
	C5: { name: 'C5', frets: [null, 3, 5, null, null, null], fingers: [0, 1, 3, 0, 0, 0], base: 3 },
	D5: { name: 'D5', frets: [null, null, 0, 2, 3, null], fingers: [0, 0, 0, 1, 2, 0] }
} as const satisfies Record<string, ChordShape>;

/** The same power chords in drop D: one finger across strings 6, 5 and 4. */
export const DROP_D_POWER_CHORDS = {
	E5: {
		name: 'E5',
		frets: [2, 2, 2, null, null, null],
		fingers: [1, 1, 1, 0, 0, 0],
		barre: { fret: 2, from: 0, to: 2 }
	},
	F5: {
		name: 'F5',
		frets: [3, 3, 3, null, null, null],
		fingers: [1, 1, 1, 0, 0, 0],
		barre: { fret: 3, from: 0, to: 2 }
	},
	G5: {
		name: 'G5',
		frets: [5, 5, 5, null, null, null],
		fingers: [1, 1, 1, 0, 0, 0],
		barre: { fret: 5, from: 0, to: 2 },
		base: 5
	}
} as const satisfies Record<string, ChordShape>;

/** E5, F5, G5 and back to F5: the shape moved along string 6, in either tuning. */
const MOVING_SHAPE = ['E5', 'F5', 'G5', 'F5'];

/** Palm-muted eighths on the open low string, each bar broken by one note that rings: G, then A. */
const PALM_MUTED_RIFF: TabNote[] = (
	[
		[6, 3],
		[5, 0]
	] as const
).flatMap(([string, fret]) => {
	const chug = (): TabNote => ({ string: 6, fret: 0, length: 0.5, stroke: 'down', palmMute: true });
	return [chug(), chug(), chug(), chug(), { string, fret, length: 1, stroke: 'down' }, chug(), chug()];
});

export const powerChords: Concept = written({
	id: 'power-chords',
	title: 'Power chords',
	aka: ['Fifth chords'],
	summary: 'Root and fifth in one movable shape, the picking hand muting the strings, and string 6 tuned down to D.',
	tags: ['chords', 'technique'],
	buildsOn: ['open-chords'],
	guitar: [
		{
			blocks: [
				{
					text: 'A power chord is only the root and the fifth, sometimes with the root again an octave up. It leaves out the third, so it is neither major nor minor. It is named by its root and a 5: E5, G5, C5.',
					cites: [1, 2]
				},
				{
					text: 'Power chords are made for an electric guitar with distortion or overdrive. With distortion the root and fifth sound fuller and heavier, because their overtones line up. If you play through a guitar-to-USB cable, turn up the drive in your amp software for these drills.',
					cites: [1]
				}
			]
		},
		{
			heading: 'One shape',
			blocks: [
				{
					text: 'Put finger 1 on string 6 at fret 3. That is G, the root. Finger 3 goes two frets higher on string 5, at fret 5, for D, the fifth. Pick only those two strings. That is G5.'
				},
				{
					text: 'The shape does not change when it moves. Slide it down two frets and it is F5, with the root at fret 1. The note under finger 1 names the chord. E5 is the open version: the open low E string is the root, and finger 1 plays B at fret 2 on string 5.'
				},
				{
					text: 'Move the shape across to strings 5 and 4 and the root is on string 5. C5 has finger 1 on string 5 at fret 3 and finger 3 on string 4 at fret 5. Touch the tip of finger 1 against string 6 so it stays quiet if the pick catches it.',
					cites: [2]
				},
				{
					kind: 'chords',
					chords: [POWER_CHORDS.E5, POWER_CHORDS.F5, POWER_CHORDS.G5, POWER_CHORDS.C5],
					note: 'F5 and G5 are one shape, two frets apart. C5 is the same shape a string higher.',
					caption: 'E5, F5, G5 and C5.',
					description:
						'Four chord diagrams, two strings each. E5: low E open, finger 1 on the A string at fret 2. F5: finger 1 on the low E string at fret 1, finger 3 on the A string at fret 3. G5: finger 1 on the low E string at fret 3, finger 3 on the A string at fret 5. C5: finger 1 on the A string at fret 3, finger 3 on the D string at fret 5'
				}
			]
		},
		{
			heading: 'i VI VII in E minor',
			blocks: [
				{
					text: 'In E minor the chords on degrees 1, 6 and 7 are Em, C and D. Played as power chords they lose their thirds and become E5, C5 and D5, a move heard in a great many rock riffs.'
				},
				{
					text: 'D5 here starts on the open D string, string 4. Finger 1 plays A on string 3 at fret 2 and finger 2 plays D on string 2 at fret 3: root, fifth and root again. Start the strum on string 4.'
				},
				{
					kind: 'chords',
					chords: [POWER_CHORDS.E5, POWER_CHORDS.C5, POWER_CHORDS.D5],
					note: 'E5 to C5: finger 1 moves to string 5 at fret 3. C5 to D5: the shape lifts off and D5 takes the open D string.',
					caption: 'E5, C5 and D5.',
					description:
						'Three chord diagrams. E5: low E open, finger 1 on the A string at fret 2. C5: finger 1 on the A string at fret 3, finger 3 on the D string at fret 5. D5: the D string open, finger 1 on the G string at fret 2, finger 2 on the B string at fret 3'
				}
			]
		},
		{
			heading: 'Palm muting',
			blocks: [
				{
					text: 'Rest the side of the picking hand, the edge below the little finger, on the strings just where they leave the bridge saddles, and pick through it. The notes stop short with a thump. This is the chug of rock and metal.',
					cites: [3, 2]
				},
				{
					text: 'Where the hand sits sets how much it mutes. Nearer the bridge the notes keep more of their pitch. Nearer the neck they turn dull and percussive, and too far from the bridge leaves only a clunk.',
					cites: [3, 2]
				},
				{
					text: 'Tab marks palm-muted notes P.M., with a dashed line for as long as the muting lasts. Lift the hand off the strings for the notes outside it and let them ring.',
					cites: [3]
				},
				{
					text: 'Pick palm-muted eighths with downstrokes only. The hand stays in one place on the strings and every chug sounds the same.'
				},
				{
					kind: 'tab',
					bars: [
						[
							...[0, 1, 2, 3].map((at) => ({ string: 6, fret: 0, at, stroke: 'down' as const, palmMute: true })),
							{ string: 6, fret: 3, at: 4, stroke: 'down' as const },
							...[6, 7].map((at) => ({ string: 6, fret: 0, at, stroke: 'down' as const, palmMute: true }))
						],
						[
							...[0, 1, 2, 3].map((at) => ({ string: 6, fret: 0, at, stroke: 'down' as const, palmMute: true })),
							{ string: 5, fret: 0, at: 4, stroke: 'down' as const },
							...[6, 7].map((at) => ({ string: 6, fret: 0, at, stroke: 'down' as const, palmMute: true }))
						]
					],
					slots: 8,
					caption: 'Palm-muted eighths on the low E string, with one note in each bar left to ring.',
					description:
						'Two bars of tab, every note a downstroke. Bar 1: four palm-muted eighths on the open low E string, G at fret 3 on the low E string for a beat, unmuted, then two more palm-muted eighths. Bar 2: the same, with the open A string in place of the G'
				}
			]
		},
		{
			heading: 'Drop D',
			blocks: [
				{
					text: 'Drop D tunes string 6 down a whole step, from E to D. The other five strings stay where they are, so the guitar reads D A D G B E from low to high.',
					cites: [4]
				},
				{
					text: 'To retune, pick string 6 and turn its tuning peg to lower the note until the tuner reads D. Without a tuner, play it against the open D string, string 4: string 6 should sound the same note an octave lower.',
					cites: [5]
				},
				{
					text: 'To get back to standard, tune string 6 up until the tuner reads E. By ear, fret string 6 at fret 5 and tune it until it matches the open A string, as in [[neck-and-open-strings]].'
				},
				{
					text: 'Now the three lowest strings are D, A and D: a root, its fifth and the root again. Played open they are D5. Lay finger 1 flat across all three at one fret and the power chord moves with it: fret 2 is E5, fret 3 is F5 and fret 5 is G5. One finger moves as fast as the hand does.',
					cites: [1, 4, 5]
				},
				{
					kind: 'chords',
					chords: [DROP_D_POWER_CHORDS.E5, DROP_D_POWER_CHORDS.F5, DROP_D_POWER_CHORDS.G5],
					note: 'In drop D, the moving shape of the first drill is one finger across strings 6, 5 and 4.',
					caption: 'E5, F5 and G5 in drop D.',
					description:
						'Three chord diagrams in drop D. E5: finger 1 across the three lowest strings at fret 2. F5: the same at fret 3. G5: the same at fret 5'
				},
				{ text: 'A drill in drop D says so in its title, and the player shows the tuning above the chords.' }
			]
		}
	],
	sources: [SOURCES.powerChord, SOURCES.powerChords, SOURCES.palmMute, SOURCES.dropD, SOURCES.tuneToDropD],
	drills: [
		changes(
			'power-chords/moving-shape',
			'One shape along string 6',
			'E5, F5, G5 and F5. Fingers 1 and 3 keep their shape and only the fret changes.',
			START_BPM,
			MOVING_SHAPE
		),
		changes(
			'power-chords/i-vi-vii',
			'i VI VII in E minor',
			'E5, C5, D5 and E5. For C5 the shape crosses to string 5, and D5 starts on the open D string.',
			START_BPM,
			['E5', 'C5', 'D5', 'E5']
		),
		tab(
			'power-chords/palm-muted-eighths',
			'Palm-muted eighths against open notes',
			'Downstrokes all the way. Mute the eighths marked P.M. and lift the hand for G and for A, so they ring.',
			START_BPM,
			[...PALM_MUTED_RIFF, ...PALM_MUTED_RIFF]
		),
		{
			...changes(
				'power-chords/drop-d',
				'Drop D: the shape on one finger',
				'Tune string 6 down to D first. E5, F5, G5 and F5 again, now one finger across strings 6, 5 and 4.',
				START_BPM,
				MOVING_SHAPE
			),
			settings: { type: 'changes', tuning: 'dropD', chords: MOVING_SHAPE.map((chord) => ({ chord })) }
		},
		changes(
			'power-chords/moving-shape-faster',
			'One shape along string 6, faster',
			'The first drill again. Each chord lands on the beat, with no gap before it.',
			FASTER_BPM,
			MOVING_SHAPE
		)
	]
});

/** A minor pentatonic at fret 5, `[string, fret]` each, from the low A on string 6 to C on string 1. */
export const PENTATONIC_POSITION: readonly (readonly [number, number])[] = [
	[6, 5],
	[6, 8],
	[5, 5],
	[5, 7],
	[4, 5],
	[4, 7],
	[3, 5],
	[3, 7],
	[2, 5],
	[2, 8],
	[1, 5],
	[1, 8]
];

/** The note names of the position, in the same order. */
const PENTATONIC_NAMES = ['A', 'C', 'D', 'E', 'G', 'A', 'C', 'D', 'E', 'G', 'A', 'C'];

/** The position as fretboard dots, the A's as roots. The figure counts strings from low E at 0. */
const PENTATONIC_DOTS: FretDot[] = PENTATONIC_POSITION.map(([string, fret], i) => ({
	string: 6 - string,
	fret,
	role: PENTATONIC_NAMES[i] === 'A' ? 'root' : 'scale',
	label: PENTATONIC_NAMES[i]
}));

/** Up the position in eighths and straight back down, playing the top C twice. */
const PENTATONIC_UP_AND_DOWN = alternate(line([...PENTATONIC_POSITION, ...[...PENTATONIC_POSITION].reverse()], 0.5));

/** Three notes, then three from one note higher, up to the top, ending on the high A for a beat. */
const PENTATONIC_THREES = alternate([
	...line(
		Array.from({ length: PENTATONIC_POSITION.length - 2 }, (_, i) => PENTATONIC_POSITION.slice(i, i + 3)).flat(),
		0.5
	),
	{ string: 1, fret: 5 }
]);

/** Each pair of neighboring strings, four notes up and four down, one bar each. */
const PENTATONIC_PAIRS = alternate(
	line(
		[0, 2, 4, 6, 8].flatMap((first) => {
			const four = PENTATONIC_POSITION.slice(first, first + 4);
			return [...four, ...[...four].reverse()];
		}),
		0.5
	)
);

export const minorPentatonic: Lesson = {
	id: 'minor-pentatonic',
	title: 'Minor pentatonic, first position',
	summary: 'A minor pentatonic at fret 5, one finger to a fret: the scale most rock and blues lead lines start from.',
	sections: [
		{
			blocks: [
				{
					text: 'A scale position is a set of notes the fretting hand reaches without moving along the neck. The minor pentatonic is the one to learn first. It has five notes, and blues and rock players improvise with it more than with any other scale.',
					cites: [1]
				},
				{
					text: 'A minor pentatonic is A, C, D, E and G. Counted from A they are degrees 1, ♭3, 4, 5 and ♭7 of the A minor scale, which is the natural minor with its 2nd and 6th left out.',
					cites: [1, 2]
				},
				{
					text: 'It holds all three notes of an A minor chord, A, C and E, so every note of it sits well over that chord.',
					cites: [1]
				}
			]
		},
		{
			heading: 'The position at fret 5',
			blocks: [
				{
					text: 'Put finger 1 on string 6 at fret 5. That is A, the root. The hand stays here, one finger to a fret: finger 1 plays fret 5, finger 3 fret 7 and finger 4 fret 8.',
					cites: [2]
				},
				{
					text: 'Finger 2 has no note in this position. Keep it over fret 6 anyway, so the other fingers stay one fret apart.'
				},
				{
					text: 'Every string has two notes. Strings 6, 2 and 1 use frets 5 and 8, with fingers 1 and 4. Strings 5, 4 and 3 use frets 5 and 7, with fingers 1 and 3.',
					cites: [2]
				},
				{
					text: 'The roots are on string 6 at fret 5, string 4 at fret 7 and string 1 at fret 5: three A’s, an octave apart. Start and end on one of them and the scale sounds finished.'
				},
				{
					kind: 'fretboard',
					from: 5,
					to: 8,
					dots: PENTATONIC_DOTS,
					caption: 'A minor pentatonic at fret 5. The squares are the roots, A.',
					description:
						'Frets 5 to 8 on all six strings. Low E string: A at fret 5, the root, and C at fret 8. A string: D at fret 5, E at fret 7. D string: G at fret 5, A at fret 7, the root. G string: C at fret 5, D at fret 7. B string: E at fret 5, G at fret 8. High E string: A at fret 5, the root, and C at fret 8'
				}
			]
		},
		{
			heading: 'Three ways through it',
			blocks: [
				{
					text: 'Up and down plays the twelve notes from the low A to the high C and back, with alternate picking as in [[picking-down-and-up]]. Say the note names as you go.',
					cites: [2]
				},
				{
					text: 'In threes plays three notes, then starts again one note higher: A C D, C D E, D E G, and on up to G A C. It breaks the habit of running the scale as one line.'
				},
				{
					text: 'In pairs of strings stays on two strings at a time, four notes up and four back down, then moves across one string. Each pair is a small shape of its own, and lead lines often stay inside one.'
				},
				{
					text: '[[hammer-ons-pull-offs-and-slides]] plays hammer-ons and pull-offs inside this position, and [[bends-and-vibrato]] bends its notes.'
				}
			]
		}
	],
	sources: [SOURCES.pentatonicScale, SOURCES.aMinorPentatonic],
	drills: [
		tab(
			'minor-pentatonic/up-and-down',
			'Up and down the position',
			'Low A to high C and back in eighths, alternate picking. Fingers 1, 3 and 4 only.',
			START_BPM,
			PENTATONIC_UP_AND_DOWN
		),
		tab(
			'minor-pentatonic/threes',
			'In threes',
			'A C D, C D E, D E G, and on up. Each group starts one note higher than the last.',
			START_BPM,
			PENTATONIC_THREES
		),
		tab(
			'minor-pentatonic/pairs-of-strings',
			'In pairs of strings',
			'Four notes up and four down on strings 6 and 5, then one string higher each bar.',
			START_BPM,
			PENTATONIC_PAIRS
		),
		tab(
			'minor-pentatonic/up-and-down-faster',
			'Up and down the position, faster',
			'The first drill again. Keep each finger over its fret, so the hand never moves.',
			FASTER_BPM,
			PENTATONIC_UP_AND_DOWN
		)
	]
};

/** Two eighth notes on one string: the first picked down and joined to the second by `slur`. */
const slurred = (slur: 'hammer' | 'pull', string: number, from: number, to: number): TabNote[] => [
	{ string, fret: from, length: 0.5, stroke: 'down', slur },
	{ string, fret: to, length: 0.5 }
];

/** Two quarter notes on one string, the first picked down and slid to the second. */
const slid = (string: number, from: number, to: number): TabNote[] => [
	{ string, fret: from, stroke: 'down', slur: 'slide' },
	{ string, fret: to }
];

/** A bar of the same two notes four times. */
const fourTimes = (notes: readonly TabNote[]): TabNote[] => Array.from({ length: 4 }, () => notes).flat();

/** Hammer-ons in the position: a bar on string 3, fret 5 to 7, then a bar on string 2, fret 5 to 8. */
const HAMMER_ONS = [...fourTimes(slurred('hammer', 3, 5, 7)), ...fourTimes(slurred('hammer', 2, 5, 8))];

/** The same notes pulled off: string 3, fret 7 to 5, then string 2, fret 8 to 5. */
const PULL_OFFS = [...fourTimes(slurred('pull', 3, 7, 5)), ...fourTimes(slurred('pull', 2, 8, 5))];

/** Slides up and back between frets 5 and 7: two bars on string 3, then two on string 4. */
const SLIDES = [3, 3, 4, 4].flatMap((string) => [...slid(string, 5, 7), ...slid(string, 7, 5)]);

/** The position down from string 1 with pull-offs and back up with hammer-ons, two notes a string, twice. */
const LEGATO_POSITION: TabNote[] = Array.from({ length: 2 }, () => [
	...[1, 2, 3, 4].flatMap((string) => {
		const [, high] = PENTATONIC_POSITION.filter(([on]) => on === string);
		return slurred('pull', string, high[1], 5);
	}),
	...[4, 3, 2, 1].flatMap((string) => {
		const [, high] = PENTATONIC_POSITION.filter(([on]) => on === string);
		return slurred('hammer', string, 5, high[1]);
	})
]).flat();

export const hammerOnsPullOffsAndSlides: Concept = written({
	id: 'hammer-ons-pull-offs-and-slides',
	title: 'Hammer-ons, pull-offs and slides',
	summary: 'Sounding a note with the fretting hand alone, so one pick stroke plays two notes.',
	tags: ['technique'],
	buildsOn: ['picking-down-and-up', 'pentatonic-scales'],
	guitar: [
		{
			blocks: [
				{
					text: 'A picked note starts with the pick. Hammer-ons, pull-offs and slides start the next note with the fretting hand instead, so one pick stroke sounds two notes. Nothing stops the string between them, so the line sounds smooth and joined. Playing this way is called legato.',
					cites: [1, 3]
				},
				{
					text: 'The second note is quieter than a picked one, because the string is not struck again. An electric guitar sustains it well, which makes these easier to learn on.',
					cites: [1, 3]
				}
			]
		},
		{
			heading: 'Hammer-ons',
			blocks: [
				{
					text: 'Fret a note and pick it. While it rings, bring another finger down sharply on the same string, one to three frets higher, just behind the fret. The string now sounds the higher note.',
					cites: [1, 3]
				},
				{
					text: 'Bring the fingertip down fast, from just above the string. A slow or soft hammer-on gives a weak note or none at all.',
					cites: [1, 3]
				},
				{ text: 'Tab joins the two notes with an arc marked h. Only the first note has a pick stroke.', cites: [1, 3] }
			]
		},
		{
			heading: 'Pull-offs',
			blocks: [
				{
					text: 'A pull-off goes the other way. Put both fingers down first, on the higher fret and on the lower fret of the same string. Pick, then pull the higher finger off sideways so it plucks the string as it leaves. The lower finger is already there, so its note sounds.',
					cites: [2, 3]
				},
				{
					text: 'Lifting the finger straight up gives a quiet note. Pull it slightly across the string toward the floor and the lower note is nearly as loud as a picked one.',
					cites: [2]
				},
				{ text: 'Tab joins the two notes with an arc marked p.', cites: [3] }
			]
		},
		{
			heading: 'Slides',
			blocks: [
				{
					text: 'A slide moves the fretting finger along the string to a new fret while the note rings. Pick the first note, keep the finger on the string and move it. The second note sounds as the finger arrives.',
					cites: [4]
				},
				{
					text: 'Ease the pressure slightly as the finger starts to move, then press fully again when it lands. Press too hard and the finger sticks. Press too lightly and the note dies on the way.',
					cites: [4]
				},
				{
					text: 'The note you slide to is on the beat, so start moving just before it. Tab draws a slide as a slanted line between the two frets, rising for a slide up and falling for a slide down.',
					cites: [4]
				},
				{
					kind: 'tab',
					bars: [
						[
							{ string: 3, fret: 5, at: 0, stroke: 'down', slur: 'hammer' },
							{ string: 3, fret: 7, at: 1 },
							{ string: 3, fret: 7, at: 2, stroke: 'down', slur: 'pull' },
							{ string: 3, fret: 5, at: 3 },
							{ string: 3, fret: 5, at: 4, stroke: 'down', slur: 'slide' },
							{ string: 3, fret: 7, at: 5 },
							{ string: 3, fret: 7, at: 6, stroke: 'down', slur: 'slide' },
							{ string: 3, fret: 5, at: 7 }
						]
					],
					slots: 8,
					caption: 'A hammer-on, a pull-off, a slide up and a slide down, all between frets 5 and 7 on the G string.',
					description:
						'One bar of tab on the G string. Fret 5 picked and hammered on to fret 7. Fret 7 picked and pulled off to fret 5. Fret 5 picked and slid up to fret 7. Fret 7 picked and slid down to fret 5'
				}
			]
		},
		{
			heading: 'In the position',
			blocks: [
				{
					text: 'Every string of the pentatonic position from [[minor-pentatonic]] has two notes, so each string holds one hammer-on or one pull-off. The fourth drill pulls off down strings 1 to 4 and hammers back up. Fingers 1 and 3, or 1 and 4, do all the work, and the hand stays at fret 5.'
				}
			]
		}
	],
	sources: [SOURCES.hammerOn, SOURCES.pullOff, SOURCES.hammerOnsAndPullOffs, SOURCES.slides],
	drills: [
		tab(
			'hammer-ons-pull-offs-and-slides/hammer-ons',
			'Hammer-ons on one string',
			'Pick fret 5 and hammer on: to fret 7 on the G string, then to fret 8 on the B string. Both notes equally loud.',
			START_BPM,
			HAMMER_ONS
		),
		tab(
			'hammer-ons-pull-offs-and-slides/pull-offs',
			'Pull-offs on one string',
			'Both fingers down, pick, then pull the higher one off sideways. Finger 1 stays on fret 5 the whole time.',
			START_BPM,
			PULL_OFFS
		),
		tab(
			'hammer-ons-pull-offs-and-slides/slides',
			'Slides between frets 5 and 7',
			'Up and back on the G string, then on the D string. Each note you slide to lands on the beat.',
			START_BPM,
			SLIDES
		),
		tab(
			'hammer-ons-pull-offs-and-slides/in-the-position',
			'Pull-offs down, hammer-ons up',
			'The pentatonic position on strings 1 to 4, one pick stroke for each string. The hand stays at fret 5.',
			START_BPM,
			LEGATO_POSITION
		),
		tab(
			'hammer-ons-pull-offs-and-slides/hammer-ons-faster',
			'Hammer-ons on one string, faster',
			'The first drill again. The hammered note stays as loud as the picked one.',
			FASTER_BPM,
			HAMMER_ONS
		)
	]
});

/** A bar that plays the target fretted for a beat, then bends up to it for two, then rests. */
const bendBar = (string: number, fret: number, bend: 'half' | 'full', vibrato = false): (TabNote | TabRest)[] => [
	{ string, fret: fret + BEND_SEMITONES[bend], stroke: 'down' },
	{ string, fret, length: 2, stroke: 'down', bend, ...(vibrato ? { vibrato } : {}) },
	{ rest: 1 }
];

/** D on string 3 bent a half step to E♭, four times. */
const HALF_BENDS = Array.from({ length: 4 }, () => bendBar(3, 7, 'half')).flat();

/** D on string 3 bent a whole step to E, four times. */
const WHOLE_BENDS = Array.from({ length: 4 }, () => bendBar(3, 7, 'full')).flat();

/** G on string 2 bent a whole step to A, then D on string 3 to E, twice. */
const WHOLE_BENDS_TWO_STRINGS = Array.from({ length: 2 }, () => [
	...bendBar(2, 8, 'full'),
	...bendBar(3, 7, 'full')
]).flat();

/** Notes of the position held for three beats with vibrato, then a whole-step bend held with vibrato. */
const VIBRATO: (TabNote | TabRest)[] = [
	...(
		[
			[3, 7],
			[2, 8],
			[1, 5],
			[4, 7]
		] as const
	).flatMap(([string, fret]): (TabNote | TabRest)[] => [
		{ string, fret, length: 3, stroke: 'down', vibrato: true },
		{ rest: 1 }
	]),
	...bendBar(3, 7, 'full', true)
];

export const bendsAndVibrato: Concept = written({
	id: 'bends-and-vibrato',
	title: 'Bends and vibrato',
	summary: 'Pushing a string up to a note you have just heard, and a steady wobble on a held note.',
	tags: ['technique'],
	buildsOn: ['pentatonic-scales'],
	guitar: [
		{
			blocks: [
				{
					text: 'A bend pushes the string across the fretboard while it rings. The string tightens and its pitch rises smoothly. It gives a lead line a sound close to a voice.',
					cites: [1]
				},
				{
					text: 'How far to push cannot be judged by eye. The pitch does not rise evenly with the distance, and each string takes a different push. The ear has to judge it.',
					cites: [1, 2]
				}
			]
		},
		{
			heading: 'Hear the target first',
			blocks: [
				{
					text: 'A half-step bend raises a note by one fret, so its target is the note one fret higher. A whole-step bend raises it by two frets. Play the target fretted, then go back and bend until the bent note matches it.',
					cites: [2]
				},
				{
					text: 'Every bend drill here works that way: the fretted target on beat 1, then the bend for two beats. A bend that falls short sounds flat against the note you just heard, and one that goes past sounds sharp.'
				}
			]
		},
		{
			heading: 'How to bend',
			blocks: [
				{
					text: 'Bend with finger 3 and put fingers 1 and 2 on the same string behind it, so three fingers push together. Hook the thumb over the top of the neck.',
					cites: [2]
				},
				{
					text: 'Let the push come from turning the wrist, not from curling the fingers, which keep their shape. On strings 3, 2 and 1 push the string up, toward the thicker strings.',
					cites: [1, 2]
				},
				{
					text: 'Rest the side of the picking hand on the strings you are not playing so they stay quiet. Keep bending practice short at first: it is hard on the fingers and the wrist.',
					cites: [2]
				}
			]
		},
		{
			heading: 'The bends',
			blocks: [
				{ text: 'The half-step bend raises D, on string 3 at fret 7, to E♭, the note at fret 8.', cites: [2] },
				{
					text: 'The whole-step bends raise the same D to E, the note at fret 9, and G, on string 2 at fret 8, to A, the note at fret 10. Both start in the pentatonic position of [[minor-pentatonic]] and both land on notes of the scale.'
				},
				{
					text: 'In the position, fret 8 belongs to finger 4, the weakest finger. For the bend on string 2 use finger 3 there instead, with fingers 1 and 2 behind it.',
					cites: [2]
				}
			]
		},
		{
			heading: 'Vibrato',
			blocks: [
				{
					text: 'Vibrato is a steady wobble in pitch on a held note. It has a width, how far the pitch moves, and a speed. Electric guitarists often use a wide one, up to a whole step.',
					cites: [3]
				},
				{
					text: 'On the guitar it is a run of small bends. Push the string a little, let it back to the fretted pitch and repeat, evenly, from the wrist. The pitch keeps coming back to the note and never hangs above it.',
					cites: [2, 3]
				},
				{
					text: 'On a bent note, bend up to the target, ease off a little and push back up, again and again. The last bar of the vibrato drill does this.',
					cites: [2]
				},
				{
					text: 'Tab draws a bend as an arrow up from the note, marked ½ for a half step and full for a whole step. Vibrato is a wavy line over the note.'
				},
				{
					kind: 'tab',
					bars: [
						[
							{ string: 3, fret: 9, at: 0, stroke: 'down' },
							{ string: 3, fret: 7, at: 2, stroke: 'down', bend: 'full' }
						],
						[{ string: 1, fret: 5, at: 0, stroke: 'down', vibrato: true }]
					],
					slots: 8,
					caption: 'A whole-step bend after its target, then a held note with vibrato.',
					description:
						'Two bars of tab. Bar 1: the G string at fret 9, then the G string at fret 7 bent a whole step up to the same note. Bar 2: the high E string at fret 5, held, with vibrato'
				}
			]
		}
	],
	sources: [SOURCES.stringBending, SOURCES.bendStrings, SOURCES.vibrato],
	drills: [
		tab(
			'bends-and-vibrato/half-step-bends',
			'Half-step bends',
			'Fret 8 on the G string, then fret 7 bent up to match it. Stop the bend when the two notes agree.',
			START_BPM,
			HALF_BENDS
		),
		tab(
			'bends-and-vibrato/whole-step-bends',
			'Whole-step bends',
			'Fret 9 on the G string, then fret 7 bent up two frets to match it. Push from the wrist, three fingers together.',
			START_BPM,
			WHOLE_BENDS
		),
		tab(
			'bends-and-vibrato/whole-step-bends-two-strings',
			'Whole-step bends on two strings',
			'Fret 10 then fret 8 bent on the B string, then fret 9 then fret 7 bent on the G string. Finger 3 bends both.',
			START_BPM,
			WHOLE_BENDS_TWO_STRINGS
		),
		tab(
			'bends-and-vibrato/vibrato',
			'Held notes with vibrato',
			'Three beats on each note with an even, narrow vibrato. The last bar bends a whole step and adds vibrato at the top.',
			START_BPM,
			VIBRATO
		),
		tab(
			'bends-and-vibrato/half-step-bends-faster',
			'Half-step bends, faster',
			'The first drill again. The bend still reaches the target and stops there.',
			FASTER_BPM,
			HALF_BENDS
		)
	]
});

/** The barre shapes of Barre chords, fingered as the player's chord diagrams finger them. */
export const BARRE_CHORDS = {
	F: { name: 'F', frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 1, from: 0, to: 5 } },
	Fm: { name: 'Fm', frets: [1, 3, 3, 1, 1, 1], fingers: [1, 2, 3, 1, 1, 1], barre: { fret: 1, from: 0, to: 5 } },
	B: { name: 'B', frets: [null, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 2, from: 1, to: 5 } },
	Bm: { name: 'Bm', frets: [null, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 2, from: 1, to: 5 } },
	A: { name: 'A', frets: [5, 7, 7, 6, 5, 5], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 5, from: 0, to: 5 }, base: 5 },
	D: {
		name: 'D',
		frets: [null, 5, 7, 7, 7, 5],
		fingers: [0, 1, 2, 3, 4, 1],
		barre: { fret: 5, from: 1, to: 5 },
		base: 5
	},
	E: {
		name: 'E',
		frets: [null, 7, 9, 9, 9, 7],
		fingers: [0, 1, 2, 3, 4, 1],
		barre: { fret: 7, from: 1, to: 5 },
		base: 7
	}
} as const satisfies Record<string, ChordShape>;

/** A chord changes drill whose chords are each held in the form given with it. */
const barres = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	chords: readonly (readonly [string, CagedForm])[],
	strum?: StrumPatternName
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'changes', chords: chords.map(([chord, form]) => ({ chord, form })), ...(strum ? { strum } : {}) }
});

/** F in the E form for four bars. */
const F_ALONE = Array.from({ length: 4 }, () => ['F', 'E'] as const);

export const barreChords: Concept = written({
	id: 'barre-chords',
	title: 'Barre chords',
	summary: 'The open E and A shapes moved up the neck, with the index finger as the nut.',
	tags: ['chords', 'technique'],
	buildsOn: ['open-chords'],
	guitar: [
		{
			blocks: [
				{
					text: 'A barre chord lays the index finger flat across several strings at one fret, and the other fingers make a chord shape above it. The barre does the job of the nut, so the shape can move to any fret and play the same kind of chord from a new root.',
					cites: [1]
				},
				{
					text: 'Two shapes cover most of them: the open E chord and the open A chord, moved up the neck. Each has a major and a minor version, so four shapes play every major and minor chord.',
					cites: [1, 2]
				}
			]
		},
		{
			heading: 'Where the index finger lies',
			blocks: [
				{
					text: 'Lay finger 1 straight across the strings, just behind the fret wire and in line with it, where a fingertip goes for a single note. The nearer the fret, the less you have to press.',
					cites: [2, 3]
				},
				{
					text: 'Roll the finger a little onto its bony side, the side that faces the headstock. The firm edge then presses the strings, not the soft creases at the joints.',
					cites: [2]
				},
				{
					text: 'The string that most often buzzes or goes dead is the B string, string 2. It tends to fall in the crease of the index finger’s first joint. Slide the finger a little along the fret, or roll it a little more, until the crease sits between strings.',
					cites: [2]
				},
				{
					text: 'Keep the thumb in the middle of the back of the neck, behind finger 1 or 2, and squeeze between thumb and finger. A thumb hooked over the top of the neck pulls the barre out of line.',
					cites: [2, 3]
				},
				{
					text: 'After you fret a barre chord, pick it one string at a time, as in [[open-chords]]. A string that buzzes is the one to fix.',
					cites: [2]
				},
				{
					text: 'A barre takes real effort at first, and fret 1 takes the most. The light strings of an electric guitar make it easier than an acoustic. If your wrist hurts, stop and rest.',
					cites: [4]
				}
			]
		},
		{
			heading: 'The E form',
			blocks: [
				{
					text: 'Play an open E with fingers 2, 3 and 4 in place of 1, 2 and 3. Slide the whole shape up one fret and lay finger 1 across all six strings at fret 1. That is F: the barre holds strings 6, 2 and 1, finger 2 is on string 3 at fret 2, and fingers 3 and 4 are on strings 5 and 4 at fret 3.',
					cites: [1, 3]
				},
				{
					text: 'The root is on string 6, under the barre, and it names the chord. At fret 1 the chord is F, at fret 3 G and at fret 5 A.',
					cites: [2]
				},
				{
					text: 'For the minor form, take away the note on string 3. The barre now holds that string a fret lower, which makes the third minor. Fm has the barre at fret 1 and fingers 2 and 3 on strings 5 and 4 at fret 3.',
					cites: [1]
				},
				{
					kind: 'chords',
					chords: [BARRE_CHORDS.F, BARRE_CHORDS.Fm],
					note: 'F to Fm: the note on string 3 comes off, and the barre sounds that string a fret lower.',
					caption: 'F and Fm, the E form at fret 1.',
					description:
						'Two chord diagrams. F: finger 1 across all six strings at fret 1, finger 2 on the G string at fret 2, fingers 3 and 4 on the A and D strings at fret 3. Fm: finger 1 across all six strings at fret 1, fingers 2 and 3 on the A and D strings at fret 3'
				}
			]
		},
		{
			heading: 'The A form',
			blocks: [
				{
					text: 'The open A shape moves up the same way, with the root on string 5. B has finger 1 across strings 5 to 1 at fret 2, and fingers 2, 3 and 4 on strings 4, 3 and 2 at fret 4. Leave out string 6, and let the tip of finger 1 touch it so it stays quiet.',
					cites: [1]
				},
				{
					text: 'Bm is the open Am shape moved up, with the barre in place of the nut: finger 1 across fret 2, finger 2 on string 2 at fret 3, and fingers 3 and 4 on strings 4 and 3 at fret 4.',
					cites: [1, 2]
				},
				{
					kind: 'chords',
					chords: [BARRE_CHORDS.B, BARRE_CHORDS.Bm],
					note: 'B to Bm: finger 4 lifts, and finger 2 moves to fret 3 on string 2.',
					caption: 'B and Bm, the A form at fret 2.',
					description:
						'Two chord diagrams, low E silent in both. B: finger 1 across the A string to the high E string at fret 2, fingers 2, 3 and 4 on the D, G and B strings at fret 4. Bm: finger 1 across the A string to the high E string at fret 2, finger 3 on the D string and finger 4 on the G string at fret 4, finger 2 on the B string at fret 3'
				}
			]
		},
		{
			heading: 'I IV V with barres',
			blocks: [
				{
					text: 'In A, the I, IV and V chords are A, D and E. Hold A in the E form at fret 5. D and E go on string 5 in the A form, at frets 5 and 7. The hand stays near fret 5 and only the root string changes.'
				},
				{
					text: 'This layout works in any key: I on string 6, IV on string 5 at the same fret, and V on string 5 two frets higher. In B the whole move sits two frets higher: B at fret 7, E at fret 7 and F♯ at fret 9.'
				},
				{
					kind: 'chords',
					chords: [BARRE_CHORDS.A, BARRE_CHORDS.D, BARRE_CHORDS.E],
					note: 'A to D: the barre stays at fret 5 and the shape crosses to string 5. D to E: the same shape, two frets higher.',
					caption: 'A, D and E: I, IV and V in A.',
					description:
						'Three chord diagrams. A, the E form at fret 5: finger 1 across all six strings at fret 5, finger 2 on the G string at fret 6, fingers 3 and 4 on the A and D strings at fret 7. D, the A form at fret 5: low E silent, finger 1 across the A string to the high E string at fret 5, fingers 2, 3 and 4 on the D, G and B strings at fret 7. E, the A form at fret 7: the D shape two frets higher'
				},
				{
					text: 'Between chords, ease off the barre without lifting it off the strings, move, then press again on the beat.'
				}
			]
		}
	],
	sources: [SOURCES.barChord, SOURCES.barreChords, SOURCES.betterBarreChords, SOURCES.fChord],
	drills: [
		barres(
			'barre-chords/f',
			'F alone',
			'The E form at fret 1, strummed down on each beat. Pick it one string at a time first, and fix any string that buzzes.',
			START_BPM,
			F_ALONE,
			'onTheBeat'
		),
		barres(
			'barre-chords/bm',
			'Bm alone',
			'The A form at fret 2. Start the strum on string 5, and keep string 6 quiet under the tip of finger 1.',
			START_BPM,
			Array.from({ length: 4 }, () => ['Bm', 'A'] as const),
			'onTheBeat'
		),
		barres(
			'barre-chords/i-iv-v-in-a',
			'I IV V in A',
			'A at fret 5 on string 6, then D and E on string 5. The barre never leaves the strings.',
			START_BPM,
			[
				['A', 'E'],
				['D', 'A'],
				['E', 'A'],
				['A', 'E']
			]
		),
		barres(
			'barre-chords/i-iv-v-in-b',
			'I IV V in B',
			'The same moves two frets higher: B at fret 7, E at fret 7 and F♯ at fret 9.',
			START_BPM,
			[
				['B', 'E'],
				['E', 'A'],
				['F#', 'A'],
				['B', 'E']
			]
		),
		barres(
			'barre-chords/f-faster',
			'F alone, faster',
			'The first drill again. Every string still rings clear.',
			FASTER_BPM,
			F_ALONE,
			'onTheBeat'
		)
	]
});

/** An octave with its root on string 6 or 5: finger 1 on the root, the top note two strings over and two frets up. */
const octave = (string: 6 | 5, fret: number, length = 1): TabNote => ({
	string,
	fret,
	length,
	stroke: 'down',
	with: [{ string: string - 2, fret: fret + 2 }]
});

/** Four quarter-note octaves on each of G and A on string 6, then C and D on string 5. */
const OCTAVES_ALONG = (
	[
		[6, 3],
		[6, 5],
		[5, 3],
		[5, 5]
	] as const
).flatMap(([string, fret]) => Array.from({ length: 4 }, () => octave(string, fret)));

/** A four-bar line in A minor, in octaves: up string 6, down string 5 and back to A. */
const OCTAVE_MELODY: TabNote[] = [
	octave(6, 5),
	octave(6, 8),
	octave(6, 10, 2),
	octave(5, 7),
	octave(5, 5),
	octave(5, 3, 2),
	octave(5, 5),
	octave(5, 3),
	octave(5, 2),
	octave(6, 3),
	octave(6, 5, 4)
];

/** Sixteen sixteenth notes on one string and fret, picked down and up. */
const tremoloBar = (string: number, fret: number): TabNote[] =>
	alternate(
		line(
			Array.from({ length: 16 }, () => [string, fret] as const),
			0.25
		)
	);

/** E on string 2 at fret 5, four bars of sixteenths. */
const TREMOLO_ONE_NOTE = [5, 5, 5, 5].flatMap((fret) => tremoloBar(2, fret));

/** A bar of sixteenths on each of E, D, C and D on string 2. */
const TREMOLO_LINE = [5, 3, 1, 3].flatMap((fret) => tremoloBar(2, fret));

/** The octave shapes, with the strings between and above marked as not played. */
export const OCTAVE_SHAPES = {
	G: { name: 'G', frets: [3, null, 5, null, null, null], fingers: [1, 0, 3, 0, 0, 0], base: 3 },
	C: { name: 'C', frets: [null, 3, null, 5, null, null], fingers: [0, 1, 0, 3, 0, 0], base: 3 }
} as const satisfies Record<string, ChordShape>;

export const octavesAndTremoloPicking: Concept = written({
	id: 'octaves-and-tremolo-picking',
	title: 'Octaves and tremolo picking',
	summary: 'One note on two strings at once, and one note picked down and up as fast as it stays even.',
	tags: ['technique'],
	buildsOn: ['picking-down-and-up'],
	guitar: [
		{
			blocks: [
				{
					text: 'An octave is the same note twice, twelve frets or eight scale steps apart. On the guitar the two notes make one small shape that moves anywhere on the neck. Played together they thicken a melody without changing its notes.',
					cites: [2]
				}
			]
		},
		{
			heading: 'The octave shape',
			blocks: [
				{
					text: 'Put finger 1 on string 6. Skip string 5, and put finger 3 or 4 on string 4, two frets higher. That note is the same as the first, an octave up. With finger 1 at fret 3, both notes are G.',
					cites: [1, 2]
				},
				{
					text: 'With the root on string 5 the shape is the same: finger 1 on string 5, and finger 3 or 4 on string 3 two frets higher. Moved to strings 4 and 2, the top note sits three frets higher instead, because string 2 is tuned a major third above string 3, as in [[neck-and-open-strings]].',
					cites: [2]
				},
				{
					text: 'Finger 1 mutes the string between the two notes. Let the underside of finger 1 lie lightly against it, touching but not pressing. With the root on string 6 that is string 5. With the root on string 5 it is string 4.',
					cites: [1, 2]
				},
				{
					text: 'The thinner strings are muted the same way: the fretting fingers lean flat enough to touch them. With the root on string 5, the tip of finger 1 also touches string 6. Then one downstroke can strike through all the strings and only the two notes ring.',
					cites: [1, 2]
				},
				{
					kind: 'chords',
					chords: [OCTAVE_SHAPES.G, OCTAVE_SHAPES.C],
					note: 'Finger 1 frets the root and lies against the string marked X next to it, so that string stays silent.',
					caption: 'G and C in octaves, the root on string 6 and on string 5.',
					description:
						'Two diagrams starting at fret 3. G: finger 1 on the low E string at fret 3, finger 3 on the D string at fret 5. The A string between them is muted by the underside of finger 1, and the G, B and high E strings are muted. C: finger 1 on the A string at fret 3, finger 3 on the G string at fret 5. The D string between them is muted by the underside of finger 1, and the low E, B and high E strings are muted'
				},
				{ text: 'Tab writes an octave as two fret numbers in the same column, one above the other.' }
			]
		},
		{
			heading: 'Tremolo picking',
			blocks: [
				{
					text: 'Tremolo picking is the alternate picking of [[picking-down-and-up]], kept up fast and even on one note: down, up, down, up with no gap, so the note seems to hold and pulse. Surf guitar and many kinds of metal are built on it.',
					cites: [3, 4]
				},
				{
					text: 'Measured tremolo locks to the beat, most often in sixteenth notes: four picks a beat, counted 1 e & a as in [[sixteenth-strums]]. The drills here play it that way.',
					cites: [4]
				},
				{
					text: 'Move from the wrist, not the elbow, and keep the strokes small. Hold the pick with only a little of its tip showing, and grip it no harder than you need to. If the arm tightens up, stop, shake it out and start again.',
					cites: [4]
				},
				{
					text: 'Speed comes in steps. The first tremolo drill holds one note at 60, the next moves along the string at 70. Raise the tempo only when every pick still lands even.'
				}
			]
		}
	],
	sources: [SOURCES.riffhardOctaves, SOURCES.octaves, SOURCES.alternatePicking, SOURCES.tremoloPicking],
	drills: [
		tab(
			'octaves-and-tremolo-picking/octaves-along-strings',
			'Octaves along strings 6 and 5',
			'G and A with the root on string 6, then C and D on string 5. One downstroke each, and only two strings ring.',
			START_BPM,
			OCTAVES_ALONG
		),
		tab(
			'octaves-and-tremolo-picking/melody-in-octaves',
			'A melody in octaves',
			'Four bars in A minor. Keep the shape locked as it moves, and finger 1 against the middle string.',
			START_BPM,
			OCTAVE_MELODY
		),
		tab(
			'octaves-and-tremolo-picking/tremolo-one-note',
			'Tremolo on one note',
			'E on string 2, sixteenth notes picked down and up. Every pick as loud as the last.',
			START_BPM,
			TREMOLO_ONE_NOTE
		),
		tab(
			'octaves-and-tremolo-picking/tremolo-line',
			'Tremolo along the string, faster',
			'E, D, C and D on string 2, a bar each. The picking hand keeps going while the fretting hand moves.',
			70,
			TREMOLO_LINE
		),
		tab(
			'octaves-and-tremolo-picking/octaves-along-strings-faster',
			'Octaves along strings 6 and 5, faster',
			'The first drill again. The muted strings stay silent at speed.',
			FASTER_BPM,
			OCTAVES_ALONG
		)
	]
});

/** A minor, one octave up from fret 5 on string 6 and back down, three notes on strings 6 and 5. */
const MINOR_SCALE_LINE = line(
	[
		[6, 5],
		[6, 7],
		[6, 8],
		[5, 5],
		[5, 7],
		[5, 8],
		[4, 5],
		[4, 7],
		[4, 7],
		[4, 5],
		[5, 8],
		[5, 7],
		[5, 5],
		[6, 8],
		[6, 7],
		[6, 5]
	],
	0.5
);

/**
 * The scale line picked economy style: down and up in turn on each string, and on to the next string in the
 * direction the pick already moves.
 */
const ECONOMY_STROKES: readonly TabStroke[] = [
	'down',
	'up',
	'down',
	'down',
	'up',
	'down',
	'down',
	'up',
	'down',
	'up',
	'up',
	'down',
	'up',
	'up',
	'down',
	'up'
];

/** The scale line twice, picked down and up in turn. */
const ALTERNATE_LINE = alternate([...MINOR_SCALE_LINE, ...MINOR_SCALE_LINE]);

/** The same notes as `ALTERNATE_LINE`, picked economy style. */
const ECONOMY_LINE = [...MINOR_SCALE_LINE, ...MINOR_SCALE_LINE].map((note, i) => ({
	...note,
	stroke: ECONOMY_STROKES[i % ECONOMY_STROKES.length]
}));

/** The pentatonic position at fret 5 as pairs of strings with one between: up strings 6 to 1, then back down. */
const SKIPPING_UP: readonly (readonly [number, number])[] = [
	[6, 5],
	[4, 5],
	[6, 8],
	[4, 7],
	[5, 5],
	[3, 5],
	[5, 7],
	[3, 7],
	[4, 5],
	[2, 5],
	[4, 7],
	[2, 8],
	[3, 5],
	[1, 5],
	[3, 7],
	[1, 8]
];
const STRING_SKIPPING = alternate(line([...SKIPPING_UP, ...[...SKIPPING_UP].reverse()], 0.5));

/** One bar of Em picked from string 6 up to string 1 and back to string 3. */
const EM_ARPEGGIO: readonly (readonly [number, number])[] = [
	[6, 0],
	[5, 2],
	[4, 2],
	[3, 0],
	[2, 0],
	[1, 0],
	[2, 0],
	[3, 0]
];

/** One bar of C picked from string 5 up to string 1 and back to string 4. */
const C_ARPEGGIO: readonly (readonly [number, number])[] = [
	[5, 3],
	[4, 2],
	[3, 0],
	[2, 1],
	[1, 0],
	[2, 1],
	[3, 0],
	[4, 2]
];
const ARPEGGIOS = alternate(line([...EM_ARPEGGIO, ...C_ARPEGGIO, ...EM_ARPEGGIO, ...C_ARPEGGIO], 0.5));

export const pickingAcrossStrings: Concept = written({
	id: 'picking-across-strings',
	title: 'Picking across strings',
	summary: 'Two ways to pick a line that crosses strings, jumps over a string, and picks through a held chord.',
	tags: ['technique'],
	buildsOn: ['picking-down-and-up'],
	guitar: [
		{
			blocks: [
				{
					text: '[[picking-down-and-up]] picked down and up on one string. Most lines cross strings, and the pick has to get from one string to the next without losing time. There are two common ways to do it: alternate picking and economy picking.',
					cites: [2]
				}
			]
		},
		{
			heading: 'Alternate and economy picking',
			blocks: [
				{
					text: 'Alternate picking never breaks the down, up, down, up. When the line moves to another string, the next stroke is still the opposite of the last one, even if the pick has to come back over the string it just left.',
					cites: [1, 2]
				},
				{
					text: 'Economy picking alternates on each string too, but when the line moves to the next string, the pick keeps going the way it is already moving. A downstroke that ends on string 6 goes on through to string 5 as another downstroke. An upstroke carries on from string 4 to string 5 the same way.',
					cites: [3]
				},
				{
					text: 'With three notes on each string going up, alternate picking reads down up down, up down up. Economy picking reads down up down, down up down. Coming back down the strings it starts each string with an upstroke instead.',
					cites: [3]
				},
				{
					kind: 'tab',
					bars: [
						MINOR_SCALE_LINE.slice(0, 8).map((note, at) => ({
							string: note.string,
							fret: note.fret,
							at,
							stroke: at % 2 === 0 ? ('down' as const) : ('up' as const)
						})),
						MINOR_SCALE_LINE.slice(0, 8).map((note, at) => ({
							string: note.string,
							fret: note.fret,
							at,
							stroke: ECONOMY_STROKES[at]
						}))
					],
					noteNames: true,
					caption: 'A minor up from fret 5, picked alternate, then picked economy.',
					description:
						'Two bars of tab with the same eight notes, A B C on string 6 at frets 5, 7 and 8, D E F on string 5 at frets 5, 7 and 8, and G A on string 4 at frets 5 and 7. Bar 1 is picked down and up in turn. Bar 2 is picked down up down, down up down, down up'
				},
				{
					text: 'Neither way is wrong. Alternate picking keeps an even pulse in the arm that is easy to lock to the beat. Economy picking makes fewer, smaller moves. Learn both on the same line, then use the one that feels even.'
				}
			]
		},
		{
			heading: 'String skipping',
			blocks: [
				{
					text: 'String skipping is picking notes on two strings that are not next to each other, so the pick jumps the string between. It is harder with a pick than with the fingers, so it needs practice on its own.',
					cites: [2, 4]
				},
				{
					text: 'Practice it one pair of strings at a time, such as 6 and 4, then 5 and 3. Play each pair until the jump feels easy, with strict alternate picking.',
					cites: [4]
				},
				{
					text: 'The drill uses the A minor pentatonic position of [[minor-pentatonic]]. Keep the pick close to the strings as it jumps, and let the fretting fingers lie lightly against the string being skipped so it stays quiet.'
				}
			]
		},
		{
			heading: 'Arpeggios through a held chord',
			blocks: [
				{ text: 'An arpeggio plays the notes of a chord one at a time, going up or down.', cites: [5] },
				{
					text: 'On the guitar, hold the whole chord as for a strum, then pick its strings one by one and let each note ring on under the next.'
				},
				{
					text: 'The drill picks Em from string 6 and C from string 5, its root, up to string 1 and back. Pick them down and up in turn, as in the first drill.'
				}
			]
		}
	],
	sources: [
		SOURCES.alternatePicking,
		SOURCES.guitarPicking,
		SOURCES.economyPicking,
		SOURCES.stringSkipping,
		SOURCES.arpeggio
	],
	drills: [
		tab(
			'picking-across-strings/alternate',
			'A minor, alternate picking',
			'Up from A at fret 5 and back down, picked down and up in turn, even across strings.',
			START_BPM,
			ALTERNATE_LINE
		),
		tab(
			'picking-across-strings/economy',
			'A minor, economy picking',
			'The same notes. Going up, a downstroke carries on to the next string. Coming down, an upstroke does.',
			START_BPM,
			ECONOMY_LINE
		),
		tab(
			'picking-across-strings/string-skipping',
			'String skipping',
			'The pentatonic position in pairs of strings with one between, up and back down, picked down and up in turn.',
			START_BPM,
			STRING_SKIPPING
		),
		tab(
			'picking-across-strings/arpeggios',
			'Arpeggios on Em and C',
			'Hold each chord the whole bar and let every note ring. Start C on string 5.',
			START_BPM,
			ARPEGGIOS
		),
		tab(
			'picking-across-strings/alternate-faster',
			'A minor, alternate picking, faster',
			'The first drill again. The strokes stay even where the line crosses strings.',
			FASTER_BPM,
			ALTERNATE_LINE
		)
	]
});

/** A fingerpicked note: `[string, fret, finger]`, an eighth note long. */
type Plucked = readonly [number, number, TabFinger];

const plucked = (notes: readonly Plucked[]): TabNote[] =>
	notes.map(([string, fret, pluck]) => ({ string, fret, length: 0.5, pluck }));

/** Em with the thumb on string 6, then each finger on its own string: p i m a twice. */
const PIMA_EM: readonly Plucked[] = [
	[6, 0, 'p'],
	[3, 0, 'i'],
	[2, 0, 'm'],
	[1, 0, 'a'],
	[6, 0, 'p'],
	[3, 0, 'i'],
	[2, 0, 'm'],
	[1, 0, 'a']
];
const PIMA = plucked([...PIMA_EM, ...PIMA_EM, ...PIMA_EM, ...PIMA_EM]);

/** Up the fingers and back: p i m a, then p a m i, with the thumb on the root on beats 1 and 3. */
const upAndBack = (bass: number, fret: number, top: readonly [number, number, number]): Plucked[] => {
	const [g, b, e] = top;
	return [
		[bass, fret, 'p'],
		[3, g, 'i'],
		[2, b, 'm'],
		[1, e, 'a'],
		[bass, fret, 'p'],
		[1, e, 'a'],
		[2, b, 'm'],
		[3, g, 'i']
	];
};
const EM_UP_AND_BACK = upAndBack(6, 0, [0, 0, 0]);
const G_UP_AND_BACK = upAndBack(6, 3, [0, 0, 3]);
const UP_AND_BACK = plucked([...EM_UP_AND_BACK, ...G_UP_AND_BACK, ...EM_UP_AND_BACK, ...G_UP_AND_BACK]);

/** The thumb on every beat, between the root and a string above it, with i and m in between. */
const alternatingThumb = (
	[root, rootFret]: readonly [number, number],
	[other, otherFret]: readonly [number, number],
	[g, b]: readonly [number, number]
): Plucked[] => [
	[root, rootFret, 'p'],
	[3, g, 'i'],
	[other, otherFret, 'p'],
	[2, b, 'm'],
	[root, rootFret, 'p'],
	[3, g, 'i'],
	[other, otherFret, 'p'],
	[2, b, 'm']
];
const C_THUMB = alternatingThumb([5, 3], [4, 2], [0, 1]);
const AM_THUMB = alternatingThumb([5, 0], [4, 2], [2, 1]);
const STEADY_THUMB = plucked([...C_THUMB, ...AM_THUMB, ...C_THUMB, ...AM_THUMB]);

export const fingerpickingPatterns: Concept = written({
	id: 'fingerpicking-patterns',
	title: 'Fingerpicking patterns',
	summary: 'The thumb on the low strings, one finger for each high string, and a thumb that keeps time.',
	tags: ['technique'],
	buildsOn: ['open-chords'],
	guitar: [
		{
			blocks: [
				{
					text: 'Fingerpicking plucks the strings with the thumb and fingers instead of a pick. Each finger waits over its own string, so notes on strings far apart are as easy as notes next to each other, and several can sound at once.',
					cites: [1, 2]
				},
				{
					text: 'It is less common on a solid-body electric guitar than on an acoustic, but nothing about it is harder there. Set the pick down for these drills.',
					cites: [1]
				}
			]
		},
		{
			heading: 'p, i, m and a',
			blocks: [
				{
					text: 'Fingerpicking writes the picking-hand fingers as letters, from their Spanish names: p for the thumb (pulgar), i for the index finger (índice), m for the middle finger (medio) and a for the ring finger (anular). The little finger has no letter, because it is rarely used.',
					cites: [1, 3]
				},
				{
					text: 'A letter over a note says which finger plucks it, in the place a picking drill shows a stroke mark.',
					cites: [3]
				},
				{
					text: 'The thumb covers the bass strings: 6, 5 and usually 4. The index, middle and ring fingers line up over strings 3, 2 and 1, one finger to a string.',
					cites: [4]
				},
				{
					kind: 'tab',
					bars: [PIMA_EM.map(([string, fret, pluck], at) => ({ string, fret, at, pluck }))],
					caption: 'Em plucked p i m a, twice.',
					description:
						'One bar of tab on the open strings of Em, eight eighth notes: the low E string with the thumb, then the G, B and high E strings with the index, middle and ring fingers, twice'
				},
				{ text: 'The thumb plucks down, toward the floor, and the fingers pluck up, toward the palm.', cites: [5] }
			]
		},
		{
			heading: 'A steady thumb',
			blocks: [
				{
					text: 'The thumb keeps time. Most patterns start on a thumb note on the beat, and the fingers fit in between. Pluck the thumb a little harder than the fingers so the bass carries the pulse.',
					cites: [4, 5]
				},
				{
					text: 'In Travis picking, named after Merle Travis, the thumb plays on every beat and moves between two bass strings, such as strings 5 and 4 under C. The index and middle fingers play strings 3 and 2 between the thumb notes.',
					cites: [1, 6]
				},
				{
					kind: 'chords',
					chords: [OPEN_CHORDS.Em, OPEN_CHORDS.G, OPEN_CHORDS.C, OPEN_CHORDS.Am],
					note: 'The thumb starts each pattern on the root: string 6 for Em and G, string 5 for C and Am.',
					caption: 'The chords of the pattern drills, the open chords G, C, D and Em.',
					description:
						'Four chord diagrams. Em: fingers 1 and 2 on the A and D strings at fret 2. G: finger 2 on the low E string at fret 3, finger 1 on the A string at fret 2, finger 3 on the high E string at fret 3. C: low E silent, finger 3 on the A string at fret 3, finger 2 on the D string at fret 2, finger 1 on the B string at fret 1. Am: low E silent, fingers 2 and 3 on the D and G strings at fret 2, finger 1 on the B string at fret 1'
				},
				{
					text: 'Learn a pattern on one chord first. Once it runs without thinking, keep the same pattern going as the fretting hand changes chords, slowly, and raise the tempo only when it stays clean.',
					cites: [4, 5, 6]
				}
			]
		}
	],
	sources: [
		SOURCES.fingerstyle,
		SOURCES.guitarPicking,
		SOURCES.pima,
		SOURCES.howToFingerpick,
		SOURCES.fingerstyleTutorial,
		SOURCES.travisPicking
	],
	drills: [
		tab(
			'fingerpicking-patterns/pima',
			'p i m a on Em',
			'The thumb on string 6, then index, middle and ring on strings 3, 2 and 1, in order. Every note as loud as the last.',
			START_BPM,
			PIMA
		),
		tab(
			'fingerpicking-patterns/up-and-back',
			'Up and back, Em to G',
			'p i m a, then p a m i, the thumb on the root on beats 1 and 3. The pattern stays the same when the chord changes.',
			START_BPM,
			UP_AND_BACK
		),
		tab(
			'fingerpicking-patterns/alternating-thumb',
			'Alternating thumb, C to Am',
			'The thumb on every beat, between strings 5 and 4, with index and middle on strings 3 and 2 between.',
			START_BPM,
			STEADY_THUMB
		),
		tab(
			'fingerpicking-patterns/pima-faster',
			'p i m a on Em, faster',
			'The first drill again. The thumb still lands on the beat.',
			FASTER_BPM,
			PIMA
		)
	]
});

/** A natural harmonic touched over `fret` of `string`, picked down. */
const natural = (string: number, fret: number, length = 1): TabNote => ({
	string,
	fret,
	length,
	stroke: 'down',
	harmonic: 'natural'
});

/** The natural harmonic nodes, from the easiest. */
const EASY_NODES = [12, 7, 5] as const;

/** Frets 12, 7 and 5 on each string from 6 to 1, a beat each, with a beat's rest before the next string. */
const EACH_NODE: (TabNote | TabRest)[] = [6, 5, 4, 3, 2, 1].flatMap((string) => [
	...EASY_NODES.map((fret) => natural(string, fret)),
	{ rest: 1 }
]);

/** Four bars in E minor from the harmonics at frets 12 and 7 on strings 4 to 1: G A B D, E D B, F♯ E D B, A B E. */
const HARMONIC_MELODY: TabNote[] = [
	natural(3, 12),
	natural(4, 7),
	natural(2, 12),
	natural(3, 7),
	natural(1, 12, 2),
	natural(3, 7),
	natural(2, 12),
	natural(2, 7),
	natural(1, 12),
	natural(3, 7),
	natural(2, 12),
	natural(4, 7),
	natural(2, 12),
	natural(1, 12, 2)
];

/** The harmonics at frets 5, 7 and 12 on every string, each labeled with the note it sounds. */
const NODE_DIAMONDS: FretHarmonic[] = TUNINGS.guitar.strings.flatMap((_, string) =>
	EASY_NODES.map((touch) => ({
		string,
		touch,
		label: NOTE_NAMES_SHARP[pitchClass(harmonicNote(TUNINGS.guitar, string, touch))]
	}))
);

/** The harmonics at fret 12 on strings 3, 2 and 1, struck together. */
export const E_MINOR_HARMONICS: TabBar = [3, 2, 1].map((string) => ({ string, fret: 12, at: 0, harmonic: 'natural' }));

export const naturalHarmonics: Concept = written({
	id: 'natural-harmonics',
	title: 'Natural harmonics',
	summary: 'Touch a string over a fret wire without pressing it, and it rings high and clear.',
	tags: ['technique'],
	buildsOn: ['neck-and-open-strings'],
	guitar: [
		{
			blocks: [
				{
					text: 'A string vibrates as a whole and, at the same time, in halves, thirds, quarters and smaller equal parts. The points where two parts meet stay still. They are called nodes.',
					cites: [1]
				},
				{
					text: 'Touch a string lightly at a node and pick it. The touch stops every way of vibrating that moves at that point. What is left rings high and clear, like a bell: a harmonic.',
					cites: [1, 3]
				},
				{
					text: 'A natural harmonic is played on an open string. The fretting hand only touches the string, it never presses it to the fret.',
					cites: [2, 4]
				}
			]
		},
		{
			heading: 'Where the nodes are',
			blocks: [
				{
					text: 'Halfway along the string is fret 12. A third of the way is fret 7, and two thirds is fret 19. A quarter is fret 5, and three quarters is fret 24. A fifth is just behind fret 4, two fifths just behind fret 9 and three fifths just behind fret 16.',
					cites: [1, 2]
				},
				{
					kind: 'table',
					head: ['Fret', 'The string rings in', 'Above the open string'],
					rows: [
						['12', '2 parts', 'An octave'],
						['7 and 19', '3 parts', 'An octave and a fifth'],
						['5 and 24', '4 parts', 'Two octaves'],
						['4, 9 and 16', '5 parts', 'Two octaves and a major third']
					],
					caption: 'The natural harmonics of every string. The nodes for 5 parts sit just behind their fret wires.'
				},
				{
					text: 'The more parts, the higher and quieter the harmonic. Fret 12 is the easiest, then 7 and 5.',
					cites: [2, 3]
				},
				{
					kind: 'fretboard',
					from: 0,
					to: 12,
					dots: [],
					harmonics: NODE_DIAMONDS,
					caption: 'The harmonics at frets 5, 7 and 12, each named by the note it sounds.',
					description:
						'Frets 0 to 12, with a diamond on the wire of frets 5, 7 and 12 on every string. At fret 12 and at fret 5 each string sounds its own name: E, A, D, G, B and E from the low E string up, an octave higher at fret 12 and two octaves higher at fret 5. At fret 7 they sound B, E, A, D, F sharp and B'
				}
			]
		},
		{
			heading: 'The same harmonics as a violin',
			blocks: [
				{
					text: 'These are the same harmonics a violinist plays, at the same fractions of the string. On a violin, a light touch at the middle of the string sounds an octave up and a touch a third of the way along sounds an octave and a fifth up, just as at frets 12 and 7. The frets only mark where the fractions fall on a guitar.',
					cites: [5, 1]
				},
				{
					text: 'Violin music writes a touched note as a diamond. Tab does too: a natural harmonic is its fret number in a diamond, and the number is the fret to touch over, on the open string.',
					cites: [5]
				}
			]
		},
		{
			heading: 'An E minor chord at fret 12',
			blocks: [
				{
					text: 'Lay one finger across strings 3, 2 and 1 over fret 12, and strike all three. They sound G, B and E, an octave above the open strings. Together that is an E minor chord. Over fret 5 the same three strings sound E minor again, an octave higher.',
					cites: [2]
				},
				{
					kind: 'tab',
					bars: [E_MINOR_HARMONICS],
					caption: 'E minor in harmonics: strings 3, 2 and 1 touched over fret 12 and struck together.',
					description: 'One bar of tab: natural harmonics at fret 12 on the G, B and high E strings, struck together'
				}
			]
		},
		{
			heading: 'Playing them',
			blocks: [
				{
					text: 'Put a fretting finger directly over the fret wire, not behind it as for a fretted note. Touch the string lightly, without pressing.',
					cites: [3]
				},
				{
					text: 'Pick the string, then lift the finger straight away so the harmonic rings on. Left in place, the finger stops it.',
					cites: [3, 4]
				},
				{
					text: 'Harmonics are quieter than fretted notes, and the ones at frets 4 and 9 are quieter again. More volume and some overdrive or distortion bring them out.',
					cites: [2, 4]
				},
				{
					text: 'In a melody of harmonics, let each one ring into the next. Only the string being played is touched.',
					cites: [3]
				}
			]
		}
	],
	sources: [
		SOURCES.stringHarmonic,
		SOURCES.guitarHarmonics,
		SOURCES.harmonicsGuide,
		SOURCES.naturalHarmonics,
		SOURCES.violinTechnique
	],
	drills: [
		tab(
			'natural-harmonics/each-node',
			'Each node on each string',
			'Frets 12, 7 and 5 on each string from 6 to 1. Touch over the wire, pick, and lift.',
			START_BPM,
			EACH_NODE
		),
		tab(
			'natural-harmonics/melody',
			'A melody in harmonics',
			'Four bars in E minor from frets 12 and 7 on strings 4 to 1. Let each harmonic ring into the next.',
			START_BPM,
			HARMONIC_MELODY
		),
		tab(
			'natural-harmonics/each-node-faster',
			'Each node on each string, faster',
			'The first drill again. Every harmonic still rings clear.',
			FASTER_BPM,
			EACH_NODE
		)
	]
});

/** The barre shapes played as touch harmonics: G in the E form and C in the A form, both at fret 3. */
export const TOUCH_CHORDS = {
	G: { name: 'G', frets: [3, 5, 5, 4, 3, 3], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 3, from: 0, to: 5 }, base: 3 },
	C: {
		name: 'C',
		frets: [null, 3, 5, 5, 5, 3],
		fingers: [0, 1, 2, 3, 4, 1],
		barre: { fret: 3, from: 1, to: 5 },
		base: 3
	}
} as const satisfies Record<string, ChordShape>;

/** A fretted note played as a touch harmonic: touched twelve frets higher and plucked with the thumb. */
const touched = (string: number, fret: number): TabNote => ({ string, fret, pluck: 'p', harmonic: 'artificial' });

/** Four notes of G, then four of C, out of the held shapes, twice. */
const TOUCH_G_TO_C: TabNote[] = Array.from({ length: 2 }, () => [
	touched(6, 3),
	touched(4, 5),
	touched(3, 4),
	touched(2, 3),
	touched(5, 3),
	touched(4, 5),
	touched(3, 5),
	touched(2, 5)
]).flat();

/** The first two bars of the touch drill as tab, a quarter note each. */
const TOUCH_BARS: TabBar[] = [0, 4].map((first) =>
	TOUCH_G_TO_C.slice(first, first + 4).map(({ string, fret, pluck, harmonic }, i) => ({
		string,
		fret,
		at: i * 2,
		pluck,
		harmonic
	}))
);

/** D on string 3 as a pinch harmonic held for two beats with vibrato, then two beats' rest, four times. */
const PINCH_ONE_NOTE: (TabNote | TabRest)[] = Array.from({ length: 4 }, (): (TabNote | TabRest)[] => [
	{ string: 3, fret: 7, length: 2, stroke: 'down', harmonic: 'pinch', vibrato: true },
	{ rest: 2 }
]).flat();

export const artificialHarmonics: Concept = written({
	id: 'artificial-harmonics',
	title: 'Artificial harmonics',
	summary: 'Harmonics on fretted notes: touched twelve frets higher, pinched with the pick, or tapped.',
	tags: ['technique'],
	buildsOn: ['natural-harmonics'],
	guitar: [
		{
			blocks: [
				{
					text: 'A fretted note shortens the string, so every node moves up the neck by as many frets as the note is fretted. Twelve frets above the fretted note is the new halfway point, and the harmonic there sounds the note an octave up.',
					cites: [1, 2]
				},
				{
					text: 'Harmonics on fretted notes are called artificial harmonics. The fretting hand holds the note, so the picking hand finds the node.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Touch harmonics',
			blocks: [
				{
					text: "Hold a note or a chord shape. Rest the tip of the picking hand's index finger lightly on the string, directly over the fret wire twelve frets higher, and pluck the string behind it with the thumb.",
					cites: [2, 3]
				},
				{
					text: 'Lift the index finger as soon as the string is plucked, so the harmonic rings. Plucking farther from the index finger gives a louder, clearer harmonic.',
					cites: [2]
				},
				{
					text: 'With a barre chord held, every note has its node twelve frets above it, so one shape gives a harmonic on every string. Set the pick down for the touch drills.',
					cites: [2]
				},
				{
					kind: 'chords',
					chords: [TOUCH_CHORDS.G, TOUCH_CHORDS.C],
					note: 'Hold the shape and touch each string twelve frets above its fretted note: frets 15 to 17.',
					caption: 'G and C as barre chords at fret 3, the shapes of the touch drill.',
					description:
						'Two diagrams starting at fret 3. G in the E form: finger 1 barres all six strings at fret 3, finger 3 on the A string at fret 5, finger 4 on the D string at fret 5, finger 2 on the G string at fret 4. C in the A form: low E silent, finger 1 barres the A string to the high E string at fret 3, fingers 2, 3 and 4 on the D, G and B strings at fret 5'
				},
				{ text: 'Tab writes a touch harmonic as the fretted note in a diamond, with the fret to touch over above it.' },
				{
					kind: 'tab',
					bars: TOUCH_BARS,
					caption: 'Four notes of G, then four of C, each touched twelve frets above the fretted note.',
					description:
						'Two bars of tab in quarter notes, each a touch harmonic plucked with the thumb. Bar 1, from G: the low E string at fret 3, the D string at fret 5, the G string at fret 4 and the B string at fret 3. Bar 2, from C: the A string at fret 3, then the D, G and B strings at fret 5'
				}
			]
		},
		{
			heading: 'Pinch harmonics',
			blocks: [
				{
					text: 'A pinch harmonic is played with the pick. Hold the pick so only a little of its tip shows. As the pick strikes the string, the side of the thumb brushes it an instant later. Then the hand moves away, so the thumb does not mute the note.',
					cites: [4, 5]
				},
				{
					text: 'The brush stops the fretted note and leaves a high harmonic of it: the squeal heard all through rock and metal guitar. Billy Gibbons and Zakk Wylde are known for it.',
					cites: [1, 5]
				},
				{
					text: 'Where the pick strikes sets which harmonic sounds, and the spots are over the pickups. Move the pick a little at a time until the harmonic comes out. Pick firmly, on the bridge pickup with a distorted sound. Humbuckers make it easier than single coils.',
					cites: [4, 5]
				},
				{ text: 'Expect misses at first. Find the spot on one note before playing it in time.', cites: [4] },
				{
					text: 'Tab writes P.H. over a pinch harmonic, and its fret number in a diamond. Unlike a natural harmonic, an artificial one can take vibrato, as in [[bends-and-vibrato]]. The pinch drill plays the harmonic two octaves above the fretted note.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Tapped harmonics',
			blocks: [
				{
					text: 'A tapped harmonic needs no pluck. Fret a note, then tap the string with a picking-hand finger directly over the fret wire twelve frets higher, and bounce straight off it. With fret 3 held, tap over fret 15.',
					cites: [1, 3, 5]
				},
				{
					text: 'It sounds less clean and less loud than a touch harmonic. Eddie Van Halen made it famous.',
					cites: [2, 1]
				}
			]
		}
	],
	sources: [
		SOURCES.stringHarmonic,
		SOURCES.artificialHarmonics,
		SOURCES.harmonicsGuide,
		SOURCES.pinchHarmonics,
		SOURCES.guitarHarmonics
	],
	drills: [
		tab(
			'artificial-harmonics/touch-g-to-c',
			'Touch harmonics, G to C',
			'Hold G, then C, at fret 3. Touch each note twelve frets higher with the index finger and pluck with the thumb.',
			START_BPM,
			TOUCH_G_TO_C
		),
		tab(
			'artificial-harmonics/pinch',
			'A pinch on one note',
			'D on string 3, a pinch harmonic held with vibrato every bar. Move the pick until it squeals every time.',
			START_BPM,
			PINCH_ONE_NOTE
		),
		tab(
			'artificial-harmonics/touch-g-to-c-faster',
			'Touch harmonics, G to C, faster',
			'The first drill again. Lift the index finger as soon as the thumb plucks.',
			FASTER_BPM,
			TOUCH_G_TO_C
		)
	]
});
