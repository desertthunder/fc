import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '../../..');
type Manifest = { name: string; dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
const manifests: Manifest[] = ['apps', 'packages'].flatMap((dir) =>
	readdirSync(join(root, dir)).flatMap((name) => {
		try {
			return [JSON.parse(readFileSync(join(root, dir, name, 'package.json'), 'utf8')) as Manifest];
		} catch {
			return [];
		}
	})
);
const own = manifests.find((manifest) => manifest.name === '@fc/strudel')!;
const strudelOf = (versions: Record<string, string> = {}) =>
	Object.entries(versions).filter(([name]) => name.startsWith('@strudel/'));

/** The modules that may import Strudel: the browser player, and the test helper. */
const STRUDEL_MODULES = ['play.ts', 'testing.ts'];

describe('Strudel in the workspace', () => {
	it('is pinned to exactly 1.3.0, the version Backstage pins', () => {
		const strudel = [...strudelOf(own.dependencies), ...strudelOf(own.devDependencies)];
		expect(strudel.length).toBeGreaterThan(0);
		for (const [name, version] of strudel) expect(version, name).toBe('1.3.0');
	});

	it('is a runtime dependency only as the browser bundle, so a site ships one copy of it', () => {
		expect(strudelOf(own.dependencies).map(([name]) => name)).toEqual(['@strudel/web']);
	});

	it('is listed by no other workspace, which reach it through this package', () => {
		for (const manifest of manifests.filter((manifest) => manifest !== own)) {
			expect(strudelOf({ ...manifest.dependencies, ...manifest.devDependencies }), manifest.name).toEqual([]);
		}
	});

	it('is imported only by the player and the test helper', () => {
		const files = readdirSync(import.meta.dirname).filter(
			(file) => file.endsWith('.ts') && !file.endsWith('.test.ts') && !file.endsWith('.d.ts')
		);
		for (const file of files.filter((file) => !STRUDEL_MODULES.includes(file))) {
			expect(readFileSync(join(import.meta.dirname, file), 'utf8'), file).not.toContain('@strudel/');
		}
	});
});
