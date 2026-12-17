import { describe, expect, it } from 'vitest';
import icons from '@iconify-json/game-icons/icons.json' with { type: 'json' };
import { F_CLEF, G_CLEF } from './staff-marks';

/** The path data of a Game Icons icon, as the set ships it. */
const pathOf = (name: string): string | undefined => {
	const body = (icons.icons as Record<string, { body: string }>)[name]?.body;
	return / d="([^"]+)"/.exec(body ?? '')?.[1];
};

describe('the clefs', () => {
	it('are the G and F clefs of the Game Icons set, unchanged', () => {
		expect(G_CLEF.d).toBe(pathOf('g-clef'));
		expect(F_CLEF.d).toBe(pathOf('f-clef'));
	});
});
