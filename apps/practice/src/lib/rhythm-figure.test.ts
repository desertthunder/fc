import { describe, expect, it } from 'vitest';
import { figureProblems } from './figures';
import type { RhythmFigure } from './concepts/content';
import {
	barGroups,
	barRows,
	countWords,
	describeRhythm,
	formatBeats,
	stepCount,
	valueBeats,
	valueName
} from './rhythm-figure';

const tresillo: RhythmFigure = {
	kind: 'rhythm',
	bars: ['>... ..x. .... x...'],
	caption: 'The tresillo.',
	description: 'The tresillo in sixteenths'
};

describe('counts', () => {
	it('says 1 e and a for sixteenths and 1 trip let for triplets', () => {
		expect([0, 1, 2, 3, 4].map((step) => stepCount(step, 4))).toEqual(['1', '1 e', '1 and', '1 a', '2']);
		expect([0, 1, 2, 3].map((step) => stepCount(step, 3))).toEqual(['1', '1 trip', '1 let', '2']);
		expect(countWords(4)).toEqual(['e', 'and', 'a']);
		expect(countWords(3)).toEqual(['trip', 'let']);
		expect(countWords(1)).toEqual([]);
	});
});

describe('barGroups', () => {
	it('splits 5/4 into 3+2 by default, or 2+3 when asked, counting on across groups', () => {
		const five: RhythmFigure = { ...tresillo, meter: '5/4', split: 2, bars: ['x.x.x.x.x.'] };
		expect(
			barGroups(five, five.bars![0]).map(({ firstBeat, beats, steps }) => [firstBeat, beats, steps.length])
		).toEqual([
			[1, 3, 6],
			[4, 2, 4]
		]);
		expect(barGroups({ ...five, groups: [2, 3] }, five.bars![0]).map((group) => group.firstBeat)).toEqual([1, 3]);
	});

	it('counts the eighths in 6/8 and 7/8', () => {
		const seven: RhythmFigure = { ...tresillo, meter: '7/8', bars: ['x.xx.x.'] };
		expect(barGroups(seven, seven.bars![0]).map((group) => group.steps.length)).toEqual([2, 2, 3]);
		expect(figureProblems({ ...seven, meter: '6/8', bars: ['x..x..'] })).toEqual([]);
	});
});

describe('barRows', () => {
	const sixteenths = barGroups(tresillo, tresillo.bars![0]);

	it('keeps a bar on one row when it fits and cuts it on a beat when it does not', () => {
		expect(barRows(sixteenths, 4, 21).map((row) => row.map((run) => run.steps.length))).toEqual([[16]]);
		expect(barRows(sixteenths, 4, 11).map((row) => row.map((run) => [run.firstBeat, run.steps.length]))).toEqual([
			[[1, 8]],
			[[3, 8]]
		]);
	});

	it('keeps groups whole on a row while they fit', () => {
		const five: RhythmFigure = { ...tresillo, meter: '5/4', split: 2, bars: ['x.x.x.x.x.'] };
		const groups = barGroups(five, five.bars![0]);
		expect(barRows(groups, 2, 11).map((row) => row.map((run) => run.beats))).toEqual([[3, 2]]);
		expect(barRows(groups, 2, 7).map((row) => row.map((run) => run.beats))).toEqual([[3], [2]]);
	});
});

describe('describeRhythm', () => {
	it('reads each bar as counts, with accents and empty bars', () => {
		expect(describeRhythm({ ...tresillo, bars: [...tresillo.bars!, '.... .... .... ....'] })).toBe(
			'The tresillo in sixteenths. 4/4 in sixteenth notes. Bar 1: 1 accented, 2 and, 4. Bar 2: rest.'
		);
	});

	it('names the grouping and the triplets', () => {
		expect(describeRhythm({ ...tresillo, meter: '5/4', split: 1, groups: [2, 3], bars: ['x.x.x'] })).toBe(
			'The tresillo in sixteenths. 5/4 in quarter notes, grouped 2 plus 3. Bar 1: 1, 3, 5.'
		);
		expect(describeRhythm({ ...tresillo, meter: '3/4', split: 3, bars: ['x.x x.x x..'] })).toContain(
			'3/4 in triplets. Bar 1: 1, 1 let, 2, 2 let, 3.'
		);
	});

	it('reads two hands bar by bar, with where they land together', () => {
		expect(describeRhythm({ ...tresillo, split: 3, bars: ['x...x...x...'], left: ['x.....x.....'] })).toContain(
			'Bar 1, right hand: 1, 2 trip, 3 let. Left hand: 1, 3. Together: 1.'
		);
	});
});

describe('note values', () => {
	it('gives each value its name and length in beats', () => {
		expect([valueName({ value: 'whole' }), formatBeats(valueBeats({ value: 'whole' }))]).toEqual([
			'whole note',
			'4 beats'
		]);
		expect(formatBeats(valueBeats({ value: 'quarter' }))).toBe('1 beat');
		expect(formatBeats(valueBeats({ value: 'sixteenth', rest: true }))).toBe('¼ beat');
		expect([
			valueName({ value: 'half', dotted: true }),
			formatBeats(valueBeats({ value: 'half', dotted: true }))
		]).toEqual(['dotted half note', '3 beats']);
		expect(formatBeats(valueBeats({ value: 'eighth', dotted: true }))).toBe('¾ beat');
		expect(formatBeats(valueBeats({ value: 'sixteenth', dotted: true }))).toBe('⅜ beat');
		expect(valueName({ value: 'eighth', rest: true })).toBe('eighth rest');
	});

	it('adds a tied note to the one before it', () => {
		const tied = { value: 'quarter', tiedTo: { value: 'eighth' } } as const;
		expect([valueName(tied), formatBeats(valueBeats(tied))]).toEqual([
			'quarter note tied to an eighth note',
			'1½ beats'
		]);
	});
});

describe('rhythmProblems', () => {
	it('accepts a figure of bars, of values or of both', () => {
		expect(figureProblems(tresillo)).toEqual([]);
		expect(figureProblems({ ...tresillo, bars: undefined, values: [{ value: 'half' }] })).toEqual([]);
	});

	it('finds bars that do not fit the meter, bad groups and splits, and tied rests', () => {
		expect(
			figureProblems({
				...tresillo,
				meter: '5/4',
				groups: [2, 2],
				bars: ['x..o'],
				values: [{ value: 'half', rest: true, tiedTo: { value: 'quarter' } }]
			})
		).toEqual([
			'groups 2+2 in 5/4',
			'bar 1: 4 steps, not 20',
			'bar 1: a step that is not x, > or .',
			'half rest tied to a quarter note: a rest is never tied'
		]);
		expect(figureProblems({ ...tresillo, left: ['x...', 'x... x... x... x...'] })).toEqual([
			'2 left-hand bars for 1 bars',
			'left-hand bar 1: 4 steps, not 16'
		]);
		expect(figureProblems({ ...tresillo, meter: '6/8', split: 4, bars: [] })).toEqual([
			'no bars and no note values',
			'4 steps a beat in 6/8'
		]);
	});
});
