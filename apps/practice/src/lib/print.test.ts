import { describe, expect, it } from 'vitest';
import type { ExampleFigure, Paragraph, Source, StaffFigure, TabFigure } from './concepts/content';
import type { Concept } from './concepts/types';
import { beatsText, bookSources, cssString, exampleText, figureRequest, PRINT_COLUMN, printBlocks } from './print';

const staff = (caption: string): StaffFigure => ({
	kind: 'staff',
	caption,
	description: caption,
	clef: 'treble',
	notes: [{ pitches: ['C4'] }]
});
const text: Paragraph = { text: 'Between.' };
const tab: TabFigure = { kind: 'tab', caption: 'Tab', description: 'Tab', bars: [[]] };
const example = (title: string, steps: ExampleFigure['steps']): ExampleFigure => ({
	kind: 'example',
	title,
	detail: 'detail',
	steps
});

describe('printBlocks', () => {
	it('packs staffs that follow each other into one row, at most four across', () => {
		const run = [1, 2, 3, 4, 5, 6, 7].map((n) => staff(`Staff ${n}`));
		expect(printBlocks(run)).toEqual([{ kind: 'pack', figures: run, across: 4 }]);
		expect(printBlocks(run.slice(0, 2))).toEqual([{ kind: 'pack', figures: run.slice(0, 2), across: 2 }]);
	});

	it('leaves a lone staff, and staffs split by text, as they are', () => {
		const [a, b] = [staff('A'), staff('B')];
		expect(printBlocks([a, text, b])).toEqual([a, text, b]);
	});

	it('never packs figures of different kinds or tab', () => {
		const a = staff('A');
		expect(printBlocks([a, tab, tab])).toEqual([a, tab, tab]);
	});
});

describe('exampleText', () => {
	it('writes chords as note names split by arrows', () => {
		expect(
			exampleText(
				example('C to F', [
					{ beats: 1, notes: [67, 60, 64] },
					{ beats: 1, notes: [60, 65, 69] }
				])
			)
		).toBe('C4 E4 G4 → C4 F4 A4');
	});

	it('writes a melody as names in a row, with its rests', () => {
		expect(exampleText(example('Steps', [{ beats: 1, notes: [60] }, { beats: 1 }, { beats: 1, notes: [62] }]))).toBe(
			'C4 rest D4'
		);
	});

	it('spells a flat key with flats', () => {
		const bFlat = [70, 72, 74, 75, 77, 79, 81].map((midi) => ({ beats: 1, notes: [midi] }));
		expect(exampleText(example('Major scale', bFlat))).toBe('B♭4 C5 D5 E♭5 F5 G5 A5');
	});

	it('writes drum hits as their lengths, counting runs', () => {
		const steps = [
			{ beats: 2, hit: true },
			...Array.from({ length: 3 }, () => ({ beats: 1, hit: true })),
			{ beats: 1 },
			{ beats: 1.5, hit: true },
			{ beats: 0.5, hit: true }
		];
		expect(exampleText(example('Rhythm', steps))).toBe('Hits, in beats: 2, 3 × 1, rest 1, 1½, ½');
	});
});

describe('beatsText', () => {
	it('writes thirds and halves as fractions', () => {
		expect([1, 0.5, 2 / 3, 1 / 3, 2.5, 0.75].map(beatsText)).toEqual(['1', '½', '⅔', '⅓', '2½', '¾']);
	});
});

describe('cssString', () => {
	it('escapes quotes and anything that could end the style element', () => {
		expect(cssString('A "big" </style> \\')).toBe('"A \\"big\\" \\3c /style> \\\\"');
	});
});

describe('figureRequest', () => {
	const read = (query: string) => figureRequest(new URLSearchParams(query));

	it('asks for nothing without a figure, so the page prints the whole concept', () => {
		expect(read('')).toBeUndefined();
		expect(read('width=432&theme=dark')).toBeUndefined();
	});

	it('reads the position, width, theme and key height', () => {
		expect(read('figure=2&width=432&theme=dark&keyHeight=9.5rem')).toEqual({
			position: 2,
			width: 432,
			theme: 'dark',
			keyHeight: '9.5rem'
		});
	});

	it('draws at the printed column on paper when the address names only the figure', () => {
		expect(read('figure=1')).toEqual({ position: 1, width: PRINT_COLUMN, theme: 'paper' });
	});

	it('refuses a parameter it cannot read rather than draw something else', () => {
		for (const query of [
			'figure=0',
			'figure=1.5',
			'figure=two',
			'figure=',
			'figure=1&width=-4',
			'figure=1&width=wide',
			'figure=1&theme=light',
			'figure=1&keyHeight=9.5',
			'figure=1&keyHeight=1rem;color:red'
		])
			expect(read(query), query).toBe('invalid');
	});
});

describe('bookSources', () => {
	const source = (title: string, publisher: string): Source => ({
		title,
		publisher,
		url: `https://example.org/${title}`
	});
	const concept = (id: string, sources: Source[]): Concept => ({
		id,
		title: id,
		aka: [],
		summary: '',
		tags: ['rhythm'],
		sections: [],
		parts: {},
		ear: [],
		cards: [],
		buildsOn: [],
		sources
	});
	const triads = source('Triads', 'Open Music Theory');
	const tuplet = source('Tuplet', 'Wikipedia');
	const intervals = source('Intervals', 'Open Music Theory');

	it('lists each source once, with every concept that cites it in book order', () => {
		const groups = bookSources([concept('b', [triads, tuplet]), concept('a', [triads])]);
		const cited = groups.flatMap((group) => group.sources).find((each) => each.source === triads);
		expect(cited?.concepts).toEqual(['b', 'a']);
		expect(groups.flatMap((group) => group.sources)).toHaveLength(2);
	});

	it('groups by publisher, publishers and titles in alphabetical order', () => {
		const groups = bookSources([concept('a', [tuplet, triads, intervals])]);
		expect(groups.map((group) => group.publisher)).toEqual(['Open Music Theory', 'Wikipedia']);
		expect(groups[0].sources.map((each) => each.source.title)).toEqual(['Intervals', 'Triads']);
	});

	it('numbers the sources through the whole list, in the order it prints them', () => {
		const groups = bookSources([concept('a', [tuplet, triads, intervals])]);
		expect(groups.flatMap((group) => group.sources.map((each) => [each.source.title, each.number]))).toEqual([
			['Intervals', 1],
			['Triads', 2],
			['Tuplet', 3]
		]);
	});

	it('counts a source cited under two names as one, by its address', () => {
		const renamed = { ...triads, title: 'Triads, again' };
		const groups = bookSources([concept('a', [triads]), concept('b', [renamed])]);
		expect(groups[0].sources).toEqual([{ source: triads, concepts: ['a', 'b'], number: 1 }]);
	});
});
