import type { FootName } from '@fc/drills';
import type { RhythmName } from '@fc/theory';
import type { ExampleStep, LessonDrill } from './content';
import { SOURCES } from './sources';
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

/** Hits that each last `beats`. */
const hits = (...lengths: number[]): ExampleStep[] => lengths.map((beats) => ({ beats, hit: true }));

/** `count` hits of `beats` each. */
const even = (count: number, beats: number): number[] => Array.from({ length: count }, () => beats);

const HIGH = 76;
const LOW = 64;

/**
 * Two even pulses at once, one high and one low, over a span of `steps` equal steps: the high note every `high` steps
 * and the low one every `low`. Each step lasts `beats`. Repeated `times` times.
 */
const pulses = (steps: number, high: number, low: number, beats: number, times: number): ExampleStep[] => {
	const one: ExampleStep[] = [];
	for (let step = 0; step < steps; step++) {
		const notes = [...(step % high === 0 ? [HIGH] : []), ...(step % low === 0 ? [LOW] : [])];
		if (notes.length > 0) one.push({ beats, notes });
		else one[one.length - 1] = { ...one.at(-1)!, beats: one.at(-1)!.beats + beats };
	}
	return Array.from({ length: times }, () => one).flat();
};

/** Bars of even notes, high on the first beat of each group and low on the rest, so the grouping can be heard. */
const grouped = (groups: readonly number[], beats: number, bars: number): ExampleStep[] =>
	Array.from({ length: bars }, () =>
		groups.flatMap((size) => Array.from({ length: size }, (_, i) => ({ beats, notes: [i === 0 ? HIGH : LOW] })))
	).flat();

export const triplets: Concept = written({
	id: 'triplets',
	title: 'Triplets',
	aka: ['Tuplets', 'Eighth-note triplets', 'Quarter-note triplets'],
	summary: 'Three even notes in the space of two, in one beat and across two.',
	tags: ['rhythm'],
	buildsOn: ['note-values-and-rests'],
	sections: [
		{
			blocks: [
				{
					text: 'A triplet fits three equal notes into the space where two would normally go. It is written with a 3 over the group.',
					cites: [1]
				},
				{
					text: 'The most common is the eighth-note triplet: three notes in one beat instead of two eighths. Count it "1 trip let, 2 trip let" and keep all three the same length. The first of each three lands on the beat.',
					cites: [1]
				},
				{
					kind: 'rhythm',
					split: 3,
					bars: ['>xx>xx>xx>xx'],
					caption: 'Eighth-note triplets: three even notes in every beat, the first one on the beat.',
					description: 'One bar of eighth-note triplets, accent on each beat'
				},
				{
					kind: 'example',
					title: 'Eighths, then triplets',
					detail: 'One bar of eighth notes, one bar of triplets',
					bpm: 80,
					steps: hits(...even(8, 0.5), ...even(12, 1 / 3))
				},
				{
					text: 'Going from eighths to triplets, the beat stays where it is. Only the notes inside it get closer together.'
				}
			]
		},
		{
			heading: 'Quarter-note triplets',
			blocks: [
				{
					text: 'A quarter-note triplet stretches the same idea over two beats: three notes where two quarter notes would go. Each one lasts two thirds of a beat.',
					cites: [1, 2]
				},
				{
					text: 'They are easiest to place on the eighth-note triplets. Play every second one: 1, the "let" of 1, the "trip" of 2, then start again on 3. Only the first of the three lands on a beat.'
				},
				{
					kind: 'rhythm',
					split: 3,
					bars: ['>.x.x.>.x.x.'],
					caption: 'Quarter-note triplets: every second triplet, three in each two beats.',
					description: 'One bar of quarter-note triplets on the triplet grid'
				},
				{
					kind: 'example',
					title: 'Quarter-note triplets',
					detail: 'Three notes in every two beats, two bars',
					bpm: 80,
					steps: hits(...even(12, 2 / 3))
				}
			]
		}
	],
	pad: [
		{
			blocks: [
				{
					text: 'The foot taps every beat in each drill. Put the first triplet of each beat with the foot and let the others fall evenly between taps. The middle drill plays all the triplets and accents every second one, which is the quarter-note triplet inside them.'
				}
			]
		}
	],
	cards: [
		textCard(
			'three-in-two',
			'What is a triplet?',
			'Three equal notes in the space where two would normally go. It is written with a 3 over the group.'
		),
		textCard(
			'counting',
			'How is an eighth-note triplet counted?',
			'"1 trip let, 2 trip let", with all three notes the same length and the first on the beat.'
		),
		textCard(
			'beat-stays',
			'Going from eighths to triplets, what happens to the beat?',
			'Nothing: it stays where it is. Only the notes inside it get closer together.'
		),
		textCard(
			'quarter-note',
			'How long is each note of a quarter-note triplet?',
			'Two thirds of a beat. Three of them fill two beats.'
		)
	],
	sources: [SOURCES.otherRhythm, SOURCES.tuplet],
	drills: [
		pad(
			'triplets/eighth-triplets',
			'Eighth-note triplets',
			'Three even hits a beat. The first lands with the foot.',
			72,
			'eighthTriplets'
		),
		pad(
			'triplets/accented-in-twos',
			'Triplets accented in twos',
			'Every triplet, with the accent on every second one.',
			72,
			'tripletsInTwos'
		),
		pad(
			'triplets/quarter-triplets',
			'Quarter-note triplets',
			'Three hits over two foot taps. Only the first is with the foot.',
			72,
			'quarterTriplets'
		)
	]
});

