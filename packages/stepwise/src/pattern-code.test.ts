import { describe, expect, it } from 'vitest';
import { cellPairs, createGrid, type Key } from './grid';
import { readPatternCode, writePatternCode } from './pattern-code';
import { DENSITIES, PRESETS, presetGrid, randomGrid } from './presets';

const key: Key = { tonic: 9, scale: 'minor:pentatonic' };

describe('pattern code', () => {
	it('reads back the grid it was written from, for every preset', () => {
		for (const density of DENSITIES) {
			const grid = presetGrid(density, key);
			expect(writePatternCode(grid), density).toBe(PRESETS[density].pattern);
			expect(readPatternCode(writePatternCode(grid), key), density).toEqual(grid);
		}
	});

	it('reads back random grids of every length', () => {
		for (let steps = 4; steps <= 32; steps++) {
			const grid = randomGrid(key, steps, 'dense');
			expect(readPatternCode(writePatternCode(grid), key)).toEqual(grid);
		}
	});

	it('writes an empty grid as its length alone, and reads it back', () => {
		const empty = createGrid(key, 12);
		expect(writePatternCode(empty)).toBe('12|');
		expect(readPatternCode('12|', key)).toEqual(empty);
	});

	it('takes loose spacing and drops pairs outside the grid', () => {
		const grid = readPatternCode(' 8 | 1 : 2   8:12 9:1 3:13 0:1', key);
		expect(grid?.steps).toBe(8);
		expect(cellPairs(grid!)).toEqual([
			[0, 1],
			[7, 11]
		]);
	});

	it('keeps the given length when the code has none', () => {
		expect(readPatternCode('1:1 20:2', key, 24)?.steps).toBe(24);
	});

	it('reads nothing from text with no length and no pair', () => {
		expect(readPatternCode('hello', key)).toBeUndefined();
		expect(readPatternCode('', key)).toBeUndefined();
	});
});
