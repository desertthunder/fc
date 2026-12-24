import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

const TEXT = new Set(['.html', '.js', '.json']);

/** Serves a copy of the built site, so a test can release a new version of it and take it off the network. */
export async function serveCopy() {
	const build = fileURLToPath(new URL('../../../build', import.meta.url));
	const root = await mkdtemp(join(tmpdir(), 'fm1-'));
	const site = join(root, 'site');
	await cp(build, site, { recursive: true });
	const { version } = JSON.parse(await readFile(join(site, '_app/version.json'), 'utf8')) as { version: string };

	const server = await preview({
		root,
		configFile: false,
		appType: 'mpa',
		logLevel: 'warn',
		build: { outDir: 'site' },
		preview: { host: '127.0.0.1', port: 0 }
	});
	let isUp = true;

	async function goOffline() {
		if (isUp) await server.close();
		isUp = false;
	}

	return {
		url: server.resolvedUrls?.local[0] ?? '',
		goOffline,
		/** Puts a new version online: every file names it, and each page has it as `data-version`. `only` names the files that got there. */
		async release(name: string, only?: readonly string[]) {
			for (const entry of await readdir(site, { recursive: true, withFileTypes: true })) {
				if (!entry.isFile() || !TEXT.has(extname(entry.name))) continue;
				if (only && !only.includes(entry.name)) continue;
				const file = join(entry.parentPath, entry.name);
				const text = await readFile(file, 'utf8');
				await writeFile(
					file,
					text.replaceAll(version, name).replace(/<html lang="en"[^>]*>/, `<html lang="en" data-version="${name}">`)
				);
			}
		},
		async close() {
			await goOffline();
			await rm(root, { recursive: true, force: true });
		}
	};
}
