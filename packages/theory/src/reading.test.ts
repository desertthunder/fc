import { describe, expect, it } from 'vitest';
import { parseProgression, parseScale } from './reading';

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

describe('parseScale', () => {
	it('reads a root and a scale name in any case', () => {
		expect(parseScale('D dorian')).toEqual({ root: 2, scale: 'dorian' });
		expect(parseScale('f# minor pentatonic')).toEqual({ root: 6, scale: 'minorPentatonic' });
		expect(parseScale('B♭ major scale')).toEqual({ root: 10, scale: 'major' });
		expect(parseScale('e flat harmonic minor')).toEqual({ root: 3, scale: 'harmonicMinor' });
	});

	it('reads the name in brackets and plain "minor"', () => {
		expect(parseScale('A aeolian')).toEqual({ root: 9, scale: 'minor' });
		expect(parseScale('A minor')).toEqual({ root: 9, scale: 'minor' });
		expect(parseScale('C ionian')).toEqual({ root: 0, scale: 'major' });
	});

	it('refuses text with no root or no scale', () => {
		for (const text of ['dorian', 'D', 'D chord', 'H major', 'Am7']) expect(parseScale(text)).toBeUndefined();
	});
});
