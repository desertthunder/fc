import { buildDrill } from '@fc/drills';
import { CHORD_ORDERS, parseChordSymbol, pitchClass } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { figureProblems, figuresOf } from '../figures';
import { textParts } from '../lesson-text';
import { conceptDrills, CONCEPTS } from './index';
import {
	circleOfFifths,
	DEGREES,
	FLAT_KEYS,
	halfStepsAndWholeSteps,
	keySignatures,
	scaleDegrees,
	SHARP_KEYS
} from './key-concepts';
import type { Concept } from './types';

const ALL = [halfStepsAndWholeSteps, keySignatures, circleOfFifths, scaleDegrees];

const ideaFigures = (concept: Concept) => concept.sections.flatMap(figuresOf);

const ideaWords = (concept: Concept) =>
	concept.sections
		.flatMap((section) => section.blocks)
		.flatMap((block) => ('text' in block ? textParts(block.text) : []))
		.map((part) => ('text' in part ? part.text : 'link'))
		.join(' ')
		.split(/\s+/)
		.filter(Boolean);

describe('the four concepts', () => {
	it('keep each idea to 400 words, name no instrument and have a figure', () => {
		for (const concept of ALL) {
			expect(ideaWords(concept).length, concept.id).toBeLessThanOrEqual(400);
			expect(ideaWords(concept).join(' '), concept.id).not.toMatch(
				/\b(guitar|keys|keyboard|piano|pad|drums?|sticks?)\b/i
			);
			expect(ideaFigures(concept).length, concept.id).toBeGreaterThan(0);
		}
	});

	it('draw only figures with no problems', () => {
		for (const concept of ALL)
			for (const figure of ideaFigures(concept)) expect(figureProblems(figure), concept.id).toEqual([]);
	});

	it('sit below what they build on, simplest first', () => {
		const at = (id: string) => CONCEPTS.findIndex((concept) => concept.id === id);
		expect(at('note-names')).toBeLessThan(at('half-steps-and-whole-steps'));
		expect(at('half-steps-and-whole-steps')).toBeLessThan(at('intervals'));
		expect(at('key-signatures')).toBeLessThan(at('circle-of-fifths'));
		expect(at('major-scale')).toBe(at('scale-degrees') - 1);
	});

	it('give each drill a playable drill', () => {
		for (const concept of ALL)
			for (const drill of conceptDrills(concept).filter((one) => one.settings.type !== 'ear'))
				expect(buildDrill(drill.settings).events.length, drill.id).toBeGreaterThan(0);
	});
});

describe('Half steps and whole steps', () => {
	it('plays a chromatic scale on keys and asks for sharps on guitar', () => {
		const [scale] = halfStepsAndWholeSteps.parts.keys!.drills;
		const notes = buildDrill(scale.settings).events.map((event) => event.midi[0]);
		expect(notes.slice(0, 13).map((note) => note - notes[0])).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
		const [find] = halfStepsAndWholeSteps.parts.guitar!.drills;
		const asked = buildDrill(find.settings).events;
		expect(asked).toHaveLength(8);
		expect(asked.every((event) => [1, 3, 6, 8, 10].includes(pitchClass(event.midi[0])))).toBe(true);
	});
});

describe('Key signatures', () => {
	const staves = ideaFigures(keySignatures).flatMap((figure) => (figure.kind === 'staff' ? [figure] : []));

	it('draws every signature from seven flats to seven sharps on the staff', () => {
		expect(staves.map((staff) => staff.key).toSorted((a, b) => a! - b!)).toEqual([
			-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7
		]);
	});

	it('names the key the rules give: a half step above the last sharp, the second to last flat', () => {
		const root = (name: string) => parseChordSymbol(name).root;
		const SHARPS = ['F♯', 'C♯', 'G♯', 'D♯', 'A♯', 'E♯', 'B♯'];
		SHARP_KEYS.forEach((key, i) => expect(root(key.major), key.major).toBe((root(SHARPS[i]) + 1) % 12));
		const FLATS = ['B♭', 'E♭', 'A♭', 'D♭', 'G♭', 'C♭', 'F♭'];
		FLAT_KEYS.slice(1).forEach((key, i) => expect(key.major).toBe(FLATS[i]));
		for (const staff of staves) expect(staff.notes[0].name).toMatch(/major$/);
	});

	it('gives the order of sharps and of flats', () => {
		const text = ideaWords(keySignatures).join(' ');
		expect(text).toContain('Sharps: F, C, G, D, A, E, B.');
		expect(text).toContain('Flats: B, E, A, D, G, C, F,');
	});

	it('has no drills', () => {
		expect(conceptDrills(keySignatures)).toEqual([]);
	});
});

describe('Circle of fifths', () => {
	it('picks one key on the circle figure', () => {
		const circles = ideaFigures(circleOfFifths).filter((figure) => figure.kind === 'circle');
		expect(circles).toHaveLength(1);
		expect(circles[0].kind === 'circle' && circles[0].picked).toBe('C');
	});

	it('links to the Chords and Scales pages', () => {
		const lookups = circleOfFifths.sections
			.flatMap((section) => section.blocks)
			.flatMap((block) => ('text' in block ? textParts(block.text) : []))
			.flatMap((part) => ('lookup' in part ? [part.lookup] : []));
		expect(lookups).toContain('chords');
		expect(lookups).toContain('scales');
	});

	it('plays C major and the F major drill around the circle, each root a fifth below the last', () => {
		const example = ideaFigures(circleOfFifths).find((figure) => figure.kind === 'example');
		const roots = example?.kind === 'example' ? example.steps.map((step) => pitchClass(Math.min(...step.notes!))) : [];
		const MAJOR = [0, 2, 4, 5, 7, 9, 11];
		expect(roots).toEqual(CHORD_ORDERS.circle.map((degree) => MAJOR[degree]));
		const [drill] = circleOfFifths.parts.keys!.drills;
		expect(drill.settings).toMatchObject({ type: 'chords', key: 5, order: 'circle' });
	});
});

describe('Scale degrees', () => {
	it('plays each degree after the tonic chord', () => {
		const examples = ideaFigures(scaleDegrees).flatMap((figure) => (figure.kind === 'example' ? [figure] : []));
		const pulls = examples.filter((example) => example.steps.length === 2);
		expect(pulls.map((example) => example.steps[1].notes![0])).toEqual(DEGREES.slice(1).map((degree) => degree.midi));
		for (const example of pulls) expect(example.steps[0].notes!.map(pitchClass)).toEqual([0, 4, 7]);
	});

	it('names all seven degrees in its table', () => {
		const table = ideaFigures(scaleDegrees).find((figure) => figure.kind === 'table');
		expect(table?.kind === 'table' && table.rows.map((row) => row[1])).toEqual(DEGREES.map((degree) => degree.name));
	});

	it('has two scale drills on keys', () => {
		const drills = scaleDegrees.parts.keys!.drills;
		expect(drills.map((drill) => drill.settings.type)).toEqual(['scale', 'scale']);
	});
});
