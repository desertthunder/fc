import { describe, expect, it } from 'vitest';
import { entryAt, isCurrent, type SiteEntry } from './site-pages';

const ENTRIES: SiteEntry[] = [
	{ name: 'Library', pages: [{ name: 'Library', href: '/library' }] },
	{
		name: 'Cards',
		pages: [
			{ name: 'Flash cards', href: '/cards' },
			{ name: 'Oblique', href: '/oblique' }
		]
	}
];

describe('isCurrent', () => {
	it('holds on the page and on pages under it', () => {
		expect(isCurrent('/cards', '/cards')).toBe(true);
		expect(isCurrent('/cards/', '/cards')).toBe(true);
		expect(isCurrent('/cards/session', '/cards')).toBe(true);
	});

	it('does not hold on a page that only starts with the same letters', () => {
		expect(isCurrent('/cardsets', '/cards')).toBe(false);
	});

	it('holds for About only on the home page', () => {
		expect(isCurrent('/', '/')).toBe(true);
		expect(isCurrent('/library', '/')).toBe(false);
	});
});

describe('entryAt', () => {
	it('finds the group of a page in it', () => {
		expect(entryAt(ENTRIES, '/oblique')?.name).toBe('Cards');
		expect(entryAt(ENTRIES, '/cards/session')?.name).toBe('Cards');
	});

	it('finds nothing for a page in no entry', () => {
		expect(entryAt(ENTRIES, '/credits')).toBeUndefined();
	});
});
