/** A place Functional Composer can be found, or a thing it has made. `ring` is the ring of the mark it lights up. */
export type Link = {
	readonly name: string;
	/** One line on what it is, shown beside the name. */
	readonly description?: string;
	/** The account's name there, shown where there is no description. */
	readonly handle?: string;
	readonly href: string;
	readonly icon: string;
	readonly ring: number;
};

/** Things to use, listed above the social links. */
export const apps: readonly Link[] = [
	{
		name: 'Practice',
		description: 'Drills for keys, guitar and pad',
		href: 'https://practice.functionalcomposer.dev',
		icon: 'i-bi-music-note-beamed',
		ring: 5
	},
	{
		name: 'Stepwise',
		description: 'Step sequencer',
		href: 'https://step.functionalcomposer.dev',
		icon: 'i-bi-grid-3x3-gap',
		ring: 0
	},
	{
		name: 'Tonnetz',
		description: 'Geometric chord progressions',
		href: 'https://tntz.functionalcomposer.dev',
		icon: 'i-bi-triangle',
		ring: 3
	},
	{
		name: 'MIDI to LSDj',
		description: 'Turns a MIDI file into LSDj button presses',
		href: 'https://lsdj.functionalcomposer.dev',
		icon: 'i-bi-controller',
		ring: 1
	},
	{
		name: 'FM-1',
		description: 'Learn songs and record on the M-VAVE FM-1',
		href: 'https://fm1.functionalcomposer.dev',
		icon: 'i-bi-keyboard',
		ring: 2
	},
	{
		name: 'Printable notes',
		description: 'Music theory PDF',
		href: 'https://practice.functionalcomposer.dev/pdf/functional-music-theory.pdf',
		icon: 'i-bi-file-earmark-arrow-down',
		ring: 4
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
		href: 'mailto:functionalcomposer@gmail.com?subject=Functional%20Composer%20feedback',
		icon: 'i-arcticons-mail',
		ring: 5
	}
];
