/** A cell of a step grid, both counted from 0. Row 0 is the bottom row. */
export type GridCell = { readonly step: number; readonly row: number };

/** The size of a step grid. */
export type GridSize = { readonly steps: number; readonly rows: number };

const clamp = (value: number, max: number) => Math.min(max - 1, Math.max(0, value));

/**
 * Where a key moves the cursor, or null when the key does not move it. The cursor stops at the
 * edges: it never wraps and never leaves the grid. Up is a higher row.
 */
export const moveCursor = (cursor: GridCell, key: string, size: GridSize): GridCell | null => {
	const { step, row } = cursor;
	switch (key) {
		case 'ArrowLeft': {
			return { step: clamp(step - 1, size.steps), row };
		}
		case 'ArrowRight': {
			return { step: clamp(step + 1, size.steps), row };
		}
		case 'ArrowUp': {
			return { step, row: clamp(row + 1, size.rows) };
		}
		case 'ArrowDown': {
			return { step, row: clamp(row - 1, size.rows) };
		}
		case 'Home': {
			return { step: 0, row };
		}
		case 'End': {
			return { step: size.steps - 1, row };
		}
		default: {
			return null;
		}
	}
};

/** A cell kept inside the grid, for when the grid shrinks under the cursor. */
export const clampCell = (cell: GridCell, size: GridSize): GridCell => ({
	step: clamp(cell.step, size.steps),
	row: clamp(cell.row, size.rows)
});

/**
 * What a screen reader hears for a cell.
 *
 * @example describeCell({ step: 4, row: 7 }, 'A4', true) // 'step 5, row 8, A4, on'
 */
export const describeCell = (cell: GridCell, name: string | undefined, on: boolean): string =>
	[`step ${cell.step + 1}`, `row ${cell.row + 1}`, name, on ? 'on' : 'off'].filter(Boolean).join(', ');
