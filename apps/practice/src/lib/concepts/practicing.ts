import { SOURCES } from './sources';
import type { ExampleStep } from './content';
import type { Concept } from './types';
import { written } from './written';

/** Am7 broken upward, then the same figure a step down in the key, which is G7. */
export const TWO_SHAPES: readonly ExampleStep[] = [57, 60, 64, 67, 55, 59, 62, 65].map((note) => ({
	beats: 0.5,
	notes: [note]
}));

export const learningAPiece: Concept = written({
	id: 'learning-a-piece',
	title: 'Learning a piece quickly',
	aka: ['How to practice', 'Learning music quickly', 'Memorizing music'],
	summary: 'How to practice a new piece so it is still there tomorrow, and what the studies say.',
	tags: ['practicing'],
	buildsOn: [],
	sections: [
		{
			blocks: [
				{
					text: 'In one study, 17 piano majors practiced the same three bars until they felt ready, then played them again the next day. How long they had practiced, and how many times they had played the passage, did not predict how well they did. The share of their tries that were correct did.',
					cites: [1]
				},
				{
					text: 'Most of the studies here are small, and most use short passages tested within a few days. Try what they suggest and keep what works for you.'
				}
			]
		},
		{
			heading: 'Learn patterns, not single notes',
			blocks: [
				{
					text: 'Look for shapes you already know: a broken chord, a piece of a scale, the same figure one step lower. Musicians remember new music in groups like these. In one study they recalled written melodies better than nonmusicians did, and the gap shrank as the melodies became more random.',
					cites: [2, 3]
				},
				{
					kind: 'example',
					title: 'Eight notes, two shapes',
					detail: 'Am7 broken upward, then the same figure a step down on G7',
					steps: TWO_SHAPES
				},
				{ text: '[[arpeggios]] and [[motifs-and-phrases]] cover shapes that come up often.' }
			]
		},
		{
			heading: 'Get it right, then speed it up',
			blocks: [
				{
					text: 'Go slowly enough to play the passage correctly. The three pianists who did best in the study above changed tempo in planned steps, and their first try at a new tempo was nearly always right. They dealt with each mistake at once, found where it came from, and repeated that spot until it was fixed.',
					cites: [1]
				},
				{
					text: 'Six professional trumpet players worked in a similar way. They made a hard spot easier by slowing down or playing fewer notes, then put the rest back.',
					cites: [4]
				},
				{
					text: 'Once two passages work, practice the join: play the last beat of one into the first beat of the next. A concert pianist learning a Bach concerto set practice sessions aside for the joins between sections.',
					cites: [3]
				}
			]
		},
		{
			heading: 'Put your hands together early',
			blocks: [
				{ text: 'On keys, the same three pianists played with both hands early in their practice.', cites: [1] },
				{
					text: 'Learning each hand alone may help less than you expect. In a lab study of finger sequences, little of what people learned with one hand carried over to both. None of them were professional musicians. Use one hand to work out a fingering or a hard bar, then go back to two.',
					cites: [5]
				}
			]
		},
		{
			heading: 'Play it from memory',
			blocks: [
				{
					text: 'Play two bars, look away, and play them again. In a study of students learning short texts, those who practiced recalling a text remembered 56% of it a week later. Those who reread it remembered 42%. Five minutes after studying, rereading had come out ahead. That study used reading, not music.',
					cites: [6]
				}
			]
		},
		{
			heading: 'Switch between passages',
			blocks: [
				{
					text: 'Pick three short passages and rotate through them instead of finishing one before you start the next. In a study of 25 people with piano training, melodies practiced one at a time were faster at first. Two days later the mixed ones were faster, though the players had expected the opposite.',
					cites: [7]
				},
				{
					text: 'A study of ten clarinet players leaned the same way, but its three judges did not agree with each other.',
					cites: [8]
				}
			]
		},
		{
			heading: 'Sleep on it',
			blocks: [
				{
					text: 'Spread your practice over days. In one study, 29 musicians who were not pianists learned a nine-note keyboard sequence in three sessions. Only those who waited 24 hours between sessions were more accurate in the second one. Waiting five minutes or six hours did not do it.',
					cites: [9]
				},
				{
					text: 'In another, 60 musicians learned a 13-note melody and were faster and more accurate the next morning. Learning a similar melody straight afterward took that gain away, unless they went back to the first one before they stopped. End a session with the passage you most want to keep.',
					cites: [10, 11]
				}
			]
		},
		{
			heading: 'Hear it before you play it',
			blocks: [
				{
					text: 'Listen to the passage while you read it, then sing or hum it away from your instrument. In one study, pianists played melodies from memory with more correct notes after only listening to them than after only playing them with the sound off. Five of the six trumpet players sang, conducted or mouthed the music as they practiced.',
					cites: [4, 12]
				}
			]
		},
		{
			heading: 'Know several places to start',
			blocks: [
				{
					text: 'The same concert pianist mostly started and stopped at the edges of sections. Starting at a spot in practice teaches you to pick the piece up there: later, thinking of that spot is enough to begin playing.',
					cites: [3]
				},
				{
					text: 'Learning a piece from its last phrase backward is common advice, but I found little to support it. In a student study of key sequences, not music, people who learned backward made more mistakes on two of the nine key presses a week later than people who learned forward or all at once.',
					cites: [13]
				}
			]
		},
		{
			heading: 'A 15-minute session',
			blocks: [
				{
					kind: 'table',
					caption: 'One way to fit this into 15 minutes. The times are a suggestion, not from a study.',
					head: ['Minutes', 'What to do'],
					rows: [
						['0 to 6', 'Three short passages, two minutes each, slowly enough to be right'],
						['6 to 12', 'The same three again, looking away as soon as you can'],
						['12 to 15', 'Each one once from memory, ending with the one you most want to keep']
					]
				},
				{ text: 'Start the next day by playing all three from memory before you look at the page.' }
			]
		}
	],
	sources: [
		SOURCES.practiceBehavior,
		SOURCES.melodicStructure,
		SOURCES.practicingPerfection,
		SOURCES.centralStrategy,
		SOURCES.oneHandToTwo,
		SOURCES.testEnhancedLearning,
		SOURCES.randomOrderPractice,
		SOURCES.interleavedClarinet,
		SOURCES.distributedPractice,
		SOURCES.overnightMemory,
		SOURCES.overnightMemoryReport,
		SOURCES.auditoryLearning,
		SOURCES.chainingSequences
	],
	drills: []
});
