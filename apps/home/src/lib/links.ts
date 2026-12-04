/** A place Functional Composer can be found, or a thing it has made. `ring` is the ring of the mark it lights up. */
export type Link = {
	readonly name: string;
	/** One line on what it is. Apps have one; most social links do not need it. */
	readonly description?: string;
	readonly handle: string;
	readonly href: string;
	readonly icon: string;
	readonly ring: number;
};

/** Things to use, listed above the social links. */
export const apps: readonly Link[] = [
	{
		name: 'Practice',
		description: 'Drills for keys and pad',
		handle: 'practice.functionalcomposer.dev',
		href: 'https://practice.functionalcomposer.dev',
		icon: 'i-bi-music-note-beamed',
		ring: 5
	}
];

/** Where else to find Functional Composer. */
export const links: readonly Link[] = [
	{
		name: 'TikTok',
		handle: '@functionalcomposer',
		href: 'https://www.tiktok.com/@functionalcomposer',
		icon: 'i-arcticons-tiktok',
		ring: 0
	},
	{
		name: 'YouTube',
		handle: '@functionalcomposer',
		href: 'https://www.youtube.com/@functionalcomposer',
		icon: 'i-arcticons-youtube',
		ring: 1
	},
	{
		name: 'Instagram',
		handle: '@functional.composer',
		href: 'https://www.instagram.com/functional.composer/',
		icon: 'i-arcticons-instagram',
		ring: 2
	},
	{
		name: 'Bandcamp',
		handle: 'functionalcomposer',
		href: 'https://functionalcomposer.bandcamp.com',
		icon: 'i-arcticons-bandcamp',
		ring: 3
	},
	{
		name: 'GitHub',
		handle: 'desertthunder/fc',
		href: 'https://github.com/desertthunder/fc',
		icon: 'i-arcticons-github',
		ring: 4
	},
	{
		name: 'Email',
		description: 'Feedback and questions',
		handle: 'functionalcomposer@gmail.com',
		href: 'mailto:functionalcomposer@gmail.com?subject=Functional%20Composer%20feedback',
		icon: 'i-arcticons-mail',
		ring: 5
	}
];
