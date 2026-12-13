import { describe, expect, it } from 'vitest';
import { highlight } from './highlight';

describe('highlight', () => {
	it('colors the comment, the calls, the numbers and the notes, and loses no text', () => {
		const code = '/** tonnetz: D♭ */\nsetcpm(130/4)\n\nnote("<[db3,f3] [c3]>")';
		const tokens = highlight(code);
		expect(tokens.map(({ text }) => text).join('')).toBe(code);
		expect(tokens.filter(({ kind }) => kind !== 'plain' && kind !== 'string')).toEqual([
			{ kind: 'comment', text: '/** tonnetz: D♭ */' },
			{ kind: 'call', text: 'setcpm' },
			{ kind: 'number', text: '130' },
			{ kind: 'number', text: '4' },
			{ kind: 'call', text: 'note' },
			{ kind: 'note', text: 'db3' },
			{ kind: 'note', text: 'f3' },
			{ kind: 'note', text: 'c3' }
		]);
	});
});
