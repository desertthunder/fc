import { BAR, createGrid, type Grid, gridFrom, type Key, ROWS } from './grid';
import { readPatternCode } from './pattern-code';

export const DENSITIES = ['sparse', 'balanced', 'dense'] as const;
export type Density = (typeof DENSITIES)[number];

/** A grid to start from, with the echo it sounds best with. */
export type Preset = { readonly echo: number; readonly pattern: string };

/** Owais's three grids, written as pattern codes. */
export const PRESETS: Readonly<Record<Density, Preset>> = {
	sparse: { echo: 62, pattern: '16|1:5 4:1 6:11 9:1 11:7 15:3' },
	balanced: { echo: 45, pattern: '16|1:11 1:12 4:6 6:6 7:5 8:4 10:7 12:5 13:6 15:5 16:4 16:9' },
	dense: {
		echo: 80,
		pattern: '16|1:5 1:8 4:1 4:3 5:7 6:8 7:1 7:9 8:8 9:1 10:1 10:4 12:3 13:5 13:7 14:8 15:4 15:7 16:3'
	}
};

/** A preset's grid in `key`. */
export const presetGrid = (density: Density, key: Key): Grid =>
	readPatternCode(PRESETS[density].pattern, key) ?? createGrid(key);

/** Step positions within a bar that Random builds its melodies on. */
const RHYTHMS = [
	[0, 3, 6, 8, 11, 14],
	[0, 3, 6, 10, 12, 14],
	[0, 2, 3, 6, 8, 11, 14],
	[0, 3, 4, 6, 10, 11, 14],
	[0, 3, 6, 9, 12, 14, 15],
	[2, 3, 6, 8, 11, 12, 14]
] as const;

/** A source of numbers from 0 up to 1, such as `Math.random`. */
export type Random = () => number;

const pick = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)];
const clampRow = (row: number) => Math.min(ROWS - 1, Math.max(0, row));

const rhythmFor = (density: Density, random: Random): readonly number[] => {
	const rhythm = pick(RHYTHMS, random);
	if (density === 'sparse') return rhythm.filter((_, k) => k % 2 === 0);
	if (density === 'dense') return [...new Set([...rhythm, ...pick(RHYTHMS, random), 15])].sort((a, b) => a - b);
	return rhythm;
};

/**
 * A new melody of the given density: a rhythm per bar from a fixed set, a line that walks the rows
 * by small leaps, and a harmony note on the first hit of each bar and on some others.
 */
export const randomGrid = (key: Key, steps: number, density: Density, random: Random = Math.random): Grid => {
	const empty = createGrid(key, steps);
	const harmony = density === 'dense' ? 0.34 : density === 'sparse' ? 0.1 : 0.22;
	const leaps = density === 'dense' ? [-2, -1, -1, 1, 1, 2, 3] : [-3, -2, -1, 1, 2, 2, 3];
	const pairs: [number, number][] = [];
	let row = 3 + Math.floor(random() * 5);
	for (let bar = 0; bar * BAR < empty.steps; bar++) {
		const hits = rhythmFor(density, random)
			.map((step) => step + bar * BAR)
			.filter((step) => step < empty.steps);
		hits.forEach((step, k) => {
			row = clampRow(row + pick(leaps, random));
			pairs.push([step, row]);
			if (k === 0 || random() < harmony) pairs.push([step, clampRow(row + pick([2, 3, -3], random))]);
		});
	}
	return gridFrom(key, empty.steps, pairs);
};
