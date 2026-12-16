import type { StrumPatternName, TabNote, TabStroke } from '@fc/drills';
import type { FretDot } from '@fc/ui';
import { SOURCES } from './sources';
import type { ChordShape, Lesson, LessonDrill } from './types';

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

/** The open shapes of lessons 3 and 4, fingered as the player's chord diagrams finger them. */
export const OPEN_CHORDS = {
	Em: { name: 'Em', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 1, 2, 0, 0, 0] },
	Am: { name: 'Am', frets: [null, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
	E: { name: 'E', frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
	A: { name: 'A', frets: [null, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
	D: { name: 'D', frets: [null, null, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
	G: { name: 'G', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
	C: { name: 'C', frets: [null, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] }
} as const satisfies Record<string, ChordShape>;

/** Every chord of lesson 3, one bar each. */
const SEVEN_CHORDS = ['Em', 'Am', 'E', 'A', 'D', 'G', 'C'];

export const firstChords: Lesson = {
	id: 'first-chords',
	title: 'First chords',
	summary: 'Em, Am, E, A, D, G and C, and the moves between them.',
	sections: [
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
};

export const strumming: Lesson = {
	id: 'strumming',
	title: 'Strumming',
	summary: 'The hand swings down and up on every eighth and misses the strings on some.',
	sections: [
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
};

export const sixteenthStrums: Lesson = {
	id: 'sixteenth-strums',
	title: 'Sixteenth strums and muted strums',
	summary: 'The same swing at twice the speed, and a strum that clicks instead of ringing.',
	sections: [
		{
			blocks: [
				{
					text: 'Sixteenth notes split each beat into four. Count them 1 e & a, 2 e & a, and so on through the bar. In funk and in a lot of rock the strumming hand keeps a steady motion in sixteenths.',
					cites: [1, 2]
				},
				{
					text: 'The hand swings down on 1, up on e, down on & and up on a. That is the swing of lesson 4 at twice the speed: a full down and up every half beat. A down still always falls on a number or an &, and an up on an e or an a.',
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
};

/** The power chords of lesson 6 in standard tuning, fingered as the player's chord diagrams finger them. */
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

export const powerChords: Lesson = {
	id: 'power-chords',
	title: 'Power chords, palm muting and drop D',
	summary: 'Root and fifth in one movable shape, the picking hand muting the strings, and string 6 tuned down to D.',
	sections: [
		{
			blocks: [
				{
					text: 'A power chord is only the root and the fifth, sometimes with the root again an octave up. It leaves out the third, so it is neither major nor minor. It is named by its root and a 5: E5, G5, C5.',
					cites: [1, 2]
				},
				{
					text: 'Power chords are made for an electric guitar with distortion or overdrive. With distortion the root and fifth sound fuller and heavier, because their overtones line up. If you play through a guitar-to-USB cable, turn up the drive in your amp software for this lesson.',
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
					text: 'To get back to standard, tune string 6 up until the tuner reads E. By ear, fret string 6 at fret 5 and tune it until it matches the open A string, as in lesson 1.'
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
};
