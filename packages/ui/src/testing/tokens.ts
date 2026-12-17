import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');

/** The colours declared in the first rule of `tokens.css` whose selector is `selector`, by name without `--fc-`. */
export const tokenColors = (selector: string): Record<string, string> => {
	const start = css.indexOf(`${selector} {`);
	if (start === -1) throw new Error(`No rule for ${selector}`);
	const body = css.slice(start, css.indexOf('}', start));
	return Object.fromEntries(
		[...body.matchAll(/--fc-([\w-]+):\s*(#[\da-f]{6});/gi)].map(([, name, hex]) => [name, hex])
	);
};

/** The colours of the dark page, and of paper, which overrides some of them. */
export const THEMES = { dark: tokenColors(':root'), paper: { ...tokenColors(':root'), ...tokenColors('.fc-paper') } };

/** WCAG relative luminance of a six-digit hex colour. */
const luminance = (hex: string) => {
	const [r, g, b] = [1, 3, 5].map((index) => {
		const channel = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
		return channel <= 0.040_45 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio of two six-digit hex colours. */
export const contrast = (a: string, b: string) => {
	const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (light + 0.05) / (dark + 0.05);
};
