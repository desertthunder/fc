import { defineConfig, presetIcons } from 'unocss';

/** Icons only: `i-arcticons-<name>` classes become CSS mask icons that take the text colour. */
export default defineConfig({
	presets: [presetIcons({ extraProperties: { display: 'inline-block', 'flex-shrink': '0' } })],
	content: { pipeline: { include: [/\.svelte($|\?)/, /src\/lib\/.*\.ts($|\?)/] } }
});
