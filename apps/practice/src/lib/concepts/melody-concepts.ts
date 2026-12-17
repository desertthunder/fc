import type { ProgressionName, ScaleName } from '@fc/theory';
import type { ExampleStep, LessonDrill } from './content';
import { scale } from './melody-and-scales';
import { SOURCES } from './sources';
import type { Concept } from './types';
import { textCard, written } from './written';

const C = 0;
const G = 7;
const F = 5;

/** One step a note, each `beats` long, the last held for `last` beats. */
const line = (notes: readonly number[], beats = 0.5, last = 1): ExampleStep[] =>
	notes.map((note, i) => ({ beats: i === notes.length - 1 ? last : beats, notes: [note] }));

const progression = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	key: number,
	name: ScaleName,
	progressionName: ProgressionName
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm,
	settings: { type: 'progression', key, scale: name, progression: progressionName, voicing: 'led' }
});

/** The motif C, E, G, E, then the same shape started on D, E and F, ending on G. */
export const MOTIF_IN_SEQUENCE = [60, 64, 67, 64, 62, 65, 69, 65, 64, 67, 71, 67, 65, 69, 72, 69, 67];

export const motifsAndPhrases: Concept = written({
	id: 'motifs-and-phrases',
	title: 'Motifs and phrases',
	aka: ['Motive', 'Sequence'],
	summary: 'A short idea, repeated, moved and changed, and the longer thought it builds.',
	tags: ['melody', 'form'],
	buildsOn: ['steps-skips-and-leaps'],
	sections: [
		{
			blocks: [
				{
					text: 'A motif is the smallest idea a piece is known by: a few notes with a shape and a rhythm of their own. A melody is built by playing it again, changing it and moving it, which also makes the piece hold together.',
					cites: [1]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 64, name: 'E' },
						{ midi: 67, name: 'G' }
					],
					caption: 'The motif C, E, G and back to E: up a third, up a third, down a third.',
					description: 'An octave of keys from middle C, with the three notes of the motif'
				},
				{
					text: 'The commonest change is a sequence: the same motif started on another note of the scale. C, E, G, E started on D becomes D, F, A, F, and started on E it becomes E, G, B, G. The notes change and the shape stays, so the ear follows it.'
				},
				{
					kind: 'example',
					title: 'A motif in sequence',
					detail: 'C, E, G, E, then the same shape from D, E and F',
					steps: line(MOTIF_IN_SEQUENCE)
				},
				{
					text: 'Other changes keep the rhythm and change the notes, or keep the notes and stretch or cut the rhythm. Beethoven’s Fifth Symphony opens on four notes, three short and one long, and keeps coming back to them in new forms.',
					cites: [1]
				}
			]
		},
		{
			heading: 'Phrases',
			blocks: [
				{
					text: 'A phrase is a longer thought that ends on a point of rest, called a cadence, the way a sentence ends with a full stop. Phrases are often four bars long, so two to four statements of a motif fill one.',
					cites: [2]
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'The drills move the 1-3-5-3 motif through a scale: down by step, up by thirds, then down by step in eighth notes. Keep the shape even each time it starts again.'
				}
			]
		}
	],
	cards: [
		textCard(
			'motif',
			'What is a motif?',
			'The smallest idea a piece is known by: a few notes with a shape and a rhythm of their own.'
		),
		textCard(
			'sequence',
			'The motif C, E, G, E is moved to start on D. What are its notes?',
			'D, F, A and F. The notes change and the shape stays.'
		),
		textCard(
			'phrase-end',
			'What ends a phrase?',
			'A cadence: a point of rest, like the full stop at the end of a sentence.'
		),
		textCard(
			'phrase-length',
			'How long is a phrase most often?',
			'Four bars. Two to four statements of a motif fill one.'
		)
	],
	sources: [SOURCES.motif, SOURCES.phrase],
	drills: [
		scale(
			'motifs-and-phrases/down-by-step',
			'Motif down by step in C',
			'1-3-5-3, then the same shape one step lower, four times.',
			72,
			C,
			'major',
			'sequenceDown'
		),
		scale(
			'motifs-and-phrases/up-by-thirds',
			'Motif up by thirds in C',
			'1-3-5-3, then the same shape a third higher, four times.',
			72,
			C,
			'major',
			'sequenceUpThirds'
		),
		scale(
			'motifs-and-phrases/down-by-step-g',
			'Motif down by step in G, eighth notes',
			'The first drill in G, two notes to a beat.',
			66,
			G,
			'major',
			'sequenceDown',
			0.5
		)
	]
});

/** C up to G and back over a C chord: chord tones on the beats, passing tones between. */
export const PASSING_LINE = [60, 62, 64, 65, 67, 65, 64, 62, 60];