export const polyrhythm: Concept = written({
	id: 'polyrhythm',
	title: 'Polyrhythm',
	aka: ['Cross-rhythm', '3 against 2', '4 against 3', 'Hemiola'],
	summary: 'Two even pulses at once, 3 against 2 and 4 against 3, and the phrases that count them.',
	tags: ['rhythm'],
	buildsOn: ['triplets'],
	sections: [
		{
			blocks: [
				{
					text: 'A polyrhythm is two even pulses played at the same time that do not divide into each other, such as three notes against two in the same span. 3 against 2 is also called a hemiola.',
					cites: [1]
				},
				{
					text: 'To play one, find a grid both pulses fit on. Here a bar of four beats is counted in triplets, twelve steps in all. Three even notes land every four steps: on 1, the "trip" of 2 and the "let" of 3. Two land every six steps: on 1 and 3. They land together only on 1.'
				},
				{
					kind: 'rhythm',
					split: 3,
					bars: ['x...x...x...'],
					left: ['x.....x.....'],
					caption: '3 against 2: the right hand plays three, the left hand two. They land together only on 1.',
					description: '3 against 2 in one bar of triplets: right hand on 1, 2 trip and 3 let, left hand on 1 and 3'
				},
				{
					text: 'Said out loud, the two together are "cold cup of tea". "Cold" is where both land, "cup" and "tea" are the rest of the three, and "of" is the second of the two.',
					cites: [1]
				},
				{
					kind: 'example',
					title: '3 against 2',
					detail: 'High notes play three, low notes play two',
					bpm: 90,
					steps: pulses(12, 4, 6, 1 / 3, 4)
				}
			]
		},
		{
			heading: '4 against 3',
			blocks: [
				{
					text: '4 against 3 fits the same twelve steps. Four even notes land every three steps, on each beat. Three land every four steps: on 1, the "trip" of 2 and the "let" of 3.'
				},
				{
					kind: 'rhythm',
					split: 3,
					bars: ['x..x..x..x..'],
					left: ['x...x...x...'],
					caption: '4 against 3: the right hand plays four, the left hand three. They land together only on 1.',
					description: '4 against 3 in one bar of triplets: right hand on every beat, left hand on 1, 2 trip and 3 let'
				},
				{
					text: 'Its phrase is "pass the golden butter". "Pass" is where both land, "the", "den" and "ter" are the rest of the four, and "gol" and "but" are the rest of the three.',
					cites: [1]
				},
				{
					kind: 'example',
					title: '4 against 3',
					detail: 'High notes play four, low notes play three',
					bpm: 72,
					steps: pulses(12, 3, 4, 1 / 3, 4)
				}
			]
		},
		{
			heading: 'Learning one',
			blocks: [
				{
					text: 'Say the phrase until it is steady, then tap it, then split it so each hand takes one pulse. Once it holds, listen to each pulse on its own. A polyrhythm should sound like two even lines, not one uneven one.'
				}
			]
		}
	],
	pad: [
		{
			blocks: [
				{
					text: 'Each hand keeps its own pulse and the foot rests. The grid shows the left hand above the right. Say the phrase over the count-in, then keep saying it while you play.'
				}
			]
		}
	],
	cards: [
		textCard(
			'two-pulses',
			'What is a polyrhythm?',
			'Two even pulses played at the same time that do not divide into each other, such as three against two.'
		),
		textCard('hemiola', 'What is 3 against 2 also called?', 'A hemiola.'),
		textCard(
			'three-against-two',
			'Which phrase counts 3 against 2?',
			'"Cold cup of tea". Both pulses land together on "cold".'
		),
		textCard(
			'four-against-three',
			'Which phrase counts 4 against 3?',
			'"Pass the golden butter". Both pulses land together on "pass".'
		)
	],
	sources: [SOURCES.polyrhythm],
	drills: [
		pad(
			'polyrhythm/three-against-two',
			'3 against 2',
			'Right hand three, left hand two. Cold cup of tea.',
			60,
			'threeAgainstTwo',
			'none'
		),
		pad(
			'polyrhythm/two-against-three',
			'3 against 2, hands swapped',
			'Now the left hand plays three and the right hand two.',
			60,
			'twoAgainstThree',
			'none'
		),
		pad(
			'polyrhythm/four-against-three',
			'4 against 3',
			'Right hand four, left hand three. Pass the golden butter.',
			50,
			'fourAgainstThree',
			'none'
		)
	]
});

