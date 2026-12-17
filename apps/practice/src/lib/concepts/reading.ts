import type { TabNote as DrillNote } from '@fc/drills';
import type { TabBar } from '@fc/ui';
import { chordSteps } from './form';
import { FASTER_BPM, START_BPM, tab } from './guitar-playing';
import { SOURCES } from './sources';
import type { Concept } from './types';
import { textCard, written } from './written';

/** The chord chart the idea reads: one row per line of the page, with bar lines written as a plain-text chart does. */
export const CHART: readonly (readonly string[])[] = [
	['1', '|: C / / / | Am / / / | F / G / | 1. C / / / :|'],
	['2', '2. F / G7 / | C / / / ||']
];

export const chordCharts: Concept = written({
	id: 'chord-charts',
	title: 'Chord charts',
	summary: 'Read a page of chord symbols and slashes, with repeats and first and second endings.',
	aka: ['Chord sheet', 'Slash notation'],
	tags: ['reading', 'form'],
	buildsOn: ['song-sections', 'time-signatures'],
	sections: [
		{
			blocks: [
				{
					text: 'A chord chart gives a song’s chords and its bars, and leaves the notes to the player. It is the page session players are handed most often in pop and jazz.',
					cites: [1]
				},
				{
					text: 'Bar lines, written |, split the chart into bars. A chord symbol is played from the beat it is written on, and each slash after it is one more beat of the same chord. In 4/4, C / / / is C for the whole bar, and F / G / is F for two beats and G for two.',
					cites: [1]
				},
				{
					kind: 'table',
					caption:
						'A chord chart in 4/4, nine bars long once the repeat is played. The double bar at the end marks the end.',
					head: ['Line', 'Bars'],
					rows: CHART
				}
			]
		},
		{
			heading: 'Repeats and endings',
			blocks: [
				{
					text: 'The bars between |: and :| are played twice. A :| with no |: before it sends you back to the start.',
					cites: [2]
				},
				{
					text: 'Numbered endings change the last bars of a repeat. The first time through, play the bar marked 1. and go back. The second time, skip it and play the bar marked 2. in its place.',
					cites: [2]
				},
				{
					kind: 'table',
					caption: 'The marks of a chord chart.',
					head: ['Mark', 'What to play'],
					rows: [
						['C / / /', 'C for four beats: the chord on beat 1 and a slash for each beat after it'],
						['F / G /', 'F for two beats, then G for two'],
						['|:', 'Repeat from here'],
						[':|', 'Go back to the last |:, or to the start when there is none'],
						['1.', 'Play this bar the first time through only'],
						['2.', 'Play this bar the second time, in place of the first ending']
					]
				},
				{
					kind: 'example',
					title: 'The chart, played',
					detail: 'C, Am, F G, C, then again with the second ending: F G7, C',
					bpm: 120,
					steps: [
						...chordSteps(['C', 'Am'], 4),
						...chordSteps(['F', 'G']),
						...chordSteps(['C', 'C', 'Am'], 4),
						...chordSteps(['F', 'G', 'F', 'G7']),
						...chordSteps(['C'], 4)
					]
				},
				{
					text: 'A chart often names its sections, or marks them with letters such as A A B A, so a band can say where to start. [[song-sections]] has the usual forms.',
					cites: [1]
				}
			]
		}
	],
	cards: [
		textCard(
			'what',
			'What does a chord chart leave out?',
			'The notes. It gives the chords and the bars, and leaves the notes to the player.'
		),
		textCard(
			'slash',
			'What does a slash after a chord mean in a chart?',
			'One more beat of the same chord. In 4/4, F / G / is F for two beats and G for two.'
		),
		textCard(
			'repeat',
			'What do |: and :| mean?',
			'Play the bars between them twice. A :| with no |: before it sends you back to the start.'
		),
		textCard(
			'endings',
			'How do the endings marked 1. and 2. work?',
			'The first time, play the bar marked 1. and go back. The second time, skip it and play the bar marked 2. in its place.'
		)
	],
	sources: [SOURCES.chordChart, SOURCES.repeatSign],
	drills: []
});

/** C major one string at a time from string 5, then the same five strings struck together. */
const C_CHORD_TAB: readonly TabBar[] = [
	[
		{ string: 5, fret: 3, at: 0 },
		{ string: 4, fret: 2, at: 2 },
		{ string: 3, fret: 0, at: 4 },
		{ string: 2, fret: 1, at: 6 }
	],
	[5, 4, 3, 2, 1].map((string) => ({ string, fret: [3, 2, 0, 1, 0][5 - string], at: 0 }))
];

