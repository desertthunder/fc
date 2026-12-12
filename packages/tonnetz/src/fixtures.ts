import type { Path } from './path';

/** D♭, A♭, E♭m, B♭m, E♭ with D♭ at the lattice's `(0, 0)`. */
export const DB_PATH: Path = [
	{ q: 0, r: 0, up: true },
	{ q: 1, r: 0, up: true },
	{ q: 2, r: -1, up: false },
	{ q: 3, r: -1, up: false },
	{ q: 2, r: 0, up: true }
];

export const DB = 1;