export const oddMeters: Concept = written({
	id: 'odd-meters',
	title: 'Odd meters',
	aka: ['Irregular meters', 'Asymmetric meters', 'Additive meters', '5/4', '7/8'],
	summary: '5/4 and 7/8, counted in groups of two and three.',
	tags: ['rhythm'],
	buildsOn: ['time-signatures'],
	sections: [
		{
			blocks: [
				{
					text: 'Meters that are neither simple nor compound, such as 5/4 and 7/8, are called odd, irregular or asymmetric. Their beats do not split into equal groups, so they are counted as groups of two and three added together.',
					cites: [1]
				},
				{
					text: 'Each group starts with a stronger beat. The order of the groups is part of the music: the same five beats feel different as 3+2 and as 2+3.'
				}
			]
		},
		{
			heading: '5/4',
			blocks: [
				{
					text: 'A bar of 5/4 holds five quarter-note beats. Grouped 3+2 it is counted ONE two three FOUR five, and grouped 2+3 it is ONE two THREE four five.'
				},
				{
					kind: 'rhythm',
					meter: '5/4',
					split: 1,
					groups: [3, 2],
					bars: ['>xx>x'],
					caption: '5/4 as 3+2: accents on 1 and 4.',
					description: 'One bar of 5/4 in quarter notes grouped 3 plus 2, accents on 1 and 4'
				},
				{
					kind: 'rhythm',
					meter: '5/4',
					split: 1,
					groups: [2, 3],
					bars: ['>x>xx'],
					caption: '5/4 as 2+3: accents on 1 and 3.',
					description: 'One bar of 5/4 in quarter notes grouped 2 plus 3, accents on 1 and 3'
				},
				{
					kind: 'example',
					title: '5/4, 3+2',
					detail: 'A high note starts each group, four bars',
					bpm: 140,
					steps: grouped([3, 2], 1, 4)
				}
			]
		},
		{
			heading: '7/8',
			blocks: [
				{
					text: 'A bar of 7/8 holds seven eighth notes. The eighth is what is counted, and the seven fall into three groups: 2+2+3, 2+3+2 or 3+2+2. So 7/8 is felt as three beats, two short and one long, not as seven.',
					cites: [1]
				},
				{
					kind: 'rhythm',
					meter: '7/8',
					groups: [2, 2, 3],
					bars: ['>x>x>xx'],
					caption: '7/8 as 2+2+3: short, short, long.',
					description: 'One bar of 7/8 in eighth notes grouped 2 plus 2 plus 3'
				},
				{
					kind: 'rhythm',
					meter: '7/8',
					groups: [3, 2, 2],
					bars: ['>xx>x>x'],
					caption: '7/8 as 3+2+2: long, short, short.',
					description: 'One bar of 7/8 in eighth notes grouped 3 plus 2 plus 2'
				},
				{
					kind: 'example',
					title: '7/8, 2+2+3',
					detail: 'A high note starts each group, four bars',
					bpm: 200,
					steps: grouped([2, 2, 3], 1, 4)
				},
				{
					text: 'Count each group from one: "1 2, 1 2, 1 2 3". Once the groups are steady, stop counting the eighths and feel the three uneven beats.',
					cites: [1]
				}
			]
		}
	],
	pad: [
		{
			blocks: [
				{
					text: 'In 5/4 the foot taps all five beats. In 7/8 it taps only the first eighth of each group. The click accents the start of each group, so count the groups out loud through the count-in.'
				}
			]
		}
	],
	cards: [
		textCard(
			'groups',
			'How are odd meters such as 5/4 and 7/8 counted?',
			'As groups of two and three added together. Each group starts with a stronger beat.'
		),
		textCard('five-four', 'How is 5/4 grouped 3+2 counted?', 'ONE two three FOUR five.'),
		textCard(
			'seven-eight',
			'How is 7/8 felt?',
			'As three beats, two short and one long, such as 2+2+3. The eighth note is what is counted.'
		),
		textCard(
			'order',
			'Why does the order of the groups matter?',
			'It is part of the music: the same five beats feel different as 3+2 and as 2+3.'
		)
	],
	sources: [SOURCES.timeSignature],
	drills: [
		pad('odd-meters/five-four', '5/4, 3+2', 'Accent 1 and 4. The foot keeps all five beats.', 120, 'fiveFour'),
		pad('odd-meters/seven-eight', '7/8, 2+2+3', 'Short, short, long: 1 2, 1 2, 1 2 3.', 160, 'sevenEight'),
		pad(
			'odd-meters/seven-eight-three-two-two',
			'7/8, 3+2+2',
			'Long, short, short. The long group comes first.',
			160,
			'sevenEightThreeTwoTwo'
		)
	]
});
