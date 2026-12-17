import { describe, expect, it } from 'vitest';
import { contrast, THEMES, tokenColors } from './testing/tokens';

/** Colours that text is drawn in or that mark a note. Surfaces and rules (`bg`, `raised`, `line`) are left out. */
const INK = ['fg', 'muted', 'blue', 'sky', 'cyan', 'purple', 'pink', 'red', 'green', 'yellow', 'accent', 'key-black'];

/** Colours that read the same on both pages, such as a light fill that always carries dark text. */
const SHARED = new Set(['blue-light', 'on-light']);

describe('paper tokens', () => {
	const paper = tokenColors('.fc-paper');

	it('puts every ink colour at 4.5:1 or more on white', () => {
		for (const name of INK) {
			expect(paper[name], name).toBeDefined();
			expect(contrast(paper[name], '#ffffff'), name).toBeGreaterThanOrEqual(4.5);
		}
	});

	it('prints with the same values as the paper class', () => {
		expect(tokenColors(':root:has(.fc-print-paper)')).toEqual(paper);
	});

	it('sets every colour the dark page sets, so nothing dark is left on paper', () => {
		for (const name of Object.keys(THEMES.dark).filter((name) => !SHARED.has(name))) {
			expect(paper, name).toHaveProperty(name);
		}
	});
});
