import { MODE_EAR_DRILLS } from './ear-drills';
import type { PatternName, ScaleName } from '@fc/theory';
import { MODES_ON_GUITAR } from './guitar-concepts';
import { SOURCES } from './sources';
import { textCard, written } from './written';
import type { LessonDrill } from './content';
import type { Concept } from './types';

const D = 2;
const E = 4;
const F = 5;
const G = 7;
const A = 9;
const B = 11;

export const scale = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	key: number,
	name: ScaleName,
	pattern: PatternName,
	noteLength: 1 | 0.5 = 1
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm,
	settings: { type: 'scale', key, scale: name, pattern, noteLength }
});

export const stepsSkipsAndLeaps: Concept = written({
	id: 'steps-skips-and-leaps',
	title: 'Steps, skips and leaps',
	summary: 'Sequences and chord tones in A minor.',
	tags: ['melody'],
	buildsOn: ['natural-minor'],
	sections: [
		{
			blocks: [
				{
					text: 'A melody that repeats its own shape is easier to follow than one that keeps inventing. Take a short phrase and play it again starting on a different note of the scale. A pattern repeated at a new pitch like this is called a sequence, and it can climb or fall.',
					cites: [1]
				}
			]
		},
		{
			heading: 'One phrase, moved',
			blocks: [
				{
					text: 'The phrase here is 1-3-5-3: the first, third and fifth notes of the scale, then back to the third. Starting it one step lower each bar is the gentlest move. Starting it a third higher each bar covers more ground.'
				},
				{ text: 'By the third repeat a listener can predict the fourth. That is usually the bar to change something.' }
			]
		},
		{
			heading: 'Chord tones and the notes between',
			blocks: [
				{
					text: 'Some notes in a melody belong to the chord underneath, and others decorate them. The simplest decoration is a passing tone, which walks by step from one chord tone to the next. Put chord tones on the beat and passing tones off it, and a line has direction without clashing.',
					cites: [2]
				}
			]
		}
	],
	cards: [
		textCard(
			'sequence',
			'What is a sequence in a melody?',
			'A phrase played again starting on a different note of the scale. It can climb or fall.'
		),
		textCard(
			'gentlest',
			'Which move of a sequence is the gentlest?',
			'Starting the phrase one step lower each bar. Starting it a third higher each bar covers more ground.'
		),
		textCard(
			'third-repeat',
			'When should a sequence change?',
			'Usually by the fourth time. After three repeats a listener can predict the next one.'
		)
	],
	sources: [SOURCES.sequences, SOURCES.embellishingTones],
	drills: [
		scale(
			'melody-moves/sequence-down',
			'Sequence down by step',
			'The phrase 1-3-5-3 keeps its shape and starts one step lower every bar.',
			72,
			A,
			'minor',
			'sequenceDown'
		),
		scale(
			'melody-moves/sequence-up-thirds',
			'Sequence up by thirds',
			'Same phrase, bigger move. Listen for the bar where it starts to feel predictable.',
			72,
			A,
			'minor',
			'sequenceUpThirds'
		),
		{
			id: 'melody-moves/chord-loop',
			title: 'Chord loop for the melody',
			note: 'One chord per bar, landing on beat 1. A bass note marks each root.',
			instrument: 'keys',
			bpm: 72,
			settings: { type: 'progression', key: A, scale: 'minor', progression: '1637', voicing: 'led' }
		},
		scale(
			'melody-moves/chord-tones',
			'Chord tones on strong beats',
			'Eighth notes. 1, 3 and 5 land on the beat and the passing tones fill the offbeats.',
			66,
			A,
			'minor',
			'chordTones',
			0.5
		)
	]
});

export const modes: Concept = written({
	id: 'modes',
	title: 'Modes',
	summary: 'Five white-key modes, from brightest to darkest.',
	tags: ['scales'],
	buildsOn: ['major-scale'],
	sections: [
		{
			blocks: [
				{
					text: 'Play the white keys from C to C and you have C major. Play the same white keys from D to D and it is a different scale, D dorian, because the whole and half steps now fall in different places. Each starting note gives a mode with its own colour.',
					cites: [2]
				}
			]
		},
		{
			heading: 'Bright to dark',
			blocks: [
				{
					text: 'A useful way to hear modes is by brightness. Lydian, major and mixolydian have a major third above the home note and sound bright. Dorian is the first step toward dark, then natural minor, phrygian, and locrian darkest of all.',
					cites: [1]
				},
				{
					text: 'Each drill starts on a different white key so nothing changes under your fingers except where home is. Hold the first note a moment before you start, so your ear takes it as home.'
				}
			]
		},
		{
			heading: 'One note from a scale you know',
			blocks: [
				{
					text: 'Two modes are one note away from scales you already play. Dorian is natural minor with a raised sixth: A Dorian has F♯ where A minor has F. Mixolydian is major with a lowered seventh: G Mixolydian has F where G major has F♯.',
					cites: [3, 4]
				}
			]
		}
	],
	guitar: MODES_ON_GUITAR.sections,
	cards: [
		textCard(
			'home',
			'D Dorian uses the same white keys as C major. What makes it a different scale?',
			'Home is D, so the whole and half steps fall in different places.'
		),
		textCard(
			'bright',
			'Which modes sound bright?',
			'Lydian, major and mixolydian, which have a major third above home. Locrian is the darkest.'
		),
		textCard(
			'dorian',
			'How is Dorian one note away from natural minor?',
			'It raises the sixth. A Dorian has F♯ where A minor has F.'
		),
		textCard(
			'mixolydian',
			'How is Mixolydian one note away from major?',
			'It lowers the seventh. G Mixolydian has F where G major has F♯.'
		)
	],
	sources: [SOURCES.modes, SOURCES.diatonicModes, SOURCES.dorianMode, SOURCES.mixolydianMode],
	drills: [
		...MODE_EAR_DRILLS,
		scale(
			'modes/f-lydian',
			'F lydian',
			'The brightest. Its fourth note, B, is higher than major would have it.',
			72,
			F,
			'lydian',
			'upDown1'
		),
		scale(
			'modes/g-mixolydian',
			'G mixolydian',
			'Major with a lowered seventh: F, not F sharp.',
			72,
			G,
			'mixolydian',
			'upDown1'
		),
		scale(
			'modes/d-dorian',
			'D dorian',
			'Minor with a raised sixth. The B natural is the colour note.',
			72,
			D,
			'dorian',
			'upDown1'
		),
		scale(
			'modes/e-phrygian',
			'E phrygian',
			'Minor with a lowered second. The half step comes straight away.',
			72,
			E,
			'phrygian',
			'upDown1'
		),
		scale(
			'modes/b-locrian',
			'B locrian',
			'The darkest. Its fifth is lowered too, so it never quite settles.',
			66,
			B,
			'locrian',
			'upDown1'
		),
		...MODES_ON_GUITAR.drills
	]
});
