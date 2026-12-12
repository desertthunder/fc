import { describe, expect, it } from 'vitest';
import { evaluateHaps } from '@fc/strudel/testing';
import { strudelExport, strudelNote } from './export';
import { DB, DB_PATH } from './fixtures';
import { voicePath } from './path';

describe('strudelNote', () => {
	it('writes middle C as c4 and spells with flats', () => {
		expect(strudelNote(60)).toBe('c4');
		expect(strudelNote(61)).toBe('db4');
		expect(strudelNote(46)).toBe('bb2');
		expect(strudelNote(59)).toBe('b3');
	});
});

describe('strudelExport', () => {
	it('writes each voiced chord as a stack, one per bar', () => {
		expect(strudelExport(DB_PATH, DB)).toBe(
			'note("<[db3,f3,ab3] [c3,eb3,ab3] [bb2,eb3,gb3] [bb2,db3,f3] [bb2,eb3,g3]>")'
		);
	});

	it('writes silence for an empty path', () => {
		expect(strudelExport([])).toBe('silence');
	});
});

describe('strudelExport in Strudel 1.3.0', () => {
	it('plays three notes per chord, one chord per bar, in the voicing the lattice plays', async () => {
		const voiced = voicePath(DB_PATH, DB);
		const haps = await evaluateHaps(strudelExport(DB_PATH, DB), voiced.length);
		for (const [bar, notes] of voiced.entries()) {
			const inBar = haps.filter((hap) => hap.begin === bar);
			expect(inBar.map((hap) => hap.end)).toEqual([bar + 1, bar + 1, bar + 1]);
			expect(inBar.map((hap) => hap.value.note)).toEqual(notes.map(strudelNote));
		}
		expect(haps).toHaveLength(3 * voiced.length);
	});
});
