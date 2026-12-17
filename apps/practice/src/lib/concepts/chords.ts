import { CHORD_IN_KEY_EAR_DRILLS, SEVENTH_CHORD_EAR_DRILLS } from './ear-drills';
import type { ChordOrderName, ProgressionName, ScaleName, VoicingMode } from '@fc/theory';
import { SOURCES } from './sources';
import { bothHands, handsFigure } from './two-hands';
import { textCard, written } from './written';
import { KEY_CHORDS_UP_THE_NECK, OPEN_KEY_CHORDS, SEVENTH_CHORD_SHAPES } from './guitar-concepts';
import type { LessonDrill } from './content';
import type { Concept } from './types';

const C = 0;
const F = 5;
const G = 7;
const A = 9;

const chords = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	key: number,
	scale: ScaleName,
	order: ChordOrderName,
	voicing: VoicingMode,
	sevenths = false
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm,
	settings: { type: 'chords', key, scale, order, voicing, sevenths }
});

const progression = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	key: number,
	scale: ScaleName,
	name: ProgressionName,
	voicing: VoicingMode,
	sevenths = false
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm,
	settings: { type: 'progression', key, scale, progression: name, voicing, sevenths }
});

export const chordsInAKey: Concept = written({
	id: 'chords-in-a-key',
	title: 'Chords in a key',
	aka: ['Diatonic chords'],
	summary: 'The seven triads of a key and their roman numerals, at the keyboard and up the neck.',
	tags: ['harmony', 'chords'],
	buildsOn: ['major-scale', 'triads', 'strumming', 'barre-chords'],
	sections: [
		{
			blocks: [
				{
					text: 'Stack every other note of a scale, three high, and you get a chord on each of its seven notes. In a major key three of them come out major, three minor and one diminished, and it is the same in every major key.'
				},
				{
					text: 'Roman numerals name a chord by the scale degree of its root, so the same numeral means the same job in any key. Capitals are chords with a major third above the root and lower case are chords with a minor third. In C major, C is I, D minor is ii and G is V.',
					cites: [1]
				},
				{
					text: 'In every major key, I, IV and V are major, ii, iii and vi are minor, and vii° is diminished.',
					cites: [4, 5]
				}
			]
		},
		{
			heading: 'Two orders',
			blocks: [
				{
					text: 'Up the scale is the order to learn the shapes in. Around the circle, each root is a fourth above the last, a move you will hear constantly in real music. That order is worth more once the shapes are there.'
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'In the last drill the left hand plays the root of each chord an octave below it, while the right hand plays the chord. The root is the note the numeral names, so the left hand walks up the scale: C, D, E, F, G, A, B.'
				},
				handsFigure(
					36,
					60,
					[
						[36, 'C', 'L'],
						[48, 'C', 'R'],
						[52, 'E', 'R'],
						[55, 'G', 'R']
					],
					'I in C over its root: C alone in the left hand, C, E and G in the right.',
					'Two octaves of keys from the C two octaves below middle C. The left hand has the low C, and the right hand C, E and G an octave above'
				)
			]
		}
	],
	guitar: [...OPEN_KEY_CHORDS.sections, ...KEY_CHORDS_UP_THE_NECK.sections],
	cards: [
		textCard(
			'stacked',
			'How do you build the chord on each note of a scale?',
			'Stack every other note of the scale, three high. On C in C major that is C, E and G.'
		),
		textCard(
			'same-pattern',
			'Why do the chords of every major key have the same qualities in the same order?',
			'Every major scale has the same steps, so stacking its notes gives the same chords: I, IV and V major, ii, iii and vi minor, and vii° diminished.'
		),
		textCard(
			'circle-order',
			'In the circle order, how far is each chord root from the last?',
			'A fourth above it, a move you hear constantly in real music.'
		)
	],
	sources: [
		SOURCES.romanNumerals,
		SOURCES.fourChordSchemas,
		SOURCES.fChord,
		SOURCES.romanNumeralAnalysis,
		SOURCES.majorScaleChords,
		SOURCES.fretboardProgressions,
		SOURCES.barChord
	],
	drills: [
		...CHORD_IN_KEY_EAR_DRILLS,
		chords(
			'chords-in-a-key/c-up',
			'C major triads, up the scale',
			'Root position, one chord per bar. Say each numeral as you land.',
			60,
			C,
			'major',
			'up',
			'root'
		),
		chords(
			'chords-in-a-key/c-circle',
			'C major triads, around the circle',
			'Each chord takes the closest shape to the last one.',
			60,
			C,
			'major',
			'circle',
			'led'
		),
		chords(
			'chords-in-a-key/a-minor-up',
			'A minor triads, up the scale',
			'The same seven chords as C major, with A minor as home.',
			60,
			A,
			'minor',
			'up',
			'root'
		),
		chords(
			'chords-in-a-key/g-circle',
			'G major triads, around the circle',
			'A new key, the same numerals.',
			60,
			G,
			'major',
			'circle',
			'led'
		),
		bothHands(chords('', '', '', 60, C, 'major', 'up', 'root'), {
			id: 'chords-in-a-key/c-up-over-roots',
			title: 'C major triads, up the scale, over roots',
			note: 'The left hand plays each root an octave below the chord. Say the numeral as both hands land.',
			left: 'roots'
		}),
		...OPEN_KEY_CHORDS.drills,
		...KEY_CHORDS_UP_THE_NECK.drills
	]
});

