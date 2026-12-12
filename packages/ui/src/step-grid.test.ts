import { describe, expect, it } from 'vitest';
import { clampCell, describeCell, moveCursor } from './step-grid';

const size = { steps: 16, rows: 12 };

describe('moveCursor', () => {
	it('moves one cell per arrow, with up as a higher row', () => {
		const from = { step: 4, row: 7 };
		expect(moveCursor(from, 'ArrowLeft', size)).toEqual({ step: 3, row: 7 });
		expect(moveCursor(from, 'ArrowRight', size)).toEqual({ step: 5, row: 7 });
		expect(moveCursor(from, 'ArrowUp', size)).toEqual({ step: 4, row: 8 });
		expect(moveCursor(from, 'ArrowDown', size)).toEqual({ step: 4, row: 6 });
	});

	it('stops at every edge', () => {
		expect(moveCursor({ step: 0, row: 0 }, 'ArrowLeft', size)).toEqual({ step: 0, row: 0 });
		expect(moveCursor({ step: 0, row: 0 }, 'ArrowDown', size)).toEqual({ step: 0, row: 0 });
		expect(moveCursor({ step: 15, row: 11 }, 'ArrowRight', size)).toEqual({ step: 15, row: 11 });
		expect(moveCursor({ step: 15, row: 11 }, 'ArrowUp', size)).toEqual({ step: 15, row: 11 });
	});

	it('jumps to the first and last step with Home and End', () => {
		expect(moveCursor({ step: 6, row: 2 }, 'Home', size)).toEqual({ step: 0, row: 2 });
		expect(moveCursor({ step: 6, row: 2 }, 'End', { steps: 32, rows: 12 })).toEqual({ step: 31, row: 2 });
	});

	it('ignores keys that do not move, so Tab leaves the grid', () => {
		for (const key of ['Tab', ' ', 'Enter', 'a', 'PageUp']) {
			expect(moveCursor({ step: 1, row: 1 }, key, size)).toBeNull();
		}
	});
});

describe('clampCell', () => {
	it('pulls the cursor back in when the grid shrinks', () => {
		expect(clampCell({ step: 30, row: 3 }, size)).toEqual({ step: 15, row: 3 });
		expect(clampCell({ step: -1, row: 12 }, size)).toEqual({ step: 0, row: 11 });
	});
});

describe('describeCell', () => {
	it('counts steps and rows from 1 and names the note', () => {
		expect(describeCell({ step: 4, row: 7 }, 'A4', true)).toBe('step 5, row 8, A4, on');
		expect(describeCell({ step: 9, row: 7 }, 'D5', false)).toBe('step 10, row 8, D5, off');
	});

	it('leaves the note out when the row has no name', () => {
		expect(describeCell({ step: 0, row: 0 }, undefined, false)).toBe('step 1, row 1, off');
	});
});
