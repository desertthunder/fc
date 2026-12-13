import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** Used by svelte-check. Apps compile the screen with their own config. */
export default { preprocess: vitePreprocess(), compilerOptions: { runes: true } };