export const seventhChords: Concept = written({
	id: 'seventh-chords',
	title: 'Seventh chords',
	summary: 'Add one more third to every chord in the key.',
	tags: ['chords', 'harmony'],
	buildsOn: ['triads', 'barre-chords'],
	sections: [
		{
			blocks: [
				{
					text: 'A seventh chord is a triad with one more note stacked on top, a seventh above the root. The quality depends on both parts: a major triad with a major seventh is a major seventh chord, a major triad with a minor seventh is a dominant seventh, and a minor triad with a minor seventh is a minor seventh.',
					cites: [1]
				},
				{
					text: 'See and hear each one on the Chords page: [[chords?root=C&type=maj7]], [[chords?root=C&type=7]] and [[chords?root=C&type=m7]].'
				},
				{
					text: 'As with triads, each degree of a key always gets the same kind. In a major key I and IV are major sevenths, ii, iii and vi are minor sevenths, and V is the one dominant seventh. In roman numerals a small 7 is added to the numeral.',
					cites: [1, 2]
				}
			]
		},
		{
			heading: 'Two, five, one',
			blocks: [
				{
					text: 'Three of those chords in a row, ii, V and I, make a very common way of arriving home, in jazz above all. Each root is a fourth above the last, the same move as the circle order.'
				}
			]
		}
	],
	guitar: SEVENTH_CHORD_SHAPES.sections,
	cards: [
		textCard(
			'quality',
			'What decides the quality of a seventh chord?',
			'Both its triad and its seventh. A major triad with a major seventh is a major seventh chord, with a minor seventh a dominant seventh. A minor triad with a minor seventh is a minor seventh chord.'
		),
		textCard(
			'one-dominant',
			'Which seventh chord in a major key is the dominant seventh?',
			'Only V7. I and IV are major sevenths, and ii, iii and vi are minor sevenths.'
		)
	],
	sources: [
		SOURCES.seventhChords,
		SOURCES.romanNumerals,
		SOURCES.guitarChord,
		SOURCES.seventhChordShapes,
		SOURCES.eShapeDominantSeventh
	],
	drills: [
		...SEVENTH_CHORD_EAR_DRILLS,
		chords(
			'seventh-chords/c-up',
			'C major sevenths, up the scale',
			'Four notes each, root position. Name the quality before you play it.',
			54,
			C,
			'major',
			'up',
			'root',
			true
		),
		chords(
			'seventh-chords/c-circle',
			'C major sevenths, around the circle',
			'Closest shapes. Two notes usually stay where they are.',
			54,
			C,
			'major',
			'circle',
			'led',
			true
		),
		progression(
			'seventh-chords/two-five-one',
			'Two, five, one in C',
			'Dm7, G7, Cmaj7, then a bar to rest on C.',
			60,
			C,
			'major',
			'251',
			'led',
			true
		),
		progression(
			'seventh-chords/two-five-one-f',
			'Two, five, one in F',
			'The same three chords a fourth higher.',
			60,
			F,
			'major',
			'251',
			'led',
			true
		),
		...SEVENTH_CHORD_SHAPES.drills
	]
});

