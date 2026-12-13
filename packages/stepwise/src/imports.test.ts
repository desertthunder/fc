import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const src = import.meta.dirname;
const shipped = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter(
	(file) => file.endsWith('.ts') && !file.endsWith('.test.ts') && !file.startsWith('testing')
);
/** The Web Audio player sits apart, so Backstage can take the model and screen without it. */
const model = shipped.filter((file) => !file.startsWith('web-audio'));
const specifiers = (file: string) =>
	[...readFileSync(join(src, file), 'utf8').matchAll(/\bfrom\s+'([^']+)'|\bimport\s*\(\s*'([^']+)'/g)].map(
		([, from, dynamic]) => from ?? dynamic
	);

describe('what the package ships', () => {
	it('imports only its own modules and the theory package, outside the Web Audio player', () => {
		expect(model.length).toBeGreaterThan(0);
		for (const file of model) {
			for (const specifier of specifiers(file)) {
				expect(specifier.startsWith('./') || specifier === '@fc/theory', `${file}: ${specifier}`).toBe(true);
			}
		}
	});

	it('touches no Web Audio outside the Web Audio player', () => {
		for (const file of model) {
			expect(readFileSync(join(src, file), 'utf8'), file).not.toMatch(/AudioContext|AudioNode|webkitAudio/);
		}
	});
});
