import { describe, expect, it } from 'vitest';
import { searchShortcuts } from './shortcuts';

describe('searchShortcuts', () => {
	it('opens a chord symbol on the Chords page', () => {
		expect(searchShortcuts('Am7')).toEqual([{ page: 'chords', label: 'Am7', search: '?root=A&type=m7' }]);
		expect(searchShortcuts(' F#sus4 ')).toEqual([{ page: 'chords', label: 'F♯sus4', search: '?root=F%23&type=sus4' }]);
		expect(searchShortcuts('C')).toEqual([{ page: 'chords', label: 'C', search: '?root=C&type=major' }]);
	});

	it('opens a progression on the Progressions page', () => {
		for (const text of ['ii V I', 'ii-V-I', '2 5 1'])
			expect(searchShortcuts(text)).toEqual([{ page: 'progressions', label: 'ii V I', search: '?progression=251' }]);
		expect(searchShortcuts('1 5 6 4')).toEqual([
			{ page: 'progressions', label: 'I V vi IV', search: '?progression=1564' }
		]);
		expect(searchShortcuts('12 bar blues')).toEqual([
			{ page: 'progressions', label: 'Twelve-bar blues', search: '?progression=blues' }
		]);
		expect(searchShortcuts('I V vi IV in Bb')).toEqual([
			{ page: 'progressions', label: 'I V vi IV in B♭', search: '?key=Bb&scale=major&progression=1564' }
		]);
	});

	it('opens a scale with a root on the Scales page', () => {
		expect(searchShortcuts('D dorian')).toEqual([
			{ page: 'scales', label: 'D Dorian', search: '?root=D&scale=dorian' }
		]);
		expect(searchShortcuts('f# minor pentatonic')).toEqual([
			{ page: 'scales', label: 'F♯ Minor pentatonic', search: '?root=F%23&scale=minorPentatonic' }
		]);
	});

	it('opens the Cards page for cards or flash cards', () => {
		for (const text of ['cards', 'Card', 'car', 'flash cards', 'Flashcards'])
			expect(searchShortcuts(text)).toEqual([{ page: 'cards', label: 'Cards', search: '' }]);
		expect(searchShortcuts('ca')).toEqual([]);
	});

	it('gives none for other text, or for a lowercase letter alone', () => {
		for (const text of ['pentatonic', 'palm muting', 'a', 'e', 'dorian', '']) expect(searchShortcuts(text)).toEqual([]);
	});
});
