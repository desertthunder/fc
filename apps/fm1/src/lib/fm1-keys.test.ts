import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Fm1Keys from './Fm1Keys.svelte';

const draw = (props: { pressed?: number[]; played?: number[] }): string => render(Fm1Keys, { props }).body;
const labelOf = (html: string): string | undefined => /aria-label="([^"]*)"/.exec(html)?.[1];
const count = (html: string, name: string): number => html.match(new RegExp(`class="${name}\\b`, 'g'))?.length ?? 0;

describe('Fm1Keys', () => {
	it('names the white keys from F up to G', () => {
		const names = [...draw({}).matchAll(/class="name[^>]*>(\w)</g)].map(([, name]) => name);
		expect(names.join('')).toBe('FGABCDEFGABCDEFG');
	});

	it('says which keys to press and which the other hand plays', () => {
		expect(labelOf(draw({}))).toBe("The FM-1's 27 keys, F to G.");
		expect(labelOf(draw({ pressed: [7, 11], played: [1] }))).toBe(
			"The FM-1's 27 keys, F to G. Press C (key 8), E (key 12). The other hand plays F sharp (key 2)."
		);
	});

	it('marks a pressed key with a bar and a played key with a dot', () => {
		const html = draw({ pressed: [7, 8], played: [7] });
		expect(count(html, 'bar')).toBe(2);
		expect(count(html, 'dot')).toBe(1);
	});

	it('leaves out keys the FM-1 does not have', () => {
		const html = draw({ pressed: [-1, 27] });
		expect(labelOf(html)).toBe("The FM-1's 27 keys, F to G.");
		expect(count(html, 'bar')).toBe(0);
	});
});
