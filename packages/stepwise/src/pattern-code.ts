import { BAR, cellPairs, clampSteps, type Grid, gridFrom, type Key } from './grid';

/**
 * Write a grid as a pattern code: the step count, a bar, then a `column:row` pair for each lit
 * cell, both counted from 1 as the grid labels them. The key is not part of it.
 *
 * @example writePatternCode(grid) // '16|1:5 4:1 6:11'
 */
export const writePatternCode = (grid: Grid): string =>
	`${grid.steps}|${cellPairs(grid)
		.map(([step, row]) => `${step + 1}:${row + 1}`)
		.join(' ')}`;

/**
 * Read a pattern code back into a grid in `key`. Spaces are free, and pairs outside the grid are
 * dropped. Without the leading step count the grid keeps `steps`.
 *
 * @returns `undefined` when the text holds neither a step count nor a pair.
 */
export const readPatternCode = (text: string, key: Key, steps: number = BAR): Grid | undefined => {
	const head = /^\s*(\d+)\s*\|([\s\S]*)$/.exec(text);
	const body = head ? head[2] : text;
	const pairs = [...body.matchAll(/(\d+)\s*:\s*(\d+)/g)].map(([, step, row]): [number, number] => [
		Number(step) - 1,
		Number(row) - 1
	]);
	if (!head && pairs.length === 0) return undefined;
	return gridFrom(key, head ? clampSteps(Number(head[1])) : steps, pairs);
};
