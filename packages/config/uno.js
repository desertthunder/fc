import { createRequire } from 'node:module';
import { defineConfig, presetIcons } from 'unocss';

const require = createRequire(import.meta.url);

/** Icon sets every app can use: `i-bi-*` for interface icons, `i-ri-*` where Bootstrap lacks one, `i-arcticons-*` for brand logos. */
const SETS = ['bi', 'ri', 'arcticons'];

/**
 * Load a set's icon data from this package, so apps need no icon dependencies of their own.
 *
 * @param {string} name
 */
const collection = (name) => () => require(`@iconify-json/${name}/icons.json`);

/**
 * The UnoCSS config shared by every app. Icons only, no utility classes:
 * an `i-<set>-<name>` class becomes a CSS mask icon that takes the text colour.
 *
 * @param {{ include?: RegExp[] }} [options] Extra files to scan for icon classes, beyond `.svelte` files.
 */
export const unoConfig = ({ include = [] } = {}) =>
	defineConfig({
		presets: [
			presetIcons({
				collections: Object.fromEntries(SETS.map((name) => [name, collection(name)])),
				extraProperties: { display: 'inline-block', 'flex-shrink': '0' }
			})
		],
		content: { pipeline: { include: [/\.svelte($|\?)/, ...include] } }
	});
