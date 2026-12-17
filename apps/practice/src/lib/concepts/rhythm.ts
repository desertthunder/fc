import type { RhythmName } from '@fc/theory';
import type { FootName } from '@fc/drills';
import { SOURCES } from './sources';
import { textCard, written } from './written';
import type { LessonDrill } from './content';
import type { Concept } from './types';

const rhythm = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	name: RhythmName,
	foot: FootName = 'all'
): LessonDrill => ({ id, title, note, instrument: 'pad', bpm, settings: { type: 'rhythm', rhythm: name, foot } });

export const sixteenthNoteGrid: Concept = written({
	id: 'sixteenth-note-grid',
	title: 'Sixteenth-note grid',
	summary: 'Six patterns over a steady foot.',
	tags: ['rhythm'],
	buildsOn: [],
	sections: [
		{
			blocks: [
				{
					text: 'Every drill here is one bar cut into sixteen equal steps, with your foot on the four beats. Your hands play some of the steps and leave the rest. The foot is the point: it is what the pattern is measured against.'
				}
			]
		},
		{
			heading: 'Off the beat',
			blocks: [
				{
					text: 'Syncopation is what happens when notes that would sit on the beat arrive early instead. The most common version in pop splits eight steps into three, three and two rather than four and four. That grouping is called the tresillo.',
					cites: [1]
				},
				{
					kind: 'rhythm',
					bars: ['>... ..x. .... x...'],
					caption: 'The tresillo: three hits in one bar, three eighths apart, then two.',
					description: 'The tresillo in one bar of sixteenth notes'
				},
				{
					text: 'Start with the patterns that land on the beat, and only then move the hands off it. If the foot wavers, slow down.'
				}
			]
		}
	],
	cards: [
		textCard('steps', 'How many steps does a bar of sixteenth notes in 4/4 have?', 'Sixteen: four on each beat.'),
		textCard(
			'tresillo',
			'What is the tresillo?',
			'Eight steps grouped three, three and two rather than four and four. It is the most common syncopation in pop.'
		)
	],
	sources: [SOURCES.popRhythm],
	drills: [
		rhythm(
			'feeling-the-grid/quarters',
			'Quarter notes',
			'Hands and foot together. Make them one sound.',
			80,
			'quarters'
		),
		rhythm('feeling-the-grid/eighths', 'Eighth notes', 'Two hits per foot tap, evenly spaced.', 80, 'eighths'),
		rhythm(
			'feeling-the-grid/offbeats',
			'Offbeat eighths',
			'Hands only between the foot taps. Never together.',
			72,
			'offbeats'
		),
		rhythm(
			'feeling-the-grid/tresillo',
			'Tresillo, 3-3-2',
			'Count 1-2-3, 1-2-3, 1-2. The foot stays in four.',
			84,
			'tresillo'
		),
		rhythm(
			'feeling-the-grid/pushes',
			'Sixteenth pushes',
			'Some hits land a sixteenth early. Keep the foot stubborn.',
			72,
			'push'
		),
		rhythm(
			'feeling-the-grid/clave',
			'Son clave, 3-2',
			'Three hits in the first half of the bar and two in the second, with the foot on 2 and 4.',
			84,
			'clave',
			'twoAndFour'
		)
	]
});

export const singleStrokesDoublesAndParadiddles: Concept = written({
	id: 'single-strokes-doubles-and-paradiddles',
	title: 'Single strokes, doubles and paradiddles',
	summary: 'Even strokes on one hand, then singles, doubles and the paradiddle.',
	tags: ['technique', 'rhythm'],
	buildsOn: [],
	pad: [
		{
			blocks: [
				{
					text: 'Warm-ups work one hand at a time. Eight on a hand is eight strokes with the right, then eight with the left, letting the stick bounce back up after each. Double beat is the same idea in pairs, and it is how double strokes get even.',
					cites: [2]
				},
				{
					text: 'Accent tap adds dynamics: one loud stroke followed by three quiet ones on the same hand. The quiet ones should stay low.'
				}
			]
		},
		{
			heading: 'Rudiments',
			blocks: [
				{
					text: 'Rudiments are the short sticking patterns drumming is built from. The Percussive Arts Society lists forty, in four families: rolls, diddles, flams and drags. These drills start with three of them.',
					cites: [1]
				},
				{
					text: "The society's advice is to practice each one slow to fast and back to slow, or at a steady march tempo. These drills are the steady kind. Raise the tempo yourself when a take comes out even.",
					cites: [1]
				}
			]
		}
	],
	sources: [SOURCES.rudiments, SOURCES.warmups],
	drills: [
		rhythm(
			'sticks-warm-ups/eight-on-a-hand',
			'Eight on a hand',
			'Every stroke the same height and the same volume.',
			80,
			'eightOnAHand'
		),
		rhythm('sticks-warm-ups/accent-tap', 'Accent tap', 'One loud, three quiet, then swap hands.', 76, 'accentTap'),
		rhythm(
			'sticks-warm-ups/double-beat',
			'Double beat',
			'Two quick strokes, then space. The second should be as loud as the first.',
			72,
			'doubleBeat'
		),
		rhythm(
			'sticks-warm-ups/singles',
			'Single stroke roll',
			'Right, left, right, left. Listen for one hand being louder.',
			84,
			'singles'
		),
		rhythm(
			'sticks-warm-ups/doubles',
			'Double stroke open roll',
			'Two per hand. It should sound exactly like the single stroke roll.',
			76,
			'doubles'
		),
		rhythm(
			'sticks-warm-ups/paradiddle',
			'Single paradiddle',
			'Right left right right, left right left left. The accent swaps hands every four.',
			80,
			'paradiddle'
		)
	]
});