/** C, E, G, C, E and G in the open position, up and back down, one beat each. */
const C_ARPEGGIO: readonly (readonly [number, number])[] = [
	[5, 3],
	[4, 2],
	[3, 0],
	[2, 1],
	[1, 0],
	[1, 3]
];

const STRINGS_AND_FRETS: DrillNote[] = [...C_ARPEGGIO, ...C_ARPEGGIO.toReversed().slice(1)].map(([string, fret]) => ({
	string,
	fret
}));

/** One of each mark a drill can play: a hammer-on, a pull-off, a slide, a bend, vibrato, palm mutes and a harmonic. */
const MARKS: DrillNote[] = [
	{ string: 3, fret: 5, length: 0.5, stroke: 'down', slur: 'hammer' },
	{ string: 3, fret: 7, length: 0.5 },
	{ string: 3, fret: 7, length: 0.5, stroke: 'down', slur: 'pull' },
	{ string: 3, fret: 5, length: 0.5 },
	{ string: 3, fret: 5, length: 0.5, stroke: 'down', slur: 'slide' },
	{ string: 3, fret: 7, length: 1.5 },
	{ string: 3, fret: 9, stroke: 'down' },
	{ string: 3, fret: 7, length: 2, stroke: 'down', bend: 'full' },
	{ string: 2, fret: 8, length: 2, stroke: 'down', vibrato: true },
	...Array.from({ length: 4 }, () => ({ string: 6, fret: 0, length: 0.5, stroke: 'down' as const, palmMute: true })),
	{ string: 3, fret: 12, length: 2, stroke: 'down', harmonic: 'natural' }
];

