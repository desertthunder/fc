import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** Used by Storybook and svelte-check. Apps compile these components with their own config. */
export default { preprocess: vitePreprocess(), compilerOptions: { runes: true } };
