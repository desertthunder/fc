import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import unocss from 'unocss/vite';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		unocss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
			},
			// Without a 404.html, Cloudflare Pages answers a missing file with the first page and status 200, and the service
			// worker would keep that page in the file's place.
			adapter: adapter({ fallback: '404.html' })
		})
	],
	// In dev, the Svelte plugin makes Node load what `@fc/ui` depends on, and Node can't resolve the imports in these
	// packages, which have no file extension.
	ssr: { noExternal: [/^@fc\//] },
	test: {
		projects: [
			{ extends: true, test: { name: 'unit', exclude: [...configDefaults.exclude, '**/*.e2e.test.ts'] } },
			{
				// Builds the site and drives it in Chromium, for what depends on layout, scrolling and focus.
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
