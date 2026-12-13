import {
	latticeTriad,
	type LatticePoint,
	type LatticeTriangle,
	type NeighborMove,
	neighbor,
	type NoteNames,
	type Triad,
	triangleNodes
} from '@fc/theory';

/**
 * The part of the lattice a `Lattice` draws: `rows` rows of nodes counted from the bottom, with `columns` nodes in
 * each even row and one fewer in each odd row, which sits half a step to the right. The bottom left node is
 * `(0, 0)`.
 */
export type LatticeGrid = { columns: number; rows: number };

export type Arrow = 'up' | 'down' | 'left' | 'right';

/**
 * The neighbor across each side of a triangle. A triangle that points up has its flat side at the bottom, so up
 * leads nowhere; one that points down has nothing below it.
 */
const ARROW_MOVES: Readonly<Record<'up' | 'down', Readonly<Record<Arrow, NeighborMove | null>>>> = {
	up: { up: null, down: 'parallel', left: 'relative', right: 'leadingTone' },
	down: { up: 'parallel', down: null, left: 'leadingTone', right: 'relative' }
};

const QUALITY_NAMES = { '': 'major', m: 'minor' } as const;

/** The column a node is drawn in. */
const column = ({ q, r }: LatticePoint) => q + Math.floor(r / 2);

/** Whether the grid draws a node. */
export const inGrid = (grid: LatticeGrid, point: LatticePoint): boolean =>
	point.r >= 0 && point.r < grid.rows && column(point) >= 0 && column(point) < grid.columns - (point.r % 2);

/** Every node the grid draws, bottom row first, left to right. */
export const gridNodes = (grid: LatticeGrid): LatticePoint[] =>
	Array.from({ length: grid.rows }, (_, r) =>
		Array.from({ length: grid.columns - (r % 2) }, (_, c) => ({ q: c - Math.floor(r / 2), r }))
	).flat();

/** Whether all three nodes of a triangle are in the grid. */
export const triangleInGrid = (grid: LatticeGrid, triangle: LatticeTriangle): boolean =>
	triangleNodes(triangle).every((point) => inGrid(grid, point));

/** Every triangle whose three nodes are in the grid, bottom row first, left to right. */
export const gridTriangles = (grid: LatticeGrid): LatticeTriangle[] =>
	Array.from({ length: Math.max(0, grid.rows - 1) }, (_, r) =>
		Array.from({ length: grid.columns + 1 }, (_, c) => {
			const q = c - Math.floor(r / 2) - 1;
			return [
				{ q, r, up: true },
				{ q, r, up: false }
			];
		}).flat()
	)
		.flat()
		.filter((triangle) => triangleInGrid(grid, triangle));

/**
 * Where a node is drawn, in steps between nodes: `x` to the right from the bottom left node and `y` down from the
 * top row.
 */
export const nodePosition = (grid: LatticeGrid, { q, r }: LatticePoint): { x: number; y: number } => ({
	x: q + r / 2,
	y: ((grid.rows - 1 - r) * Math.sqrt(3)) / 2
});

/** The triangle an arrow key moves to, or `null` when that side has no neighbor or the neighbor is off the grid. */
export const arrowTarget = (grid: LatticeGrid, from: LatticeTriangle, arrow: Arrow): LatticeTriangle | null => {
	const move = ARROW_MOVES[from.up ? 'up' : 'down'][arrow];
	if (!move) return null;
	const target = neighbor(from, move);
	return triangleInGrid(grid, target) ? target : null;
};

export const sameTriangle = (a: LatticeTriangle | null | undefined, b: LatticeTriangle | null | undefined): boolean =>
	!!a && !!b && a.q === b.q && a.r === b.r && a.up === b.up;

/** A key for a triangle, for keyed lists and lookups. */
export const triangleKey = ({ q, r, up }: LatticeTriangle): string => `${q},${r},${up ? 'up' : 'down'}`;

/** A note name as a screen reader should say it: "D flat", not "D music flat sign". */
export const spokenNote = (name: string): string => name.replace('♭', ' flat').replace('♯', ' sharp');

/** A triad's name as written on the lattice, such as "D♭" or "Am". */
export const writtenChord = (triad: Pick<Triad, 'root' | 'quality'>, names: NoteNames): string =>
	names[triad.root] + triad.quality;

/** A triad's name as said, such as "D flat major". */
export const spokenChord = (triad: Pick<Triad, 'root' | 'quality'>, names: NoteNames): string =>
	`${spokenNote(names[triad.root])} ${QUALITY_NAMES[triad.quality]}`;

/**
 * What is announced when the cursor moves from one chord to another, such as "A minor, shares two notes with C
 * major".
 */
export const moveAnnouncement = (from: LatticeTriangle, to: LatticeTriangle, names: NoteNames, origin = 0): string => {
	const before = latticeTriad(from, origin);
	const after = latticeTriad(to, origin);
	const shared = after.pitchClasses.filter((pc) => before.pitchClasses.includes(pc)).length;
	const count = ['no notes', 'one note', 'two notes', 'all three notes'][shared];
	return `${spokenChord(after, names)}, shares ${count} with ${spokenChord(before, names)}`;
};

/** Announced when an arrow points at a side with no neighbor. */
export const NO_CHORD_THAT_WAY = 'No chord that way';
