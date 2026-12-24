import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import unocss from 'unocss/vite';
import { configDefaults, defineConfig } from 'vitest/config';
import { articles } from './src/lib/concepts/article-plugin.ts';

export default defineConfig({
	plugins: [
		articles(),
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
	ssr: { noExternal: [/^@fc\//] },
	test: {
		projects: [
			{ extends: true, test: { name: 'unit', exclude: [...configDefaults.exclude, '**/*.e2e.test.ts'] } },
			{
				// Builds the site and drives it in Chromium, so a page is tested the way it is served.
				test: {
					name: 'e2e',
					include: ['src/**/*.e2e.test.ts'],
					globalSetup: ['src/lib/testing/build-site.ts'],
					testTimeout: 15_000,
					hookTimeout: 90_000
				}
			}
		]
	}
});
