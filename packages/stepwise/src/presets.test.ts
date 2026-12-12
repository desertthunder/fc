import { describe, expect, it } from 'vitest';
import { cellPairs, type Key, ROWS } from './grid';
import { DENSITIES, randomGrid } from './presets';

const key: Key = { tonic: 9, scale: 'minor:pentatonic' };

/** A repeatable stand-in for Math.random. */
const seeded = (seed: number) => () => {
	seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
	return seed / 2_147_483_648;
};

const notesPerBar = (density: (typeof DENSITIES)[number]) => {
	let total = 0;
	for (let seed = 1; seed <= 200; seed++) total += cellPairs(randomGrid(key, 16, density, seeded(seed))).length;
	return total / 200;
};

describe('randomGrid', () => {
	it('repeats for the same random source', () => {
		expect(randomGrid(key, 32, 'balanced', seeded(7))).toEqual(randomGrid(key, 32, 'balanced', seeded(7)));
	});

	it('stays inside the grid', () => {
		for (const density of DENSITIES) {
			for (let seed = 1; seed <= 50; seed++) {
				const grid = randomGrid(key, 20, density, seeded(seed));
				expect(grid.steps).toBe(20);
				for (const [step, row] of cellPairs(grid)) {
					expect(step).toBeLessThan(20);
					expect(row).toBeGreaterThanOrEqual(0);
					expect(row).toBeLessThan(ROWS);
				}
			}
		}
	});

	it('writes more notes as the density rises', () => {
		const sparse = notesPerBar('sparse');
		const balanced = notesPerBar('balanced');
		const dense = notesPerBar('dense');
		expect(sparse).toBeLessThan(balanced);
		expect(balanced).toBeLessThan(dense);
	});

	it('fills every bar of a long grid', () => {
		const grid = randomGrid(key, 32, 'sparse', seeded(3));
		expect(grid.cells.slice(0, 16).flat().length).toBeGreaterThan(0);
		expect(grid.cells.slice(16).flat().length).toBeGreaterThan(0);
	});
});
