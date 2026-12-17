import { describe, expect, it } from 'vitest';
import { navDirection, pageDepth } from './motion';

describe('pageDepth', () => {
	it('orders the landing page, sections, a concept and the player', () => {
		expect(['/', '/saved', '/library', '/concepts/modes', '/play'].map(pageDepth)).toEqual([0, 1, 1, 2, 3]);
	});

	it('puts a card session one step past the Cards page', () => {
		expect(navDirection('/cards', '/cards/session')).toBe('forward');
	});

	it('ignores a trailing slash', () => {
		expect(pageDepth('/library/')).toBe(1);
		expect(pageDepth('/concepts/modes/')).toBe(2);
	});
});

describe('navDirection', () => {
	it('goes forward into a concept and a drill', () => {
		expect(navDirection('/saved', '/concepts/modes')).toBe('forward');
		expect(navDirection('/concepts/modes', '/play')).toBe('forward');
		expect(navDirection('/', '/saved')).toBe('forward');
	});

	it('goes back out again', () => {
		expect(navDirection('/play', '/saved')).toBe('back');
		expect(navDirection('/concepts/modes', '/library')).toBe('back');
	});

	it('treats pages at the same depth, and one drill to the next, as the same', () => {
		expect(navDirection('/saved', '/library')).toBe('same');
		expect(navDirection('/play', '/play')).toBe('same');
	});
});
