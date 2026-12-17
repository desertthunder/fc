/**
 * How deep a page sits: the landing page, then the section pages, then a concept or a card session, then the drill
 * player.
 * Going deeper moves forward and coming back moves back, so the transition between pages shows which way you went.
 */
export const pageDepth = (pathname: string): number => {
	const path = pathname.replace(/\/+$/, '') || '/';
	if (path === '/') return 0;
	if (path === '/play') return 3;
	if (/^\/concepts\/[^/]+$/.test(path) || path === '/cards/session') return 2;
	return 1;
};

/** Which way a move between two pages goes. Pages at the same depth, such as Saved and the Library, cross-fade. */
export type NavDirection = 'forward' | 'back' | 'same';

/**
 * @example navDirection('/saved', '/concepts/modes') // 'forward'
 */
export const navDirection = (from: string, to: string): NavDirection => {
	const change = pageDepth(to) - pageDepth(from);
	return change > 0 ? 'forward' : change < 0 ? 'back' : 'same';
};
