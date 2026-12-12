import { describe, expect, it } from 'vitest';
import { chordSymbol } from './chords';
import { type LatticeTriangle, latticePitchClass, latticeTriad, triangleNodes } from './lattice';
import { KEY_NAMES, pitchClass } from './notes';

const span = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const triangles: LatticeTriangle[] = span.flatMap((q) =>
	span.flatMap((r) => [true, false].map((up) => ({ q, r, up })))
);
const symbol = (t: LatticeTriangle, origin = 0) => chordSymbol(latticeTriad(t, origin), KEY_NAMES);
const sorted = (pcs: readonly number[]) => [...pcs].sort((a, b) => a - b);
describe('latticePitchClass', () => {
	it('goes up a fifth to the right, a major third up and right, and a minor third down and right', () => {
		expect(latticePitchClass({ q: 0, r: 0 })).toBe(0);
		expect(latticePitchClass({ q: 1, r: 0 })).toBe(7);
		expect(latticePitchClass({ q: 0, r: 1 })).toBe(4);
		expect(latticePitchClass({ q: 1, r: -1 })).toBe(3);
	});

	it('starts from the origin it is given', () => {
		expect(latticePitchClass({ q: 0, r: 0 }, 1)).toBe(1);
		expect(latticePitchClass({ q: -1, r: 0 }, 1)).toBe(6);
	});
});

describe('latticeTriad', () => {
	it('makes every triangle that points up a major triad and every one that points down minor', () => {
		for (const t of triangles) {
			const { root, quality, pitchClasses } = latticeTriad(t);
			expect(quality).toBe(t.up ? '' : 'm');
			expect(pitchClasses).toEqual([root, pitchClass(root + (t.up ? 4 : 3)), pitchClass(root + 7)]);
		}
	});

	it('holds the notes of its own three nodes', () => {
		for (const t of triangles) {
			const nodes = triangleNodes(t).map((point) => latticePitchClass(point));
			expect(sorted(nodes)).toEqual(sorted(latticeTriad(t).pitchClasses));
		}
	});

	it('names the triangles around C', () => {
		expect(symbol({ q: 0, r: 0, up: true })).toBe('C');
		expect(symbol({ q: 0, r: 0, up: false })).toBe('Em');
		expect(symbol({ q: -1, r: 0, up: false })).toBe('Am');
		expect(symbol({ q: 0, r: -1, up: false })).toBe('Cm');
		expect(symbol({ q: 0, r: 0, up: true }, 1)).toBe('D♭');
	});
});
