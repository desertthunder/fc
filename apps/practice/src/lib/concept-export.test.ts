import { evaluateHaps } from '@fc/strudel/testing';
import { describe, expect, it } from 'vitest';
import { conceptFigures, type ExportedFigure, exampleStrudel, exportConcepts, figureAddress } from './concept-export';
import { CONCEPTS } from './concepts/index';
import type { ExampleFigure, Figure } from './concepts/content';

const data = exportConcepts();

/** Every figure the export wrote for one concept, in reading order. */
const exportedFigures = (id: string): ExportedFigure[] => {
	const concept = data.concepts.find((other) => other.id === id);
	if (!concept) return [];
	return [...concept.sections, ...concept.parts.flatMap((part) => part.sections)]
		.flatMap((section) => section.blocks)
		.filter((block): block is ExportedFigure => 'kind' in block);
};

/** A figure as the concept wrote it, without what the export adds. */
const plain = (figure: ExportedFigure): Figure => {
	const copy: Partial<ExportedFigure> = { ...figure };
	delete copy.position;
	delete copy.address;
	delete copy.strudel;
	return copy as Figure;
};

const example = (steps: ExampleFigure['steps'], bpm?: number): ExampleFigure => ({
	kind: 'example',
	title: 'Test',
	detail: 'Test',
	steps,
	bpm
});

describe('exportConcepts', () => {
	it('exports every concept in the registry, in its order', () => {
		expect(data.concepts.map((concept) => concept.id)).toEqual(CONCEPTS.map((concept) => concept.id));
	});

	it('exports every figure of every concept unchanged, of every kind', () => {
		for (const concept of CONCEPTS)
			expect(exportedFigures(concept.id).map(plain), concept.id).toEqual(conceptFigures(concept));
		const kinds = (figures: readonly Figure[]) => new Set(figures.map((figure) => figure.kind));
		expect(kinds(data.concepts.flatMap((concept) => exportedFigures(concept.id)))).toEqual(
			kinds(CONCEPTS.flatMap(conceptFigures))
		);
	});

	it('numbers each figure from 1 and gives the print address of that number', () => {
		for (const concept of CONCEPTS)
			exportedFigures(concept.id).forEach((figure, index) => {
				expect(figure.position).toBe(index + 1);
				expect(figure.address).toBe(figureAddress(concept.id, index + 1));
			});
	});

	it('gives every example Strudel code and no other figure any', () => {
		for (const figure of data.concepts.flatMap((concept) => exportedFigures(concept.id)))
			expect(figure.strudel !== undefined, figure.address).toBe(figure.kind === 'example');
	});

	it('survives JSON unchanged', () => {
		expect(JSON.parse(JSON.stringify(data))).toEqual(data);
	});
});

describe('exampleStrudel', () => {
	it('plays notes, chords and rests at their beats, once a cycle at the tempo', async () => {
		const code = exampleStrudel(
			example(
				[{ beats: 1, notes: [60] }, { beats: 0.5, notes: [64, 67] }, { beats: 0.5 }, { beats: 2, notes: [61] }],
				120
			)
		);
		expect(code).toBe('setcpm(120 / 4)\nnote("c4@2 [e4,g4] ~ db4@4").s("piano")');
		const haps = await evaluateHaps(code, 1);
		expect(haps.map((hap) => [hap.begin, hap.value.note])).toEqual([
			[0, 'c4'],
			[0.25, 'e4'],
			[0.25, 'g4'],
			[0.5, 'db4']
		]);
	});

	it('plays hits on a default sample, and notes and hits together as a stack', async () => {
		const code = exampleStrudel(
			example([
				{ beats: 1 / 3, hit: true },
				{ beats: 2 / 3, notes: [48] }
			])
		);
		expect(code).toBe('setcpm(90 / 1)\nstack(note("~ c3@2").s("piano"), s("rim ~@2"))');
		const haps = await evaluateHaps(code, 1);
		expect(haps.map((hap) => [hap.begin, hap.value.s])).toEqual([
			[0, 'rim'],
			[1 / 3, 'piano']
		]);
	});

	it('writes every example of the concepts as code Strudel evaluates', async () => {
		for (const figure of CONCEPTS.flatMap(conceptFigures))
			if (figure.kind === 'example') await expect(evaluateHaps(exampleStrudel(figure), 1)).resolves.not.toEqual([]);
	});
});
