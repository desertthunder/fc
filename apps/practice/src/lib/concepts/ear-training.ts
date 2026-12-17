import type { ExampleStep } from './content';
import { SOURCES } from './sources';
import type { Concept } from './types';
import { textCard, written } from './written';

/** C up to G, then both together. */
export const FIFTH_UP_THEN_TOGETHER: readonly ExampleStep[] = [
	{ beats: 1, notes: [60] },
	{ beats: 1, notes: [67] },
	{ beats: 2, notes: [60, 67] }
];

/** I, IV, V, I in C to set the key, then E alone: the third degree. */
export const KEY_THEN_THIRD: readonly ExampleStep[] = [
	{ beats: 1, notes: [48, 60, 64, 67] },
	{ beats: 1, notes: [53, 60, 65, 69] },
	{ beats: 1, notes: [55, 59, 62, 67] },
	{ beats: 2, notes: [48, 60, 64, 67] },
	{ beats: 2, notes: [64] }
];

export const trainingYourEar: Concept = written({
	id: 'training-your-ear',
	title: 'Training your ear',
	aka: ['Ear training', 'Relative pitch'],
	summary: 'Name what you hear by comparing it with what you heard before.',
	tags: ['melody', 'notes'],
	buildsOn: [],
	sections: [
		{
			blocks: [
				{
					text: 'Ear training teaches you to name what you hear: an interval, a chord, a scale, a note’s place in a key. It is how you work out a melody or a chord by listening instead of reading.',
					cites: [1]
				},
				{
					text: 'The ear drills here train relative pitch: hearing a note against another one. Naming a note with nothing to compare it to, called perfect or absolute pitch, is rare, and it is not what these drills train. Relative pitch is common among musicians, and it gets better with practice.',
					cites: [1, 2]
				},
				{
					kind: 'example',
					title: 'C up to G, then together',
					detail: 'A perfect fifth, one note after the other, then both at once',
					steps: FIFTH_UP_THEN_TOGETHER,
					bpm: 72
				}
			]
		},
		{
			heading: 'Sing it back',
			blocks: [
				{
					text: 'Sing or hum each sound before you answer. Sing the two notes of an interval, or the single note a degree question plays, then walk your voice up or down to the home note and count the steps. Singing ties the sound to something you can feel, and you can do it anywhere.',
					cites: [2]
				},
				{
					text: 'Some musicians tie each interval to the first two notes of a song they know well. Pick your own songs: a tune you can hear in your head is worth more than one on a list.',
					cites: [1, 2]
				}
			]
		},
		{
			heading: 'Using the ear drills',
			blocks: [
				{
					text: 'Each ear drill plays a sound, asks what it was and gives you two to seven answers, ten questions in a row. Start with the drills that have the fewest answers, and move on once you get nine of ten right. After a wrong answer, play the sound again now that you know what it was.'
				},
				{
					text: 'Scale degrees, chords in a key and cadences first play chords to set the key, so you hear each sound by its job in the key rather than on its own.',
					cites: [1]
				},
				{
					kind: 'example',
					title: 'I, IV, V, I in C, then E',
					detail: 'The key is set, then one note: the third degree',
					steps: KEY_THEN_THIRD,
					bpm: 80
				},
				{
					text: 'The drills sit under By ear on [[intervals]], [[triads]], [[seventh-chords]], [[natural-minor]], [[modes]], [[scale-degrees]], [[chords-in-a-key]] and [[cadences]].'
				}
			]
		}
	],
	cards: [
		textCard(
			'relative-pitch',
			'What kind of pitch do the ear drills train?',
			'Relative pitch: hearing a note against another one. It is common, and it gets better with practice.'
		),
		textCard(
			'perfect-pitch',
			'What is perfect pitch?',
			'Naming a note with nothing to compare it to. It is rare. It is also called absolute pitch.'
		),
		textCard(
			'sing',
			'What do you do before you answer an ear question?',
			'Sing or hum the sound. Then walk your voice to the home note and count the steps.'
		),
		textCard(
			'move-on',
			'When do you move on from an ear drill?',
			'Once you get nine of ten right. Start with the drills that have the fewest answers.'
		)
	],
	sources: [SOURCES.earTraining, SOURCES.relativePitch],
	drills: []
});
