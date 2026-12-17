import { resolve } from '$app/paths';

export type SitePage = { name: string; href: string };

/** A link in the header: one page, or a group whose pages share a menu and a tab row. */
export type SiteEntry = { name: string; pages: readonly SitePage[] };

export const SITE_ENTRIES: readonly SiteEntry[] = [
	{ name: 'Library', pages: [{ name: 'Library', href: resolve('/(app)/library') }] },
	{
		name: 'Reference',
		pages: [
			{ name: 'Chords', href: resolve('/(app)/reference/chords') },
			{ name: 'Progressions', href: resolve('/(app)/reference/progressions') },
			{ name: 'Scales', href: resolve('/(app)/reference/scales') }
		]
	},
	{
		name: 'Cards',
		pages: [
			{ name: 'Flash cards', href: resolve('/(app)/cards') },
			{ name: 'Oblique', href: resolve('/(app)/oblique') }
		]
	},
	{ name: 'Saved', pages: [{ name: 'Saved', href: resolve('/(app)/saved') }] }
];

/** A page is current on its own address and on the pages under it, such as a card session under Cards. */
export const isCurrent = (pathname: string, href: string): boolean => {
	const path = pathname.replace(/\/$/, '');
	const own = href.replace(/\/$/, '');
	return path === own || (own !== '' && path.startsWith(`${own}/`));
};

/** The entry holding the page at `pathname`, if any. */
export const entryAt = (entries: readonly SiteEntry[], pathname: string): SiteEntry | undefined =>
	entries.find((entry) => entry.pages.some((each) => isCurrent(pathname, each.href)));
