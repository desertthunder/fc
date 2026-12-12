import { chordSymbol, KEY_NAMES } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { DB, DB_PATH } from './fixtures';
import { addChord, MAX_CHORDS, type Path, pathMoves, pathTriads, removeChord, voicePath } from './path';

const c = { q: 0, r: 0, up: true };

describe('addChord', () => {
	it('adds to the end without changing the path it was given', () => {
		const one = addChord([], c);
		const two = addChord(one, { q: 0, r: 0, up: false });
		expect(one).toHaveLength(1);
		expect(two).toEqual([c, { q: 0, r: 0, up: false }]);
	});

	it(`stops at ${MAX_CHORDS} chords`, () => {
		let path: Path = [];
		for (let i = 0; i < MAX_CHORDS + 2; i++) path = addChord(path, { q: i, r: 0, up: true });
		expect(path).toHaveLength(MAX_CHORDS);
		expect(path.at(-1)).toEqual({ q: MAX_CHORDS - 1, r: 0, up: true });
	});
});

describe('removeChord', () => {
	it('removes only the chord at the index', () => {
		expect(removeChord(DB_PATH, 2)).toEqual([DB_PATH[0], DB_PATH[1], DB_PATH[3], DB_PATH[4]]);
		expect(removeChord(DB_PATH, 9)).toEqual(DB_PATH);
	});
});

describe('pathTriads', () => {
	it('names the chords from the origin it is given', () => {
		expect(pathTriads(DB_PATH, DB).map((triad) => chordSymbol(triad, KEY_NAMES))).toEqual([
			'D♭',
			'A♭',
			'E♭m',
			'B♭m',
			'E♭'
		]);
	});
});

describe('voicePath', () => {
	it('keeps D♭, A♭, E♭m, B♭m, E♭ within a fourth from chord to chord', () => {
		const voiced = voicePath(DB_PATH, DB);
		expect(voiced).toEqual([
			[49, 53, 56],
			[48, 51, 56],
			[46, 51, 54],
			[46, 49, 53],
			[46, 51, 55]
		]);
		for (let i = 1; i < voiced.length; i++) {
			for (const [voice, note] of voiced[i].entries())
				expect(Math.abs(note - voiced[i - 1][voice])).toBeLessThanOrEqual(5);
		}
	});
});

describe('pathMoves', () => {
	it('names the move into each chord, and null for a jump', () => {
		const path = [c, { q: 0, r: 0, up: false }, { q: 1, r: 0, up: true }, { q: 3, r: 0, up: true }];
		expect(pathMoves(path)).toEqual([null, 'leadingTone', 'relative', null]);
	});
});
