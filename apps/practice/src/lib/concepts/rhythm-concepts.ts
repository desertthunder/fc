import type { ChordChange, FootName, StrumPatternName } from '@fc/drills';
import type { RhythmName } from '@fc/theory';
import { SOURCES } from './sources';
import type { LessonDrill } from './content';
import type { Concept } from './types';
import { textCard, written } from './written';

const pad = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	rhythm: RhythmName,
	foot?: FootName
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'pad',
	bpm,
	settings: { type: 'rhythm', rhythm, ...(foot ? { foot } : {}) }
});

const strum = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	chords: readonly ChordChange[],
	pattern: StrumPatternName
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'changes', chords, strum: pattern }
});

/** A bar of hits, each lasting `beats`, or a rest where a length is negative. */
const hits = (...lengths: number[]) => lengths.map((beats) => (beats > 0 ? { beats, hit: true } : { beats: -beats }));

export const noteValuesAndRests: Concept = written({
	id: 'note-values-and-rests',
	title: 'Note values and rests',
	summary: 'Whole to sixteenth notes, the rests that match them, dots and ties, and how each is counted.',
	aka: ['Rhythmic values', 'Durations', 'Dotted notes', 'Ties'],
	tags: ['rhythm', 'reading'],
	buildsOn: [],
	sections: [
		{
			blocks: [
				{
					text: 'A note value says how long a note lasts. Each value is half the one before it: a whole note lasts as long as two half notes, four quarter notes, eight eighth notes or sixteen sixteenth notes.',
					cites: [1]
				},
				{
					text: 'In most music the quarter note gets the beat. A whole note then lasts four beats, a half note two, an eighth note half a beat and a sixteenth note a quarter of a beat.'
				},
				{
					kind: 'rhythm',
					values: [
						{ value: 'whole' },
						{ value: 'half' },
						{ value: 'quarter' },
						{ value: 'eighth' },
						{ value: 'sixteenth' }
					],
					caption: 'Each value lasts half as long as the one before it.',
					description: 'The five note values from the whole note to the sixteenth note'
				}
			]
		},
		{
			heading: 'Rests',
			blocks: [
				{
					text: 'Every note value has a rest of the same length. A rest is counted exactly like a note. It is just silent.',
					cites: [1]
				},
				{
					kind: 'rhythm',
					meter: '4/4',
					split: 2,
					bars: ['x. .. .x x.', 'x. x. .. ..'],
					values: [
						{ value: 'quarter', rest: true },
						{ value: 'eighth', rest: true },
						{ value: 'half', rest: true }
					],
					caption: 'Rests count like notes: both bars are four beats long.',
					description:
						'Bar 1: quarter, quarter rest, eighth rest and eighth, quarter. Bar 2: two quarters and a half rest'
				}
			]
		},
		{
			heading: 'Dots and ties',
			blocks: [
				{
					text: 'A dot adds half the note’s value again. A dotted half note lasts three beats, and a dotted quarter note lasts one and a half.',
					cites: [1]
				},
				{
					text: 'A tie joins two notes of the same pitch into one longer note, so the second is not played again. Ties join notes, never rests.',
					cites: [1]
				},
				{
					kind: 'rhythm',
					split: 2,
					bars: ['x..x x..x'],
					values: [
						{ value: 'half', dotted: true },
						{ value: 'quarter', dotted: true },
						{ value: 'quarter', tiedTo: { value: 'eighth' } }
					],
					caption: 'A dotted quarter and an eighth, twice. The second note falls on the "and" of 2.',
					description: 'Dotted quarter, eighth, dotted quarter, eighth'
				}
			]
		},
		{
			heading: 'Counting',
			blocks: [
				{
					text: 'Count the beats out loud, and say "and" halfway through each beat once there are eighth notes. A long note keeps sounding through every count it covers, and a rest keeps the count going with nothing played. Counting through the rests is what keeps the next note on time.'
				},
				{
					kind: 'example',
					title: 'Half, quarters, a rest and a dotted quarter',
					detail: 'Half, quarter, quarter, then quarter, rest, dotted quarter, eighth',
					bpm: 80,
					steps: hits(2, 1, 1, 1, -1, 1.5, 0.5)
				}
			]
		}
	],
	pad: [
		{
			blocks: [
				{
					text: 'Each drill keeps the foot on every beat. Play the hits with your hands and keep the foot going through the long notes and the rests.'
				}
			]
		}
	],
	cards: [
		textCard(
			'dot',
			'What does a dot after a note do?',
			'It adds half the note’s value again. A dotted half note lasts three beats, and a dotted quarter note one and a half.'
		),
		textCard(
			'tie',
			'What does a tie do?',
			'It joins two notes of the same pitch into one longer note, so the second is not played again. Ties join notes, never rests.'
		),
		textCard('rest', 'How is a rest counted?', 'Exactly like a note of the same value. It is just silent.'),
		textCard(
			'halves',
			'How many eighth notes last as long as a half note?',
			'Four. Each note value lasts half as long as the one before it.'
		)
	],
	sources: [SOURCES.notatingRhythm],
	drills: [
		pad(
			'note-values-and-rests/halves-and-quarters',
			'Half and quarter notes',
			'The half note covers beats 1 and 2. Keep counting through it.',
			72,
			'halfQuarters'
		),
		pad(
			'note-values-and-rests/quarters-eighths-rest',
			'Quarters, eighths and a rest',
			'Beat 3 is a rest. Count it out loud and come back in on 4.',
			72,
			'quarterEighths'
		),
		pad(
			'note-values-and-rests/dotted-quarter',
			'Dotted quarter and eighth',
			'The eighth lands on the and of 2, between two foot taps.',
			72,
			'dottedQuarter'
		)
	]
});