export const chordTonesAndPassingTones: Concept = written({
	id: 'chord-tones-and-passing-tones',
	title: 'Chord tones and passing tones',
	aka: ['Nonchord tones', 'Non-harmonic tones'],
	summary: 'The notes that belong to the chord, and the notes that walk between them.',
	tags: ['melody', 'harmony'],
	buildsOn: ['triads', 'steps-skips-and-leaps'],
	sections: [
		{
			blocks: [
				{
					text: 'The notes of the chord under a melody are its chord tones. Any other note is a nonchord tone. Over a C major chord, C, E and G are chord tones, and D, F, A and B are not.',
					cites: [1]
				},
				{
					text: 'A passing tone is the plainest nonchord tone. It leaves a chord tone by step and carries on in the same direction to the next one. D passes from C to E, and F passes from E to G.',
					cites: [1]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 67,
					notes: [
						{ midi: 60, name: 'C', root: true, says: 'a chord tone' },
						{ midi: 62, name: 'D', says: 'a passing tone' },
						{ midi: 64, name: 'E', root: true, says: 'a chord tone' },
						{ midi: 65, name: 'F', says: 'a passing tone' },
						{ midi: 67, name: 'G', root: true, says: 'a chord tone' }
					],
					caption: 'Over a C chord: the squares are chord tones, the circles are passing tones.',
					description: 'C up to G over a C major chord'
				},
				{
					text: 'Put chord tones on the beats and passing tones between them, and a line fits its chord without clashing and still moves. The example walks C, D, E, F, G and back in eighth notes: C, E and G land on the beats.'
				},
				{
					kind: 'example',
					title: 'Chord tones on the beat',
					detail: 'C to G and back, passing tones off the beat',
					steps: line(PASSING_LINE)
				},
				{
					text: 'When the chord changes, so do the chord tones. A line over a chord loop aims for the new chord’s notes on each beat 1. [[arpeggios]] practices exactly that.'
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'The drills play 1 up to 5 and back twice. Count the beats aloud: on each count you should be on 1, 3 or 5 of the scale.'
				}
			]
		}
	],
	cards: [
		textCard(
			'passing-tone',
			'What is a passing tone?',
			'A nonchord tone that leaves a chord tone by step and carries on in the same direction to the next one.'
		),
		textCard('e-to-g', 'Over a C chord, which note passes from E to G?', 'F, a step above E and a step below G.'),
		textCard(
			'on-the-beat',
			'Where do chord tones and passing tones go in a line?',
			'Chord tones on the beats and passing tones between them. The line fits its chord and still moves.'
		),
		textCard('chord-change', 'When the chord changes, what does a line aim for?', 'A note of the new chord on beat 1.')
	],
	sources: [SOURCES.nonchordTone],
	drills: [
		scale(
			'chord-tones-and-passing-tones/c',
			'Chord tones on the beat in C',
			'One note a beat, 1 to 5 and back twice.',
			72,
			C,
			'major',
			'chordTones'
		),
		scale(
			'chord-tones-and-passing-tones/c-eighths',
			'Chord tones on the beat in C, eighth notes',
			'Two notes a beat. C, E and G fall on the beat, D and F between.',
			66,
			C,
			'major',
			'chordTones',
			0.5
		),
		scale(
			'chord-tones-and-passing-tones/g-eighths',
			'Chord tones on the beat in G, eighth notes',
			'The same in G: G, B and D on the beat, A and C between.',
			66,
			G,
			'major',
			'chordTones',
			0.5
		)
	]
});

/** Two bars that stop on D, then two that start the same way and land on C. */
export const CALL = [60, 64, 67, 69, 67, 64, 62];
export const RESPONSE = [60, 64, 67, 69, 67, 62, 60];

export const callAndResponse: Concept = written({
	id: 'call-and-response',
	title: 'Call and response',
	aka: ['Question and answer', 'Antecedent and consequent'],
	summary: 'Two phrases that work like a conversation: one asks, the other answers.',
	tags: ['melody', 'form'],
	buildsOn: ['motifs-and-phrases'],
	sections: [
		{
			blocks: [
				{
					text: 'Call and response is two phrases that work like a conversation. One musician offers a phrase and another answers, or a leader sings and a group replies. It comes from many African musical traditions and runs through the blues, gospel, jazz and rock.',
					cites: [1]
				},
				{
					text: 'One player can do both. The call is often two bars that stop away from home, on a note that leaves the ear waiting. The response is two bars that start the same way and land on the home note. Together they make a four-bar phrase.',
					cites: [2]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true, says: 'where the response lands' },
						{ midi: 62, name: 'D', says: 'where the call stops' }
					],
					caption: 'In C, the call stops on D and the response lands on C.',
					description: 'An octave of keys from middle C'
				},
				{
					kind: 'example',
					title: 'A call and its response',
					detail: 'Four bars in C: the call stops on D, the response lands on C',
					steps: [...line(CALL, 1, 2), ...line(RESPONSE, 1, 2)]
				},
				{
					text: 'Because the response repeats the start of the call, the ear hears them as a pair. Only the ending changes, and that change does the answering. Try writing your own: keep a call’s first bar, and change where its second bar ends.'
				}
			]
		}
	],
	cards: [
		textCard(
			'what',
			'What is call and response?',
			'Two phrases that work like a conversation: one player offers a phrase and another answers it.'
		),
		textCard('call', 'Where does a call usually stop?', 'Away from home, on a note that leaves the ear waiting.'),
		textCard(
			'response',
			'What makes a response sound like an answer?',
			'It starts the same way as the call and lands on the home note. Only the ending changes.'
		),
		textCard(
			'roots',
			'Where does call and response come from?',
			'Many African musical traditions. It runs through the blues, gospel, jazz and rock.'
		)
	],
	sources: [SOURCES.callAndResponse, SOURCES.phrase],
	drills: []
});

