import { describe, expect, it } from 'vitest';
import {
	cellPairs,
	clearGrid,
	createGrid,
	gridFrom,
	type Key,
	MAX_STEPS,
	MIN_STEPS,
	rowMidi,
	ROWS,
	scaleLabel,
	setCell,
	STEPWISE_SCALES,
	type StepwiseScale,
	strudelTonic,
	toggleCell,
	withKey,
	withSteps
} from './grid';

const aMinorPentatonic: Key = { tonic: 9, scale: 'minor:pentatonic' };
const dFlatMajor: Key = { tonic: 1, scale: 'major' };

describe('rowMidi', () => {
	it('puts row 0 on the tonic in octave 3, as the artifact did with A3', () => {
		expect(rowMidi(aMinorPentatonic, 0)).toBe(57);
		expect(rowMidi(dFlatMajor, 0)).toBe(49);
	});

	it('climbs A minor pentatonic over two octaves and a bit', () => {
		const rows = Array.from({ length: ROWS }, (_, row) => rowMidi(aMinorPentatonic, row));
		expect(rows).toEqual([57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]);
	});

	it('lands every row of D♭ major on a D♭ major note', () => {
		const dFlatMajorClasses = [1, 3, 5, 6, 8, 10, 0];
		const rows = Array.from({ length: ROWS }, (_, row) => rowMidi(dFlatMajor, row));
		expect(rows.map((midi) => midi % 12)).toEqual([...dFlatMajorClasses, ...dFlatMajorClasses.slice(0, 5)]);
		expect(rows.slice(0, 8)).toEqual([49, 51, 53, 54, 56, 58, 60, 61]);
	});

	it('rises with every row in every scale', () => {
		for (const scale of Object.keys(STEPWISE_SCALES) as StepwiseScale[]) {
			const rows = Array.from({ length: ROWS }, (_, row) => rowMidi({ tonic: 0, scale }, row));
			expect(
				rows.every((midi, i) => i === 0 || midi > rows[i - 1]),
				scale
			).toBe(true);
		}
	});
});

describe('names', () => {
	it('spells tonics as Strudel reads them', () => {
		expect(strudelTonic(1, 3)).toBe('Db3');
		expect(strudelTonic(6)).toBe('F#');
		expect(strudelTonic(9, 4)).toBe('A4');
	});

	it('labels scales from the theory package', () => {
		expect(scaleLabel('minor:pentatonic')).toBe('Minor pentatonic');
	});
});

describe('grid', () => {
	it('clamps the step count to 4 to 32', () => {
		expect(createGrid(aMinorPentatonic, 1).steps).toBe(MIN_STEPS);
		expect(createGrid(aMinorPentatonic, 99).steps).toBe(MAX_STEPS);
		expect(createGrid(aMinorPentatonic, 7.6).steps).toBe(8);
		expect(createGrid(aMinorPentatonic, Number.NaN).steps).toBe(16);
	});

	it('keeps cells rising and without repeats, and drops cells outside the grid', () => {
		const grid = gridFrom(aMinorPentatonic, 8, [
			[0, 5],
			[0, 2],
			[0, 5],
			[8, 1],
			[3, ROWS],
			[-1, 0],
			[2, 0.5]
		]);
		expect(grid.cells[0]).toEqual([2, 5]);
		expect(cellPairs(grid)).toEqual([
			[0, 2],
			[0, 5]
		]);
	});

	it('lights, clears and toggles one cell without changing the grid it came from', () => {
		const empty = createGrid(aMinorPentatonic, 4);
		const lit = toggleCell(empty, 2, 7);
		expect(empty.cells[2]).toEqual([]);
		expect(lit.cells[2]).toEqual([7]);
		expect(setCell(lit, 2, 7, true)).toBe(lit);
		expect(toggleCell(lit, 2, 7).cells[2]).toEqual([]);
		expect(setCell(lit, 4, 0, true)).toBe(lit);
	});

	it('keeps the cells that fit when the length changes', () => {
		const grid = gridFrom(aMinorPentatonic, 16, [
			[1, 1],
			[12, 3]
		]);
		expect(cellPairs(withSteps(grid, 8))).toEqual([[1, 1]]);
		expect(withSteps(grid, 32).cells[12]).toEqual([3]);
	});

	it('keeps each row in place when the key changes', () => {
		const grid = gridFrom(aMinorPentatonic, 16, [[0, 4]]);
		expect(withKey(grid, dFlatMajor).cells).toEqual(grid.cells);
		expect(clearGrid(grid).cells.flat()).toEqual([]);
	});
});