export const timeSignatures: Concept = written({
	id: 'time-signatures',
	title: 'Time signatures',
	summary: '4/4, 3/4 and 6/8, and what the two numbers of a time signature mean.',
	aka: ['Meter', 'Simple and compound meter'],
	tags: ['rhythm', 'reading'],
	buildsOn: ['note-values-and-rests'],
	sections: [
		{
			blocks: [
				{
					text: 'A time signature is the pair of numbers at the start of a piece. In 4/4 and 3/4 the top number is how many beats are in a bar, and the bottom number is the note that gets the beat: 4 for a quarter note, 2 for a half note, 8 for an eighth note.',
					cites: [1]
				},
				{
					text: '4/4 has four quarter-note beats in a bar and 3/4 has three. The first beat of each bar is the strongest, so 3/4 sounds as ONE two three, ONE two three.'
				},
				{
					kind: 'rhythm',
					meter: '3/4',
					split: 2,
					bars: ['>.x.x.', '>.x.x.'],
					caption: 'Two bars of 3/4: three beats each, with the weight on 1.',
					description: 'Two bars of quarter notes in 3/4, accent on beat 1'
				},
				{ kind: 'example', title: '3/4', detail: 'Quarter notes, two bars', bpm: 100, steps: hits(1, 1, 1, 1, 1, 1) }
			]
		},
		{
			heading: '6/8',
			blocks: [
				{
					text: 'In 6/8 the numbers mean something else. The 8 says the eighth note is what is counted, and the 6 says there are six of them in a bar. They fall into two groups of three, and each group is one beat, a dotted quarter note long.',
					cites: [2]
				},
				{
					text: 'So 6/8 is felt as two beats of three, not as six beats. Count all six eighths while learning it, but lean on 1 and 4.',
					cites: [2]
				},
				{
					kind: 'rhythm',
					meter: '6/8',
					bars: ['>..>..', 'x.xx.x'],
					caption: 'Six eighths in two groups of three, then the long-short pattern 6/8 is full of.',
					description: 'A bar of six eighth notes accented on 1 and 4, then quarter, eighth, quarter, eighth'
				},
				{
					kind: 'example',
					title: '6/8',
					detail: 'Six eighths, then long short long short',
					bpm: 180,
					steps: hits(1, 1, 1, 1, 1, 1, 2, 1, 2, 1)
				}
			]
		},
		{
			heading: '3/4 or 6/8',
			blocks: [
				{
					text: 'A bar of 3/4 and a bar of 6/8 both hold six eighth notes. 3/4 groups them in three pairs and 6/8 in two threes, which is why a waltz and a jig feel so different.'
				}
			]
		}
	],
	pad: [
		{
			blocks: [
				{
					text: 'The count-in is one bar of the drill’s meter. In 6/8 the click counts eighth notes, with the accents on 1 and 4, and the foot taps only those two.'
				}
			]
		}
	],
	cards: [
		textCard(
			'numbers',
			'In 3/4, what do the two numbers mean?',
			'There are three beats in a bar, and the quarter note gets the beat.'
		),
		textCard(
			'strong-beat',
			'Which beat of a bar is the strongest?',
			'The first. 3/4 sounds as ONE two three, ONE two three.'
		),
		textCard(
			'six-eight',
			'How is 6/8 felt?',
			'As two beats of three eighth notes each, not as six beats. Each beat is a dotted quarter note long.'
		),
		textCard(
			'three-four-or-six-eight',
			'A bar of 3/4 and a bar of 6/8 both hold six eighth notes. How do they differ?',
			'3/4 groups them in three pairs, and 6/8 in two threes.'
		)
	],
	sources: [SOURCES.simpleMeter, SOURCES.compoundMeter],
	drills: [
		pad(
			'time-signatures/waltz',
			'Waltz, 3/4',
			'Accent beat 1 of every bar. The foot taps all three beats.',
			96,
			'waltz'
		),
		pad(
			'time-signatures/three-four-eighths',
			'Eighth notes in 3/4',
			'Six even eighths, with the weight on 1.',
			80,
			'threeFourEighths'
		),
		pad(
			'time-signatures/six-eight',
			'Eighth notes in 6/8',
			'Lean on 1 and 4 and keep the others light.',
			150,
			'sixEight'
		),
		pad(
			'time-signatures/six-eight-long-short',
			'Long short in 6/8',
			'Quarter then eighth in each group: ONE two-three FOUR five-six.',
			150,
			'sixEightLongShort'
		)
	]
});