/** A melody in C, one bar each over C, F, G and C: the chord sounds with the first note of its bar. */
export const HARMONIZED: readonly { chord: readonly number[]; melody: readonly number[] }[] = [
	{ chord: [48, 52, 55], melody: [64, 65, 67, 64] },
	{ chord: [53, 57, 60], melody: [69, 67, 65, 69] },
	{ chord: [55, 59, 62], melody: [67, 65, 62, 65] },
	{ chord: [48, 52, 55], melody: [64, 60] }
];

const harmonizedSteps = (): ExampleStep[] =>
	HARMONIZED.flatMap(({ chord, melody }) =>
		melody.map((note, i) => ({ beats: melody.length === 2 ? 2 : 1, notes: i === 0 ? [...chord, note] : [note] }))
	);

export const harmonizingAMelody: Concept = written({
	id: 'harmonizing-a-melody',
	title: 'Harmonizing a melody',
	aka: ['Harmonization'],
	summary: 'Choosing a chord for each melody note, starting from I, IV and V.',
	tags: ['melody', 'harmony'],
	buildsOn: ['chord-tones-and-passing-tones', 'chords-in-a-key'],
	sections: [
		{
			blocks: [
				{
					text: 'Harmonizing a melody is choosing the chords that go under it. A melody note can be harmonized more than one way: E can sit over a C chord as its third, or over an E chord as its root.',
					cites: [1]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 64, name: 'E', says: 'the melody note, the chord’s third' },
						{ midi: 67, name: 'G' }
					],
					caption: 'E harmonized by C major: E is the third of the chord.',
					description: 'An octave of keys from middle C with C major marked'
				},
				{
					text: 'The plainest way is to look at the notes on the strong beats and pick a chord of the key that holds them. In C major, I is C, E and G, IV is F, A and C, and V is G, B and D. Between them they hold every note of the scale, so those three chords can harmonize any melody in C.'
				},
				{
					text: 'Notes off the beat are mostly passing tones and need no chord of their own. Where two chords fit, choose by where the phrase is going: V near the end, and I on the last note. [[chords-in-a-key]] has the other chords to try.'
				},
				{
					kind: 'example',
					title: 'A melody over C, F, G and C',
					detail: 'Each chord holds the melody notes on beats 1 and 3 of its bar',
					steps: harmonizedSteps()
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'The drills play common progressions with the chords in the right hand. Hum or sing a note of each chord over it, then try a different note of the same chord.'
				}
			]
		}
	],
	cards: [
		textCard(
			'strong-beats',
			'Which melody notes choose the chord?',
			'The notes on the strong beats. Pick a chord of the key that holds them. Notes off the beat are mostly passing tones.'
		),
		textCard(
			'three-chords',
			'Which three chords can harmonize any melody in a major key?',
			'I, IV and V. Between them they hold every note of the scale.'
		),
		textCard('two-ways', 'Name two chords that can harmonize E.', 'C, with E as its third, and E, with E as its root.'),
		textCard(
			'phrase-end',
			'Two chords fit. How do you choose near the end of a phrase?',
			'V near the end, and I on the last note.'
		)
	],
	sources: [SOURCES.harmonization],
	drills: [
		progression(
			'harmonizing-a-melody/i-iv-v-i',
			'I, IV, V, I in C',
			'C, F, G and back to C, one chord a bar.',
			72,
			C,
			'major',
			'1451'
		),
		progression(
			'harmonizing-a-melody/i-v-vi-iv',
			'I, V, vi, IV in C',
			'C, G, Am and F, one chord a bar.',
			72,
			C,
			'major',
			'1564'
		),
		progression(
			'harmonizing-a-melody/i-iv-v-i-f',
			'I, IV, V, I in F',
			'F, B♭, C and back to F.',
			72,
			F,
			'major',
			'1451'
		)
	]
});
