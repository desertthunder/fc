import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import unocss from 'unocss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		unocss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
			},
			adapter: adapter(),
			// `404.html` is sent for addresses at any depth, so its scripts and styles must not be relative to it.
			paths: { relative: false }
		})
	],
	// In dev, the Svelte plugin makes Node load what `@fc/ui` depends on, and Node can't resolve the imports in these
	// packages, which have no file extension.
	ssr: { noExternal: [/^@fc\//] }
});