export const syncopation: Concept = written({
	id: 'syncopation',
	title: 'Syncopation',
	summary: 'Accents off the beat, notes that arrive early, and the push into a new bar.',
	aka: ['Offbeat accents', 'Anticipation', 'Push'],
	tags: ['rhythm'],
	buildsOn: ['note-values-and-rests', 'sixteenth-note-grid'],
	sections: [
		{
			blocks: [
				{
					text: 'Syncopation puts the weight off the beat. An accent between the beats does it, and so does a tie, a dot or a rest that leaves the beat itself silent.',
					cites: [1]
				},
				{
					text: 'Tap the beat while you listen. In a syncopated line, notes keep landing between your taps, and some taps have no note at all.',
					cites: [2]
				},
				{
					kind: 'rhythm',
					split: 2,
					bars: ['x>x>x>x>'],
					caption: 'Even eighths with the accent on every "and".',
					description: 'Eighth notes with the accents on the and of each beat'
				}
			]
		},
		{
			heading: 'Anticipation',
			blocks: [
				{
					text: 'An anticipation is a note that arrives half a beat early and is held through the beat it belongs to. Pop melodies and riffs do this all the time: take notes that would sit on the beats and shift some of them early by half their length.',
					cites: [2]
				},
				{
					kind: 'rhythm',
					split: 2,
					bars: ['x.x> ..x.'],
					caption: 'The note on the "and" of 2 is held through beat 3, so beat 3 has no new note.',
					description: 'Quarter, eighth, accented eighth tied over beat 3, rest, quarter on 4'
				},
				{
					kind: 'example',
					title: 'Anticipating beat 3',
					detail: '1, 2, and, hold, 4',
					bpm: 90,
					steps: hits(1, 0.5, 1.5, 1, 1, 0.5, 1.5, 1)
				}
			]
		},
		{
			heading: 'The push',
			blocks: [
				{
					text: 'A push anticipates the first beat of the next bar. The new chord or note comes on the "and" of 4 and rings over the bar line, so beat 1 arrives already sounding.'
				},
				{
					kind: 'rhythm',
					split: 2,
					bars: ['x.x.x..x', '....x...'],
					caption: 'The push: the last eighth of the first bar is held over the bar line.',
					description: 'Bar 1: 1, 2, 3, and of 4 held over. Bar 2: beat 3'
				},
				{
					kind: 'example',
					title: 'The push',
					detail: '1, 2, 3, and of 4 held into the next bar',
					bpm: 90,
					steps: hits(1, 1, 1.5, 2.5, 2)
				}
			]
		}
	],
	guitar: [
		{
			blocks: [
				{
					text: 'The strumming hand keeps moving down on every beat and up on every "and", and the pattern comes from where it touches the strings. Here it misses the downstrokes on 2 and 3, so the strums on the "and" of 2 and 3 carry the weight.'
				}
			]
		}
	],
	cards: [
		textCard(
			'off-the-beat',
			'What makes a rhythm syncopated?',
			'Weight off the beat: an accent between the beats, or a tie, dot or rest that leaves the beat itself silent.'
		),
		textCard(
			'hearing-it',
			'Tapping the beat, how do you hear syncopation?',
			'Notes keep landing between your taps, and some taps have no note at all.'
		),
		textCard(
			'anticipation',
			'What is an anticipation?',
			'A note that arrives half a beat early and is held through the beat it belongs to.'
		),
		textCard(
			'push',
			'What is a push?',
			'An anticipation of the next bar’s first beat. The new chord or note comes on the "and" of 4 and rings over the bar line.'
		)
	],
	sources: [SOURCES.otherRhythm, SOURCES.popRhythm],
	drills: [
		pad(
			'syncopation/accents-on-the-ands',
			'Accents on the ands',
			'Every hit is even in time. Only the ands are loud.',
			80,
			'offbeatAccents'
		),
		pad(
			'syncopation/anticipating-beat-three',
			'Anticipating beat 3',
			'Hit on the and of 2 and leave beat 3 empty. The foot still taps it.',
			80,
			'anticipation'
		),
		strum(
			'syncopation/missed-downstrokes',
			'Down, up, up, down up',
			'Swing the hand past the strings on 2 and 3. Keep it moving.',
			80,
			[{ chord: 'G' }, { chord: 'C' }, { chord: 'G' }, { chord: 'D' }],
			'syncopated'
		)
	]
});

