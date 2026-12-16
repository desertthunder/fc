import { describe, expect, it } from 'vitest';
import { parseProgression } from './progressions';

describe('parseProgression', () => {
	it('reads roman numerals and digits the same, with spaces or hyphens', () => {
		for (const text of ['ii V I', 'ii-V-I', '2 5 1', 'II v i'])
			expect(parseProgression(text)).toEqual({ progression: '251' });
		expect(parseProgression('1 5 6 4')).toEqual({ progression: '1564' });
		expect(parseProgression('I vi IV V')).toEqual({ progression: '1645' });
	});

	it('reads the twelve-bar blues', () => {
		for (const text of ['12 bar blues', '12-bar blues', 'twelve bar', 'Twelve-bar blues'])
			expect(parseProgression(text)?.progression).toBe('blues');
	});

	it('reads a key after "in"', () => {
		expect(parseProgression('2 5 1 in Bb')).toEqual({ progression: '251', key: 10 });
		expect(parseProgression('ii V I in f sharp')).toEqual({ progression: '251', key: 6 });
	});

	it('refuses what is not a known progression', () => {
		for (const text of ['', 'I', '1 2 3', 'ii V I in H', 'major scale', '8 5 1'])
			expect(parseProgression(text)).toBeUndefined();
	});
});
