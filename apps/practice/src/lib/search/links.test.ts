import { describe, expect, it } from 'vitest';
import { resultRows, resultTail } from './links';
import type { SearchResult } from './search';
import type { Shortcut } from './shortcuts';

const shortcut: Shortcut = { page: 'chords', label: 'Am7', search: '?root=A&type=m7' };
const result = (id: string) => ({ concept: { id } }) as SearchResult;

describe('result links', () => {
	it('open the concept on the part the match is in, at its heading', () => {
		expect(resultTail({ instrument: 'guitar', heading: 'palm-muting' })).toBe('?on=guitar#palm-muting');
		expect(resultTail({ heading: 'the-minor-pentatonic' })).toBe('#the-minor-pentatonic');
		expect(resultTail({})).toBe('');
	});

	it('put the shortcuts first and cut the list to the most it shows', () => {
		const rows = resultRows([shortcut], ['a', 'b', 'c', 'd', 'e', 'f'].map(result), 6);
		expect(rows).toHaveLength(6);
		expect(rows[0]).toEqual({ shortcut });
		expect(rows.at(-1)).toEqual({ result: result('e') });
		expect(resultRows([], [result('a')])).toEqual([{ result: result('a') }]);
	});
});
