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

describe('Strudel in the workspace', () => {
	it('is a dev dependency pinned to exactly 1.3.0, the version Backstage pins', () => {
		const own = manifests.find((manifest) => manifest.name === '@fc/strudel')!;
		const strudel = Object.entries(own.devDependencies ?? {}).filter(([name]) => name.startsWith('@strudel/'));
		expect(strudel.length).toBeGreaterThan(0);
		for (const [name, version] of strudel) expect(version, name).toBe('1.3.0');
	});

	it('is never a runtime dependency, so no site can bundle it', () => {
		for (const manifest of manifests) {
			const runtime = Object.keys(manifest.dependencies ?? {}).filter((name) => name.startsWith('@strudel/'));
			expect(runtime, manifest.name).toEqual([]);
		}
	});

	it('is imported only by the test helper', () => {
		const files = readdirSync(import.meta.dirname).filter(
			(file) => file.endsWith('.ts') && !file.endsWith('.test.ts') && !file.endsWith('.d.ts')
		);
		for (const file of files.filter((file) => file !== 'testing.ts')) {
			expect(readFileSync(join(import.meta.dirname, file), 'utf8'), file).not.toContain('@strudel/');
		}
	});
});
