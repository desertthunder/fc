import { describe, expect, it } from 'vitest';
import { figureProblems, figuresOf, isFigure, paragraphsOf, tabLines } from './figures';
import type { ChordsFigure, FretboardFigure, Section, TabFigure, TableFigure } from './lessons/types';

const em: ChordsFigure = {
	kind: 'chords',
	chords: [{ name: 'Em', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] }],
	caption: 'Em uses two fingers.',
	description: 'E minor: fingers 2 and 3 on fret 2 of strings 5 and 4.'
};
const roots: FretboardFigure = {
	kind: 'fretboard',
	from: 0,
	to: 5,
	dots: [{ string: 0, fret: 3, role: 'root', label: 'G' }],
	caption: 'The root of G on string 6.',
	description: 'G at fret 3 of string 6.'
};
const bar = [
	{ string: 6, fret: 0, at: 0 },
	{ string: 5, fret: 2, at: 4 }
];
const line: TabFigure = {
	kind: 'tab',
	bars: [bar, bar, bar, bar],
	caption: 'Four bars.',
	description: 'Open E then fret 2 on string 5, four times.'
};

const nodes: TableFigure = {
	kind: 'table',
	head: ['Fret', 'Parts'],
	rows: [
		['12', '2'],
		['7', '3']
	],
	caption: 'Two nodes.'
};

describe('sections', () => {
	const section: Section = { blocks: [{ text: 'One.' }, em, { text: 'Two.', cites: [1] }, line] };

	it('tells paragraphs and figures apart, in order', () => {
		expect(section.blocks.map(isFigure)).toEqual([false, true, false, true]);
		expect(paragraphsOf(section).map((paragraph) => paragraph.text)).toEqual(['One.', 'Two.']);
		expect(figuresOf(section)).toEqual([em, line]);
	});
});

describe('figureProblems', () => {
	it('passes figures that draw as written', () => {
		expect([em, roots, line, nodes].flatMap(figureProblems)).toEqual([]);
	});

	it('asks for a caption and a description', () => {
		expect(figureProblems({ ...em, caption: ' ', description: '' })).toEqual(['no caption', 'no description']);
	});

	it('catches a chord without six strings', () => {
		expect(figureProblems({ ...em, chords: [{ name: 'Em', frets: [0, 2, 2, 0, 0] }] })).toEqual(['Em: 5 strings']);
	});

	it('catches a dot off the board', () => {
		expect(figureProblems({ ...roots, dots: [{ string: 0, fret: 7, role: 'root' }] })).toHaveLength(1);
	});

	it('catches a harmonic off the board', () => {
		expect(figureProblems({ ...roots, harmonics: [{ string: 0, touch: 7 }] })).toHaveLength(1);
		expect(figureProblems({ ...roots, harmonics: [{ string: 0, touch: 5 }] })).toEqual([]);
	});

	it('asks a table for a caption and a cell under every heading, but no description', () => {
		expect(figureProblems({ ...nodes, rows: [['12']] })).toEqual(['row 1: 1 cells under 2 headings']);
		expect(figureProblems({ ...nodes, caption: '' })).toEqual(['no caption']);
	});

	it('finds a bracket off the board or with no label', () => {
		expect(
			figureProblems({
				...roots,
				spans: [
					{ from: roots.from, to: roots.to, label: 'Whole board' },
					{ from: roots.from, to: roots.to + 1, label: 'Too far' },
					{ from: roots.from, to: roots.from, label: ' ' }
				]
			})
		).toEqual([`Too far: frets ${roots.from} to ${roots.to + 1}`, 'a bracket with no label']);
	});

	it('catches a tab note on a string or slot that is not there', () => {
		expect(figureProblems({ ...line, bars: [[{ string: 7, fret: 0, at: 8 }]] })).toEqual([
			'bar 1: string 7',
			'bar 1: slot 8 of 8'
		]);
	});
});

describe('tabLines', () => {
	it('keeps every bar on one line when they fit', () => {
		expect(tabLines(800, line.bars, 8)).toEqual([line.bars]);
	});

	it('wraps the bars that do not fit onto more lines, one bar a line on a phone', () => {
		expect(tabLines(400, line.bars, 8)).toEqual([
			[bar, bar],
			[bar, bar]
		]);
		expect(tabLines(300, line.bars, 8)).toEqual([[bar], [bar], [bar], [bar]]);
	});
});
