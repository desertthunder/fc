import { describe, expect, it } from 'vitest';
import { latticeTriad, NOTE_NAMES_FLAT, NOTE_NAMES_SHARP } from '@fc/theory';
import {
	arrowTarget,
	gridNodes,
	gridTriangles,
	inGrid,
	moveAnnouncement,
	nodePosition,
	spokenChord,
	writtenChord
} from './lattice';

const grid = { columns: 4, rows: 3 };
const C = { q: 1, r: 1, up: true };

describe('gridNodes', () => {
	it('puts one node fewer in each odd row', () => {
		expect(gridNodes(grid)).toHaveLength(4 + 3 + 4);
	});

	it('keeps each row in a rectangle by shifting q back every second row', () => {
		const lefts = [0, 1, 2].map((r) => gridNodes(grid).find((node) => node.r === r));
		expect(lefts.map((node) => nodePosition(grid, node!).x)).toEqual([0, 0.5, 0]);
	});

	it('draws the top row at y 0', () => {
		expect(nodePosition(grid, { q: -1, r: 2 }).y).toBe(0);
		expect(nodePosition(grid, { q: 0, r: 0 }).y).toBeCloseTo(Math.sqrt(3));
	});
});

describe('gridTriangles', () => {
	it('keeps only triangles whose three nodes are drawn', () => {
		const triangles = gridTriangles(grid);
		expect(triangles).toHaveLength(10);
		for (const { q, r, up } of triangles) {
			const nodes = up
				? [
						{ q, r },
						{ q: q + 1, r },
						{ q, r: r + 1 }
					]
				: [
						{ q: q + 1, r },
						{ q, r: r + 1 },
						{ q: q + 1, r: r + 1 }
					];
			expect(nodes.every((node) => inGrid(grid, node))).toBe(true);
		}
	});
});

describe('arrowTarget', () => {
	it('moves from a major chord to its relative on the left, parallel below and leading tone on the right', () => {
		const name = (arrow: 'left' | 'down' | 'right') =>
			writtenChord(latticeTriad(arrowTarget(grid, C, arrow)!, 1), NOTE_NAMES_SHARP);
		expect(writtenChord(latticeTriad(C, 1), NOTE_NAMES_SHARP)).toBe('C');
		expect([name('left'), name('down'), name('right')]).toEqual(['Am', 'Cm', 'Em']);
	});

	it('finds no chord above a triangle that points up, or below one that points down', () => {
		expect(arrowTarget(grid, C, 'up')).toBeNull();
		expect(arrowTarget(grid, { q: 1, r: 0, up: false }, 'down')).toBeNull();
	});

	it('comes back the way it went', () => {
		for (const [there, back] of [
			['left', 'right'],
			['down', 'up'],
			['right', 'left']
		] as const) {
			expect(arrowTarget(grid, arrowTarget(grid, C, there)!, back)).toEqual(C);
		}
	});

	it('finds no chord off the edge of the grid', () => {
		expect(arrowTarget(grid, { q: 0, r: 0, up: true }, 'left')).toBeNull();
		expect(arrowTarget(grid, { q: 0, r: 0, up: true }, 'down')).toBeNull();
	});
});

describe('announcements', () => {
	it('says flats and sharps as words', () => {
		expect(spokenChord({ root: 1, quality: '' }, NOTE_NAMES_FLAT)).toBe('D flat major');
		expect(spokenChord({ root: 6, quality: 'm' }, NOTE_NAMES_SHARP)).toBe('F sharp minor');
	});

	it('names both chords and the notes they share', () => {
		const Am = arrowTarget(grid, C, 'left')!;
		expect(moveAnnouncement(C, Am, NOTE_NAMES_SHARP, 1)).toBe('A minor, shares two notes with C major');
	});
});