export const swingAndShuffle: Concept = written({
	id: 'swing-and-shuffle',
	title: 'Swing and shuffle',
	summary: 'Eighth notes played long-short, and the shuffle feel.',
	aka: ['Swing', 'Swung eighths', 'Shuffle', 'Triplet feel'],
	tags: ['rhythm'],
	buildsOn: ['note-values-and-rests'],
	sections: [
		{
			blocks: [
				{
					text: 'Swung eighth notes are written as even eighths and played long-short: the first of each pair lasts about twice as long as the second.',
					cites: [1]
				},
				{
					text: 'Twice as long puts the short note on the last third of the beat, where the last note of a triplet falls. So swing is often counted "1 trip let" with the middle left silent. The real ratio changes with the player and the tempo: slow swing is wider, fast swing nearly even.',
					cites: [1, 2]
				},
				{
					kind: 'rhythm',
					split: 3,
					bars: ['x.xx.xx.xx.x'],
					caption: 'Swung eighths on the triplet grid: each pair falls on the beat and its let.',
					description: 'Swung eighths in one bar of 4/4, on the first and third triplet of each beat'
				},
				{
					kind: 'example',
					title: 'Straight, then swung',
					detail: 'One bar of even eighths, one bar swung',
					bpm: 100,
					steps: hits(
						0.5,
						0.5,
						0.5,
						0.5,
						0.5,
						0.5,
						0.5,
						0.5,
						...[2 / 3, 1 / 3, 2 / 3, 1 / 3, 2 / 3, 1 / 3, 2 / 3, 1 / 3]
					)
				}
			]
		},
		{
			heading: 'Shuffle',
			blocks: [
				{
					text: 'A shuffle fills every beat with the long-short pair and leans into it, with the long note twice the short one or more. Blues and early rock and roll are full of it.',
					cites: [2]
				},
				{ text: 'The ride pattern of swing puts the pair on beats 2 and 4 only: 1, 2 let, 3, 4 let.' },
				{
					kind: 'rhythm',
					split: 3,
					bars: ['x..>.xx..>.x'],
					caption: 'The swing ride pattern, with the weight on 2 and 4.',
					description: 'Swing ride pattern: 1, 2, 2 let, 3, 4, 4 let, accents on 2 and 4'
				},
				{
					kind: 'example',
					title: 'Swing ride pattern',
					detail: '1, 2 let, 3, 4 let, twice',
					bpm: 120,
					steps: hits(1, 2 / 3, 1 / 3, 1, 2 / 3, 1 / 3, 1, 2 / 3, 1 / 3, 1, 2 / 3, 1 / 3)
				}
			]
		}
	],
	guitar: [
		{
			blocks: [
				{
					text: 'Strum down on the beat and up on the swung "and", late in the beat. The click adds a quiet tick where each upstroke lands.'
				}
			]
		}
	],
	cards: [
		textCard(
			'long-short',
			'How are swung eighth notes played?',
			'Long-short: the first of each pair lasts about twice as long as the second. They are written as even eighths.'
		),
		textCard(
			'triplet-grid',
			'Where does the short note of a swung pair fall?',
			'On the last third of the beat, where the last note of a triplet falls. Swing is counted "1 trip let" with the middle left silent.'
		),
		textCard('tempo', 'How does swing change with the tempo?', 'Slow swing is wider, and fast swing is nearly even.'),
		textCard(
			'ride',
			'Where does the swing ride pattern put its long-short pair?',
			'On beats 2 and 4 only: 1, 2 let, 3, 4 let.'
		)
	],
	sources: [SOURCES.swingRhythms, SOURCES.swungNote],
	drills: [
		pad(
			'swing-and-shuffle/shuffle',
			'Shuffle',
			'Long short, long short. The short hit is the last of a triplet.',
			80,
			'shuffle'
		),
		pad(
			'swing-and-shuffle/ride-pattern',
			'Swing ride pattern',
			'1, 2 let, 3, 4 let. Lean on 2 and 4.',
			100,
			'swingRide',
			'twoAndFour'
		),
		strum(
			'swing-and-shuffle/shuffle-strum',
			'Shuffle strum',
			'Down long, up short, on every beat.',
			90,
			[{ chord: 'A' }, { chord: 'D' }, { chord: 'A' }, { chord: 'E' }],
			'shuffle'
		)
	]
});
