import { expect, it } from 'vitest';
import { loopFrom } from './play-settings';

it('starts a loop of four bars, or fewer at the end of the song', () => {
	expect(loopFrom(5, undefined, 32)).toEqual({ from: 5, to: 8 });
	expect(loopFrom(31, undefined, 32)).toEqual({ from: 31, to: 32 });
});

it('keeps the last bar while it comes after the first', () => {
	expect(loopFrom(6, { from: 5, to: 8 }, 32)).toEqual({ from: 6, to: 8 });
	expect(loopFrom(9, { from: 5, to: 8 }, 32)).toEqual({ from: 9, to: 12 });
});
