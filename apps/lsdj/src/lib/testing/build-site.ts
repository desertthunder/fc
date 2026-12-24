import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

/**
 * Builds the site once before the browser tests, which each serve the build. Vite refuses a second build of the same
 * project while one runs, so test files that built for themselves failed when they ran side by side.
 *
 * It runs Vite's own command: built inside the Vitest process, from a clean checkout, SvelteKit never writes the
 * entry files its client build reads, and the build fails.
 */
export default async function setup() {
	const root = fileURLToPath(new URL('../../..', import.meta.url));
	const vite = join(dirname(createRequire(import.meta.url).resolve('vite/package.json')), 'bin', 'vite.js');
	await promisify(execFile)(process.execPath, [vite, 'build', '--logLevel', 'warn'], { cwd: root });
}
