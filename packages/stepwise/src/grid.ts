import { KEY_NAMES, pitchClass, type ScaleName, SCALES, stepToSemitones } from '@fc/theory';

/** Rows in the grid. Row 0 is the tonic and each row above is the next note of the scale. */
export const ROWS = 12;
export const MIN_STEPS = 4;
export const MAX_STEPS = 32;
/** Steps in one bar. A step is a sixteenth note, and the progression moves one chord per bar. */
export const BAR = 16;

/** The scales Stepwise offers, by their Strudel names, with the theory scale each one plays. */
export const STEPWISE_SCALES = {
	'minor:pentatonic': 'minorPentatonic',
	'major:pentatonic': 'majorPentatonic',
	minor: 'minor',
	major: 'major',
	dorian: 'dorian',
	phrygian: 'phrygian',
	'harmonic:minor': 'harmonicMinor'
} as const satisfies Record<string, ScaleName>;

/** A scale name as Strudel's `.scale()` reads it, such as `minor:pentatonic`. */
export type StepwiseScale = keyof typeof STEPWISE_SCALES;

/** A tonic as a pitch class, 0 (C) to 11 (B), and a scale. */
export type Key = { readonly tonic: number; readonly scale: StepwiseScale };

/**
 * A loop of 4 to 32 steps by 12 rows. `cells[step]` holds the rows that sound at that step, rising
 * and without repeats.
 */
export type Grid = { readonly key: Key; readonly steps: number; readonly cells: readonly (readonly number[])[] };

/** The MIDI note of the tonic at the bottom of the grid: C3 (48) to B3 (59). */
const LEAD_TONIC = 48;

export const isStepwiseScale = (name: string): name is StepwiseScale => Object.hasOwn(STEPWISE_SCALES, name);

/** The display name of a scale, such as "Minor pentatonic". */
export const scaleLabel = (scale: StepwiseScale): string => SCALES[STEPWISE_SCALES[scale]].name;

/**
 * The tonic as Strudel spells it, with an octave when one is given.
 *
 * @example strudelTonic(1, 3) // 'Db3'
 */
export const strudelTonic = (tonic: number, octave?: number): string =>
	KEY_NAMES[pitchClass(tonic)].replace('♭', 'b').replace('♯', '#') + (octave ?? '');

/** The MIDI note a row plays. */
export const rowMidi = (key: Key, row: number): number =>
	LEAD_TONIC + pitchClass(key.tonic) + stepToSemitones(STEPWISE_SCALES[key.scale], row);

/** Clamp a step count to 4 to 32, rounding to a whole step. */
export const clampSteps = (steps: number): number =>
	Number.isFinite(steps) ? Math.min(MAX_STEPS, Math.max(MIN_STEPS, Math.round(steps))) : BAR;

export const isRow = (row: number): boolean => Number.isInteger(row) && row >= 0 && row < ROWS;

/** An empty grid. */
export const createGrid = (key: Key, steps: number = BAR): Grid => {
	const count = clampSteps(steps);
	return { key, steps: count, cells: Array.from({ length: count }, () => []) };
};

/**
 * A grid from `[step, row]` pairs, both counted from 0. Pairs outside the grid are dropped.
 *
 * @example gridFrom(key, 16, [[0, 4], [3, 0]])
 */
export const gridFrom = (key: Key, steps: number, pairs: Iterable<readonly [number, number]>): Grid => {
	const grid = createGrid(key, steps);
	const cells = grid.cells.map(() => new Set<number>());
	for (const [step, row] of pairs) {
		if (Number.isInteger(step) && step >= 0 && step < grid.steps && isRow(row)) cells[step].add(row);
	}
	return { ...grid, cells: cells.map((set) => [...set].sort((a, b) => a - b)) };
};

/** Every lit cell as a `[step, row]` pair, by step and then by row. */
export const cellPairs = (grid: Grid): [number, number][] =>
	grid.cells.flatMap((rows, step) => rows.map((row): [number, number] => [step, row]));

export const isOn = (grid: Grid, step: number, row: number): boolean => grid.cells[step]?.includes(row) ?? false;

/** Light or clear one cell. A cell outside the grid leaves it as it is. */
export const setCell = (grid: Grid, step: number, row: number, on: boolean): Grid => {
	if (step < 0 || step >= grid.steps || !isRow(row) || isOn(grid, step, row) === on) return grid;
	const rows = on ? [...grid.cells[step], row].sort((a, b) => a - b) : grid.cells[step].filter((r) => r !== row);
	return { ...grid, cells: grid.cells.map((cell, s) => (s === step ? rows : cell)) };
};

export const toggleCell = (grid: Grid, step: number, row: number): Grid =>
	setCell(grid, step, row, !isOn(grid, step, row));

/** The same cells over a new length. Steps past the end are dropped, and new steps are empty. */
export const withSteps = (grid: Grid, steps: number): Grid => gridFrom(grid.key, steps, cellPairs(grid));

/** The same cells in another key: each row keeps its place in the scale. */
export const withKey = (grid: Grid, key: Key): Grid => ({ ...grid, key });

export const clearGrid = (grid: Grid): Grid => createGrid(grid.key, grid.steps);
