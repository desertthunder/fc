import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const src = import.meta.dirname;
const shipped = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter(
	(file) => file.endsWith('.ts') && !file.endsWith('.test.ts') && !file.startsWith('testing')
);
const specifiers = (file: string) =>
	[...readFileSync(join(src, file), 'utf8').matchAll(/\bfrom\s+'([^']+)'|\bimport\s*\(\s*'([^']+)'/g)].map(
		([, from, dynamic]) => from ?? dynamic
	);

describe('what the package ships', () => {
	it('imports only its own modules and the theory package', () => {
		expect(shipped.length).toBeGreaterThan(0);
		for (const file of shipped) {
			for (const specifier of specifiers(file)) {
				expect(specifier.startsWith('./') || specifier === '@fc/theory', `${file}: ${specifier}`).toBe(true);
			}
		}
	});

	it('touches no Web Audio', () => {
		for (const file of shipped) {
			expect(readFileSync(join(src, file), 'utf8'), file).not.toMatch(/AudioContext|AudioNode|webkitAudio/);
		}
	});
});
