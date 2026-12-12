import { describe, expect, it } from 'vitest';
import { chordSymbol } from './chords';
import {
	type LatticeTriangle,
	latticePitchClass,
	latticeTriad,
	neighbor,
	NEIGHBOR_MOVES,
	neighborMove,
	triangleNodes
} from './lattice';
import { KEY_NAMES, pitchClass } from './notes';
import { voiceProgression } from './voicing';

const span = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const triangles: LatticeTriangle[] = span.flatMap((q) =>
	span.flatMap((r) => [true, false].map((up) => ({ q, r, up })))
);
const symbol = (t: LatticeTriangle, origin = 0) => chordSymbol(latticeTriad(t, origin), KEY_NAMES);
const sorted = (pcs: readonly number[]) => [...pcs].sort((a, b) => a - b);
const shared = (a: LatticeTriangle, b: LatticeTriangle) => {
	const other = latticeTriad(b).pitchClasses;
	return latticeTriad(a).pitchClasses.filter((pc) => other.includes(pc)).length;
};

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

describe('neighbor', () => {
	it('gives each triangle exactly three neighbors that share two notes', () => {
		for (const t of triangles) {
			const sharingTwo = triangles.filter((other) => other !== t && shared(t, other) === 2);
			const across = NEIGHBOR_MOVES.map((move) => neighbor(t, move));
			// Over a wide enough patch the same triad repeats, so compare triads, not positions.
			const triadKey = (x: LatticeTriangle) => `${latticeTriad(x).root}${latticeTriad(x).quality}`;
			expect(new Set(sharingTwo.map(triadKey))).toEqual(new Set(across.map(triadKey)));
			expect(new Set(across.map(triadKey)).size).toBe(3);
			for (const other of across) {
				expect(shared(t, other)).toBe(2);
				expect(other.up).toBe(!t.up);
			}
		}
	});

	it('names the moves from C as Cm, Am and Em', () => {
		const c = { q: 0, r: 0, up: true };
		expect(symbol(neighbor(c, 'parallel'))).toBe('Cm');
		expect(symbol(neighbor(c, 'relative'))).toBe('Am');
		expect(symbol(neighbor(c, 'leadingTone'))).toBe('Em');
	});

	it('undoes itself', () => {
		for (const t of triangles) {
			for (const move of NEIGHBOR_MOVES) expect(neighbor(neighbor(t, move), move)).toEqual(t);
		}
	});

	it('is named back by neighborMove', () => {
		for (const t of triangles) {
			for (const move of NEIGHBOR_MOVES) {
				expect(neighborMove(latticeTriad(t), latticeTriad(neighbor(t, move)))).toBe(move);
			}
		}
	});
});

describe('neighborMove', () => {
	it('is null for triads that do not share an edge', () => {
		const c = latticeTriad({ q: 0, r: 0, up: true });
		expect(neighborMove(c, c)).toBeNull();
		expect(neighborMove(c, latticeTriad({ q: 1, r: 0, up: true }))).toBeNull();
		expect(neighborMove(c, latticeTriad({ q: 1, r: 0, up: false }))).toBeNull();
	});
});

describe('voiceProgression on the lattice', () => {
	it('voices D♭, A♭, E♭m, B♭m, E♭ with no voice moving more than a fourth', () => {
		const db = { q: 0, r: 0, up: true };
		const path = [
			db,
			{ q: 1, r: 0, up: true },
			{ q: 2, r: -1, up: false },
			{ q: 3, r: -1, up: false },
			{ q: 2, r: 0, up: true }
		];
		expect(path.map((t) => symbol(t, 1))).toEqual(['D♭', 'A♭', 'E♭m', 'B♭m', 'E♭']);

		const voiced = voiceProgression(path.map((t) => latticeTriad(t, 1)));
		for (const [i, chord] of voiced.entries()) {
			expect(chord).toHaveLength(3);
			if (i === 0) continue;
			for (const [voice, note] of chord.entries()) expect(Math.abs(note - voiced[i - 1][voice])).toBeLessThanOrEqual(5);
		}
	});
});
