/**
 * Writes every practice concept to one JSON file, for readers that cannot load TypeScript, such as the book's Typst.
 *
 * Usage: pnpm --filter practice export:concepts <out file>
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';
import { articles } from '../src/lib/concepts/article-plugin.ts';

const out = process.argv[2];
if (!out) {
	console.error('Usage: pnpm --filter practice export:concepts <out file>');
	process.exit(1);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** pnpm runs a package's script in the package, so a relative path is taken from where the command was typed. */
const target = resolve(process.env.INIT_CWD ?? process.cwd(), out);

/**
 * Vite loads the concepts as the site's build does. The workspace packages ship TypeScript with imports Node cannot
 * resolve, so Vite transforms them too, and `@fc/ui` is read through its Svelte entry.
 */
const server = await createServer({
	root,
	configFile: false,
	logLevel: 'error',
	appType: 'custom',
	plugins: [articles(), svelte()],
	ssr: { noExternal: [/^@fc\//] },
	server: { middlewareMode: true, hmr: false, ws: false }
});
try {
	const { exportConcepts } = await server.ssrLoadModule('/src/lib/concept-export.ts');
	const data = exportConcepts();
	await mkdir(dirname(target), { recursive: true });
	await writeFile(target, `${JSON.stringify(data, null, '\t')}\n`);
	console.log(`Wrote ${data.concepts.length} concepts to ${target}`);
} finally {
	await server.close();
}