export const diddlesAndRolls: Concept = written({
	id: 'diddles-and-rolls',
	title: 'More diddles and a roll',
	summary: 'The five stroke roll and two longer paradiddles.',
	tags: ['technique', 'rhythm'],
	buildsOn: ['single-strokes-doubles-and-paradiddles'],
	pad: [
		{
			blocks: [
				{
					text: 'The diddle family on the PAS list is the paradiddles: single strokes with a double mixed in. The double is what turns the sticking around, so the lead can pass from hand to hand without you having to think about it.',
					cites: [1]
				},
				{
					text: 'The double paradiddle and the paradiddle-diddle are six notes long and are played here as triplets, three notes to a beat. The grid for them has twelve steps, not sixteen.'
				}
			]
		},
		{
			heading: 'The five stroke roll',
			blocks: [
				{
					text: 'Two doubles and an accented single: right right, left left, right. Then it starts again from the left. It is number 7 on the PAS list, among the rolls, and a good place to learn to end a roll cleanly.',
					cites: [1]
				}
			]
		}
	],
	sources: [SOURCES.rudiments],
	drills: [
		rhythm(
			'diddles-and-rolls/five-stroke',
			'Five stroke roll',
			'Four quiet strokes into one accent, then lead with the other hand.',
			72,
			'fiveStroke'
		),
		rhythm(
			'diddles-and-rolls/double-paradiddle',
			'Double paradiddle',
			'Four singles and a double. Counted in threes, foot on 1 and 3.',
			76,
			'doubleParadiddle',
			'oneAndThree'
		),
		rhythm(
			'diddles-and-rolls/paradiddle-diddle',
			'Single paradiddle-diddle',
			'Two singles and two doubles. The same hand leads every time.',
			72,
			'paradiddleDiddle',
			'oneAndThree'
		)
	]
});

export const flamsAndDrags: Concept = written({
	id: 'flams-and-drags',
	title: 'Flams and drags',
	summary: 'Grace notes: one before the stroke, or two.',
	tags: ['technique', 'rhythm'],
	buildsOn: ['single-strokes-doubles-and-paradiddles'],
	pad: [
		{
			blocks: [
				{
					text: 'A flam is a quiet stroke from one hand landing just before a full stroke from the other, close enough to sound like one thick note. A drag is the same with two quiet strokes in front. Flams and drags are two of the four rudiment families.',
					cites: [1]
				},
				{
					text: 'On the grid the small letters before a stroke are the grace notes. They do not have a step of their own: they belong to the stroke they lead into, and they are played low.'
				}
			]
		},
		{
			heading: 'Playing along',
			blocks: [
				{
					text: 'Grace notes are too close to the main stroke to tap on a screen, so these are best played on a real pad along with the click. If you tap them here, tap only the main strokes.'
				}
			]
		}
	],
	sources: [SOURCES.rudiments],
	drills: [
		rhythm(
			'flams-and-drags/flam',
			'Flam',
			'One per beat, alternating. The low hand goes first, by a hair.',
			72,
			'flam'
		),
		rhythm('flams-and-drags/flam-tap', 'Flam tap', 'A flam, then a tap on the same hand.', 66, 'flamTap'),
		rhythm(
			'flams-and-drags/flam-accent',
			'Flam accent',
			'A flam and two singles, in threes.',
			72,
			'flamAccent',
			'oneAndThree'
		),
		rhythm('flams-and-drags/drag', 'Drag', 'Two quiet strokes into each beat.', 66, 'drag'),
		rhythm(
			'flams-and-drags/single-drag-tap',
			'Single drag tap',
			'A drag, then an accented tap from the other hand.',
			66,
			'singleDragTap'
		)
	]
});
