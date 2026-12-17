import type { PatternName, ScaleName } from '@fc/theory';
import { SOURCES } from './sources';
import { written } from './compose';
import type { Lesson, LessonDrill } from './content';
import type { Concept } from './types';

const C = 0;
const D = 2;
const E = 4;
const F = 5;
const G = 7;
const A = 9;
const B = 11;

const scale = (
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

export const majorScale: Lesson = {
	id: 'major-scale',
	title: 'The major scale',
	summary: 'One pattern of whole and half steps, played four ways.',
	sections: [
		{
			blocks: [
				{
					text: 'A major scale is seven notes a fixed distance apart: whole, whole, half, whole, whole, whole, half. Start that pattern on any note and you get the major scale of that note. On C it is all white keys, which is why C major comes first.',
					cites: [1]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 62, name: 'D' },
						{ midi: 64, name: 'E' },
						{ midi: 65, name: 'F' },
						{ midi: 67, name: 'G' },
						{ midi: 69, name: 'A' },
						{ midi: 71, name: 'B' },
						{ midi: 72, name: 'C', root: true }
					],
					caption: 'C major: whole, whole, half, whole, whole, whole, half. The squares are the root.',
					description: 'One octave of keys from middle C, with the seven white keys of C major marked'
				},
				{
					kind: 'example',
					title: 'C major',
					detail: 'Up one octave from middle C and back down',
					steps: [60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62]
						.map((midi) => ({ beats: 1, notes: [midi] }))
						.concat({ beats: 2, notes: [60] })
				},
				{
					text: 'Each note has a number, its scale degree, counted up from the first. The drills print the degree under every note, because the numbers stay the same in every key while the note names change.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Why patterns',
			blocks: [
				{
					text: 'Running a scale straight up and down teaches your hand the notes in one order only. Playing it in thirds, where every note is followed by the one two steps above, breaks that order. It is the quickest test of whether you know the scale or only its shape.'
				}
			]
		}
	],
	sources: [SOURCES.majorScales],
	drills: [
		scale(
			'major-scale/c-one-octave',
			'C major, one octave',
			'Even notes, one per beat. Say the degree numbers as you go.',
			72,
			C,
			'major',
			'upDown1'
		),
		scale(
			'major-scale/c-two-octaves',
			'C major, two octaves',
			'Keep the tempo through the turn at the top.',
			80,
			C,
			'major',
			'upDown2'
		),
		scale(
			'major-scale/c-thirds',
			'C major in thirds',
			'Up a third, back a step, all the way up and down.',
			66,
			C,
			'major',
			'thirds'
		),
		scale(
			'major-scale/g-one-octave',
			'G major, one octave',
			'The same pattern from G. It needs one black key, F sharp, to keep the last half step.',
			72,
			G,
			'major',
			'upDown1'
		)
	]
};

export const minorScales: Lesson = {
	id: 'minor-scales',
	title: 'Minor, three ways',
	summary: 'Natural, harmonic and melodic minor, all from A.',
	sections: [
		{
			blocks: [
				{
					text: 'What makes a scale minor is its third note, which sits a half step lower than in the major scale of the same name. Past that there are three versions, and they differ only in the sixth and seventh notes.',
					cites: [1]
				}
			]
		},
		{
			heading: 'The three versions',
			blocks: [
				{
					text: 'Natural minor is the plain one, and it is what a key signature means when a piece is "in A minor". Harmonic minor raises the seventh, which leaves a wide gap of three half steps just before it. Melodic minor raises the sixth as well, to smooth that gap over.',
					cites: [1]
				},
				{
					text: 'Traditionally melodic minor goes up with its raised notes and comes down as natural minor. The drill here keeps the raised notes in both directions, so you practice the one fingering.',
					cites: [1]
				}
			]
		}
	],
	sources: [SOURCES.minorScales],
	drills: [
		scale(
			'minor-scales/natural',
			'A natural minor',
			'All white keys from A. Listen for the lowered third.',
			72,
			A,
			'minor',
			'upDown1'
		),
		scale(
			'minor-scales/harmonic',
			'A harmonic minor',
			'G becomes G sharp. Feel the stretch from F up to it.',
			66,
			A,
			'harmonicMinor',
			'upDown1'
		),
		scale(
			'minor-scales/melodic',
			'A melodic minor',
			'F sharp and G sharp, both ways.',
			66,
			A,
			'melodicMinor',
			'upDown1'
		),
		scale(
			'minor-scales/natural-thirds',
			'A natural minor in thirds',
			'The same test as in major: thirds show what you really know.',
			60,
			A,
			'minor',
			'thirds'
		)
	]
};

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
		}
	],
	sources: [SOURCES.modes, SOURCES.diatonicModes],
	drills: [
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
		)
	]
});

export const pentatonicAndBlues: Lesson = {
	id: 'pentatonic-blues',
	title: 'Five notes and the blues',
	summary: 'Major and minor pentatonic, then the blues scale.',
	sections: [
		{
			blocks: [
				{
					text: 'The pentatonic scale has five notes where a major scale has seven. It leaves out the two notes that make half steps, so no two of its notes sit right next to each other. That is why almost anything you play in it sounds fine.',
					cites: [1, 2]
				},
				{
					text: 'The same five notes give a major pentatonic or a minor one, depending on which you treat as home. C major pentatonic and A minor pentatonic are the same keys.'
				}
			]
		},
		{
			heading: 'The blue note',
			blocks: [
				{
					text: 'The blues scale is the minor pentatonic with one note added, between its fourth and fifth. The pentatonic sits inside the blues scale as well as inside the major scale.',
					cites: [1]
				}
			]
		}
	],
	sources: [SOURCES.pentatonic, SOURCES.modes],
	drills: [
		scale(
			'pentatonic-blues/c-major-pentatonic',
			'C major pentatonic',
			'C major without F or B. Notice the two bigger gaps.',
			76,
			C,
			'majorPentatonic',
			'upDown1'
		),
		scale(
			'pentatonic-blues/a-minor-pentatonic',
			'A minor pentatonic, two octaves',
			'The same five keys, with A as home.',
			76,
			A,
			'minorPentatonic',
			'upDown2'
		),
		scale(
			'pentatonic-blues/a-minor-pentatonic-skips',
			'A minor pentatonic in skips',
			'Every note is followed by the one two places above it.',
			66,
			A,
			'minorPentatonic',
			'thirds'
		),
		scale(
			'pentatonic-blues/a-blues',
			'A blues',
			'Minor pentatonic plus the black key between D and E. Lean on it, then move off.',
			72,
			A,
			'blues',
			'upDown1'
		)
	]
};