export const readingTab: Concept = written({
	id: 'reading-tab',
	title: 'Reading tab',
	summary: 'Strings, fret numbers and the marks for picking, slurs, bends, vibrato, palm mutes and harmonics.',
	aka: ['Tablature', 'Guitar tab'],
	tags: ['reading', 'technique'],
	buildsOn: ['neck-and-open-strings'],
	sections: [
		{
			blocks: [
				{
					text: 'Tab writes music as places for the fingers rather than as pitches. Each line is a string and each number is the fret to press on it. 0 is the open string.',
					cites: [1, 2]
				},
				{
					text: 'Here the top line is string 1, the highest and thinnest, and the bottom line is string 6, the lowest. Not all tab agrees, so check the string names at the left of a page before you read it.',
					cites: [1, 2]
				},
				{
					text: 'Read from left to right. Numbers in the same column are played together, as a chord. Each bar is split into slots, eight to a bar in 4/4, so how far along a number sits shows when it is played.'
				},
				{
					kind: 'tab',
					bars: C_CHORD_TAB,
					noteNames: true,
					caption: 'A C chord one string at a time, then all five strings together.',
					description:
						'Two bars of tab. Bar 1: string 5 at fret 3, string 4 at fret 2, string 3 open and string 2 at fret 1, one after another. Bar 2: the same four with string 1 open, all in one column'
				}
			]
		}
	],
	guitar: [
		{
			heading: 'Picking marks',
			blocks: [
				{
					text: 'A downstroke is drawn as a square bracket open at the bottom, and an upstroke as a V. They are the down-bow and up-bow signs of string players. [[picking-down-and-up]] teaches both.',
					cites: [3]
				},
				{
					kind: 'tab',
					bars: [
						Array.from({ length: 8 }, (_, at) => ({
							string: 3,
							fret: 0,
							at,
							stroke: at % 2 === 0 ? ('down' as const) : ('up' as const)
						}))
					],
					caption: 'Eighth notes on the open G string, picked down and up in turn.',
					description: 'One bar of tab: eight eighth notes on the open G string, downstroke, upstroke, in turn'
				},
				{
					text: 'Without a pick, a letter names the finger that plucks: p for the thumb, i for the index, m for the middle and a for the ring finger. [[fingerpicking-patterns]] uses them.',
					cites: [3]
				},
				{
					kind: 'tab',
					bars: [
						[
							{ string: 5, fret: 3, at: 0, pluck: 'p' },
							{ string: 3, fret: 0, at: 2, pluck: 'i' },
							{ string: 2, fret: 1, at: 4, pluck: 'm' },
							{ string: 1, fret: 0, at: 6, pluck: 'a' }
						]
					],
					caption: 'A C chord plucked thumb, index, middle, ring.',
					description:
						'One bar of tab: string 5 at fret 3 with the thumb, the open G string with the index finger, string 2 at fret 1 with the middle finger and the open high E string with the ring finger'
				}
			]
		},
		{
			heading: 'Slurs',
			blocks: [
				{
					text: 'A hammer-on is an arc to a higher fret with h over it, and a pull-off an arc to a lower fret with p. A slanted line is a slide, up or down the string. Only the first note is picked. [[hammer-ons-pull-offs-and-slides]] teaches all three.',
					cites: [1, 2]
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
					caption: 'A hammer-on, a pull-off, a slide up and a slide down, all on the G string.',
					description:
						'One bar of tab on the G string: fret 5 hammered on to fret 7, fret 7 pulled off to fret 5, fret 5 slid up to fret 7, and fret 7 slid down to fret 5'
				}
			]
		},
		{
			heading: 'Bends and vibrato',
			blocks: [
				{
					text: 'A bend is an arrow up from the note, marked ½ for a half step or full for a whole step. A wavy line over a note is vibrato. [[bends-and-vibrato]] teaches both.',
					cites: [1, 2]
				},
				{
					kind: 'tab',
					bars: [
						[
							{ string: 3, fret: 7, at: 0, stroke: 'down', bend: 'half' },
							{ string: 3, fret: 7, at: 4, stroke: 'down', bend: 'full' }
						]
					],
					caption: 'Fret 7 on the G string bent a half step, then a whole step.',
					description: 'One bar of tab: fret 7 on the G string bent a half step, then fret 7 again bent a whole step'
				},
				{
					kind: 'tab',
					bars: [
						[
							{ string: 2, fret: 8, at: 0, stroke: 'down', vibrato: true },
							{ string: 3, fret: 7, at: 4, stroke: 'down', bend: 'full', vibrato: true }
						]
					],
					caption: 'A held note with vibrato, then a whole-step bend held with vibrato.',
					description:
						'One bar of tab: fret 8 on the B string with vibrato, then fret 7 on the G string bent a whole step with vibrato'
				}
			]
		},
		{
			heading: 'Palm mutes',
			blocks: [
				{
					text: 'P.M. over a note means palm mute it, and a dashed line after it carries the mute on to the last note it reaches. [[power-chords#palm-muting]] teaches it.',
					cites: [1]
				},
				{
					kind: 'tab',
					bars: [
						[
							...[0, 1, 2, 3, 4, 5].map((at) => ({ string: 6, fret: 0, at, stroke: 'down' as const, palmMute: true })),
							{ string: 6, fret: 3, at: 6, stroke: 'down' }
						]
					],
					caption: 'Six palm-muted eighths on the low E string, then one note left to ring.',
					description:
						'One bar of tab: six palm-muted eighth notes on the open low E string, then fret 3 on the low E string, not muted'
				}
			]
		},
		{
			heading: 'Harmonics',
			blocks: [
				{
					text: 'A diamond around a fret number is a harmonic. On its own it is a natural harmonic, touched over that fret wire. With touch and a fret number above it, it is an artificial harmonic: fret the note and touch the string over that fret. P.H. over it means a pinch harmonic. [[natural-harmonics]] and [[artificial-harmonics]] teach all three.',
					cites: [1, 2]
				},
				{
					kind: 'tab',
					bars: [
						[
							{ string: 3, fret: 12, at: 0, harmonic: 'natural' },
							{ string: 3, fret: 2, at: 3, harmonic: 'artificial' },
							{ string: 3, fret: 7, at: 6, stroke: 'down', harmonic: 'pinch' }
						]
					],
					caption: 'A natural harmonic, an artificial harmonic and a pinch harmonic on the G string.',
					description:
						'One bar of tab on the G string: a natural harmonic at fret 12, fret 2 played as an artificial harmonic touched at fret 14, and fret 7 played as a pinch harmonic'
				}
			]
		},
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'The first drill reads a C chord across five strings, one note at a time, up and back. The second plays one of each mark in turn: a hammer-on, a pull-off, a slide, a whole-step bend after its target, vibrato, four palm-muted notes and a natural harmonic. The last is the first again, faster.'
				}
			]
		}
	],
	sources: [SOURCES.tablature, SOURCES.readingTab, SOURCES.bowStroke],
	drills: [
		tab(
			'reading-tab/strings-and-frets',
			'Strings and frets',
			'A C chord one note at a time, up and back. Find each string and fret before you play it.',
			START_BPM,
			STRINGS_AND_FRETS
		),
		tab(
			'reading-tab/marks',
			'One of each mark',
			'A hammer-on, a pull-off, a slide, a bend, vibrato, palm mutes and a harmonic. Read the mark before the note.',
			START_BPM,
			MARKS
		),
		tab(
			'reading-tab/strings-and-frets-faster',
			'Strings and frets, faster',
			'The first drill again. Look one note ahead.',
			FASTER_BPM,
			STRINGS_AND_FRETS
		)
	]
});
