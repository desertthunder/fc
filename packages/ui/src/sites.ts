/** A Functional Composer site, as the navigation every site shares lists it. */
export type Site = {
	readonly id: 'home' | 'practice' | 'stepwise' | 'tonnetz' | 'lsdj' | 'fm1';
	readonly name: string;
	readonly href: string;
	/** Set on a site that is not released. Its own navigation shows it, and no other site links to it. */
	readonly isUnreleased?: true;
};

export type SiteId = Site['id'];

/** Every site, in the order the navigation shows them. */
export const SITES: readonly Site[] = [
	{ id: 'home', name: 'Home', href: 'https://functionalcomposer.dev' },
	{ id: 'practice', name: 'Practice', href: 'https://practice.functionalcomposer.dev' },
	{ id: 'stepwise', name: 'Stepwise', href: 'https://step.functionalcomposer.dev' },
	{ id: 'tonnetz', name: 'Tonnetz', href: 'https://tntz.functionalcomposer.dev' },
	{ id: 'lsdj', name: 'MIDI to LSDj', href: 'https://lsdj.functionalcomposer.dev' },
	{ id: 'fm1', name: 'FM-1', href: 'https://fm1.functionalcomposer.dev', isUnreleased: true }
];
