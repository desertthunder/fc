import { describe, expect, it } from 'vitest';
import { navDirection, pageDepth } from './motion';

describe('pageDepth', () => {
	it('orders the landing page, sections, a lesson and the player', () => {
		expect(['/', '/saved', '/lessons', '/lessons/melody-moves', '/play'].map(pageDepth)).toEqual([0, 1, 1, 2, 3]);
	});

	it('ignores a trailing slash', () => {
		expect(pageDepth('/lessons/')).toBe(1);
		expect(pageDepth('/lessons/melody-moves/')).toBe(2);
	});
});

describe('navDirection', () => {
	it('goes forward into a lesson and a drill', () => {
		expect(navDirection('/saved', '/lessons/melody-moves')).toBe('forward');
		expect(navDirection('/lessons/melody-moves', '/play')).toBe('forward');
		expect(navDirection('/', '/saved')).toBe('forward');
	});

	it('goes back out again', () => {
		expect(navDirection('/play', '/saved')).toBe('back');
		expect(navDirection('/lessons/melody-moves', '/lessons')).toBe('back');
	});

	it('treats pages at the same depth, and one drill to the next, as the same', () => {
		expect(navDirection('/saved', '/lessons')).toBe('same');
		expect(navDirection('/play', '/play')).toBe('same');
	});
});
