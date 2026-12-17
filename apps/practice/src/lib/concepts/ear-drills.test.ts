import { buildEarDrill, EAR_MAX_ANSWERS, EAR_MIN_ANSWERS } from '@fc/drills';
import { describe, expect, it } from 'vitest';
import { figuresOf } from '../figures';
import { textParts } from '../lesson-text';
import { SEVEN_INTERVALS } from './ear-drills';
import { trainingYourEar } from './ear-training';
import { CONCEPTS, conceptDrills, findConcept } from './index';
import { PART_INSTRUMENTS } from './types';

/** The ear drills each concept asks for, by title. */
const EAR_TITLES: Readonly<Record<string, readonly string[]>> = {
	intervals: [
		'Seconds and thirds',
		'Fourths, fifths and the tritone',
		'Sixths and sevenths',
		'All going up',
		'All going down',
		'All together'
	],
	triads: ['Major or minor', 'All four triads'],
	'seventh-chords': ['maj7, 7, m7 and m7♭5'],
	'natural-minor': ['Major or minor scale'],
	modes: ['The seven modes'],
	'scale-degrees': ['Degrees 1, 3 and 5', 'All seven degrees'],
	'chords-in-a-key': ['I, IV and V', 'I, ii, iii, IV, V and vi'],
	cadences: ['The four cadences']
};

const earDrills = CONCEPTS.flatMap((concept) => concept.ear.map((drill) => ({ concept, drill })));

describe('the ear drills', () => {
	it('gives each concept the ear drills it asks for, and no other concept any', () => {
		for (const concept of CONCEPTS)
			expect(
				concept.ear.map((drill) => drill.title),
				concept.id
			).toEqual(EAR_TITLES[concept.id] ?? []);
	});

	it('keeps every ear drill out of the parts, so it shows under By ear on every instrument', () => {
		for (const { concept, drill } of earDrills) {
			expect(drill.settings.type, drill.id).toBe('ear');
			for (const instrument of PART_INSTRUMENTS)
				expect(concept.parts[instrument]?.drills ?? [], drill.id).not.toContain(drill);
		}
	});

	it('builds every ear drill with two to seven answers', () => {
		for (const { drill } of earDrills) {
			if (drill.settings.type !== 'ear') continue;
			expect(drill.settings.answers.length, drill.id).toBeGreaterThanOrEqual(EAR_MIN_ANSWERS);
			expect(drill.settings.answers.length, drill.id).toBeLessThanOrEqual(EAR_MAX_ANSWERS);
			expect(buildEarDrill(drill.settings).questions.length, drill.id).toBeGreaterThan(0);
		}
	});

	it('asks the three all-interval drills about a major second to a major sixth, with the tritone', () => {
		expect(SEVEN_INTERVALS).toEqual([2, 3, 4, 5, 6, 7, 9]);
		const all = findConcept('intervals')!.ear.filter((drill) => drill.title.startsWith('All'));
		expect(all.map((drill) => (drill.settings.type === 'ear' ? drill.settings.answers : []))).toEqual([
			SEVEN_INTERVALS,
			SEVEN_INTERVALS,
			SEVEN_INTERVALS
		]);
	});

	it('names each ear drill in a set its concept already uses, or after the concept', () => {
		for (const { concept, drill } of earDrills) {
			const sets = new Set([
				concept.id,
				...conceptDrills(concept)
					.filter((other) => other.settings.type !== 'ear')
					.map((other) => other.id.split('/')[0])
			]);
			expect(sets.has(drill.id.split('/')[0]), drill.id).toBe(true);
		}
	});
});

describe('Training your ear', () => {
	const text = trainingYourEar.sections
		.flatMap((section) => section.blocks)
		.flatMap((block) => ('text' in block ? [block.text] : []));
	const words = text
		.flatMap((one) => textParts(one))
		.map((part) => ('text' in part ? part.text : 'link'))
		.join(' ')
		.split(/\s+/)
		.filter(Boolean);

	it('keeps to 400 words, has something to play and no drills of its own', () => {
		expect(words.length).toBeLessThanOrEqual(400);
		expect(trainingYourEar.sections.flatMap(figuresOf).some((figure) => figure.kind === 'example')).toBe(true);
		expect(conceptDrills(trainingYourEar)).toEqual([]);
	});

	it('says these drills do not train naming a note with nothing to compare it to', () => {
		expect(text.join(' ')).toMatch(/Naming a note with nothing to compare it to.*not what these drills train/);
	});

	it('links every concept that has ear drills', () => {
		for (const id of Object.keys(EAR_TITLES)) expect(text.join(' '), id).toContain(`[[${id}]]`);
	});

	it('sits under Melody, also tagged Notes and intervals', () => {
		expect(trainingYourEar.tags).toEqual(['melody', 'notes']);
	});
});