export const fourChordProgressions: Concept = written({
	id: 'four-chord-progressions',
	title: 'Four-chord progressions',
	summary: 'The loops built from I, IV, V and vi.',
	tags: ['harmony', 'form'],
	buildsOn: ['chords-in-a-key'],
	sections: [
		{
			blocks: [
				{
					text: 'Four chords, I, IV, V and vi, are probably the most common chords in pop music. Loops made from them sound alike because the chords are the same. What changes is the order.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Two famous orders',
			blocks: [
				{
					text: 'I, vi, IV, V is known as the doo-wop progression and was common in 1960s pop. I, V, vi, IV, or the same loop started on vi, is the one associated with 1990s singer-songwriters.',
					cites: [1]
				},
				{
					text: 'Start that second loop on vi and hear vi as home, and it becomes a minor-key loop: i, VI, III, VII. It is the chord loop from [[steps-skips-and-leaps]].',
					cites: [1]
				}
			]
		}
	],
	cards: [
		textCard(
			'four-chords',
			'Which four chords make most pop loops?',
			'I, IV, V and vi. The loops sound alike because the chords are the same. Only the order changes.'
		),
		textCard('doo-wop', 'What is the doo-wop progression?', 'I, vi, IV, V, common in 1960s pop.'),
		textCard(
			'minor-loop',
			'Start I, V, vi, IV on vi and hear vi as home. What does it become?',
			'A minor-key loop: i, VI, III, VII.'
		)
	],
	sources: [SOURCES.fourChordSchemas],
	drills: [
		progression(
			'four-chords/doo-wop',
			'I, vi, IV, V in G',
			'The doo-wop order. Twice through.',
			72,
			G,
			'major',
			'1645',
			'led'
		),
		progression(
			'four-chords/one-five-six-four',
			'I, V, vi, IV in C',
			'Listen for the lift into vi.',
			72,
			C,
			'major',
			'1564',
			'led'
		),
		progression(
			'four-chords/six-four-one-five',
			'vi, IV, I, V in C',
			'The same loop started two chords later. Does home move?',
			72,
			C,
			'major',
			'6415',
			'led'
		),
		progression(
			'four-chords/minor-loop',
			'i, VI, III, VII in A minor',
			'The same four chords again, heard from A minor.',
			72,
			A,
			'minor',
			'1637',
			'led'
		)
	]
});

export const voiceLeading: Concept = written({
	id: 'voice-leading',
	title: 'Voice leading',
	summary: 'Move each note as little as possible from one chord to the next.',
	tags: ['harmony'],
	buildsOn: ['chords-in-a-key'],
	sections: [
		{
			blocks: [
				{
					text: 'Played in root position, every chord change is a jump of the whole hand. It sounds blocky and it is slow. A note that two chords share is called a common tone. Many pairs of chords have one, and their other notes are often only a step apart.',
					cites: [1]
				},
				{
					text: 'So keep the common tone where it is and move the rest by the smallest step you can find. The chord ends up upside down or inside out, which does not matter. It is still the same chord.'
				}
			]
		},
		{
			heading: 'Hear the difference',
			blocks: [
				{
					text: 'The first two drills are the same four chords. One jumps and one glides. Play them back to back, then let the app pick the closest shapes for you in the third.'
				}
			]
		}
	],
	cards: [
		textCard(
			'common-tone',
			'What is a common tone?',
			'A note two chords share. Keep it where it is when the chord changes.'
		),
		textCard(
			'smallest-step',
			'Once the common tone stays put, how do the other notes move?',
			'By the smallest step you can find to a note of the next chord.'
		),
		textCard(
			'upside-down',
			'Voice leading leaves a chord upside down or inside out. Is it still the same chord?',
			'Yes. The order of its notes does not change its name.'
		)
	],
	sources: [SOURCES.glossary],
	drills: [
		progression(
			'smooth-changes/jumping',
			'I, IV, V, I in C, jumping',
			'Root position every time. Notice how far the hand travels.',
			66,
			C,
			'major',
			'1451',
			'root'
		),
		progression(
			'smooth-changes/gliding',
			'I, IV, V, I in C, gliding',
			'Closest shapes. C stays put from I to IV.',
			66,
			C,
			'major',
			'1451',
			'led'
		),
		chords(
			'smooth-changes/circle',
			'Around the circle in F, gliding',
			'Seven changes, each as small as it can be.',
			60,
			F,
			'major',
			'circle',
			'led'
		),
		progression(
			'smooth-changes/sevenths',
			'I, V, vi, IV in G with sevenths',
			'Four-note chords have even more notes in common.',
			66,
			G,
			'major',
			'1564',
			'led',
			true
		)
	]
});
