import { describe, expect, it } from 'vitest';
import { describeKeyboard, figureName, figureProblems, figuresOf, isFigure, paragraphsOf, tabLines } from './figures';
import type {
	ChordsFigure,
	CircleFigure,
	ExampleFigure,
	FretboardFigure,
	KeyboardFigure,
	Section,
	StaffFigure,
	TabFigure,
	TableFigure
} from './concepts/content';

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

const triad: KeyboardFigure = {
	kind: 'keyboard',
	from: 60,
	to: 72,
	notes: [
		{ midi: 67, name: 'G' },
		{ midi: 60, name: 'C', root: true },
		{ midi: 64, name: 'E' }
	],
	caption: 'C major.',
	description: 'An octave of keys from middle C'
};
const scale: ExampleFigure = {
	kind: 'example',
	title: 'C major',
	detail: 'Up one octave',
	steps: [{ beats: 1, notes: [60] }, { beats: 1 }, { beats: 1, hit: true }]
};
const gMajor: CircleFigure = {
	kind: 'circle',
	picked: 'G',
	caption: 'G major sits one step clockwise from C.',
	description: 'The circle of fifths with G major picked out'
};
const middleC: StaffFigure = {
	kind: 'staff',
	clef: 'grand',
	key: -1,
	notes: [{ pitches: ['C4'], name: 'Middle C' }, { pitches: ['F2', 'C3', 'A3', 'F4'] }],
	caption: 'Middle C between the staves.',
	description: 'A grand staff in F major'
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
		expect([em, roots, line, nodes, triad, scale, middleC, gMajor].flatMap(figureProblems)).toEqual([]);
	});

	it('catches a staff note it cannot read or that sits far off the staff, and a key past seven', () => {
		expect(
			figureProblems({
				...middleC,
				key: 8,
				notes: [{ pitches: ['C#4'] }, { pitches: ['A6'] }, { pitches: ['B6'] }, { pitches: [], name: ' ' }]
			})
		).toEqual([
			'key signature 8',
			'notes 1: C#4 is not a note like C4, F♯4 or B♭3',
			'notes 3: B6 is too far off the staff',
			'notes 4: empty',
			'notes 4: an empty name'
		]);
		expect(figureProblems({ ...middleC, notes: [] })).toEqual(['no notes']);
	});

	it('catches a picked key the circle does not write', () => {
		expect(figureProblems({ ...gMajor, picked: 'Gb' })).toEqual([
			'Gb is not a major key as the circle writes it, such as G, F♯ or B♭'
		]);
		expect(figureProblems({ ...gMajor, picked: undefined })).toEqual([]);
	});

	it('catches a keyboard note that is not drawn or has no name', () => {
		expect(
			figureProblems({
				...triad,
				notes: [
					{ midi: 73, name: 'C♯' },
					{ midi: 62, name: ' ' }
				]
			})
		).toEqual(['C♯: key 73 not drawn', 'key 62 with no name']);
		expect(figureProblems({ ...triad, to: 60, notes: [] })).toEqual(['keys 60 to 60', 'no marked notes']);
	});

	it('asks an example for a title, a detail and something to hear', () => {
		expect(figureProblems({ ...scale, title: '', detail: ' ', steps: [{ beats: 0 }] })).toEqual([
			'no title',
			'no detail',
			'nothing to hear',
			'step 1: 0 beats'
		]);
		expect(figureProblems({ ...scale, bpm: 0, steps: [{ beats: 1, notes: [12] }] })).toEqual([
			'0 bpm',
			'step 1: a note off the piano'
		]);
	});

	it('names an example by its title and any other figure by its caption', () => {
		expect([scale, triad].map(figureName)).toEqual(['C major', 'C major.']);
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

describe('describeKeyboard', () => {
	it('names the marked notes from low to high after the description, and says which is the root', () => {
		expect(describeKeyboard(triad)).toBe('An octave of keys from middle C. Marked: C, the root; E; G.');
	});

	it('says what a note is when the figure names it', () => {
		const figure = {
			...triad,
			notes: [
				{ midi: 60, name: 'C', root: true, says: 'a chord tone' },
				{ midi: 62, name: 'D', says: 'a passing tone' }
			]
		};
		expect(describeKeyboard(figure)).toBe(
			'An octave of keys from middle C. Marked: C, a chord tone; D, a passing tone.'
		);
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
