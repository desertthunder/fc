import { describe, expect, it } from 'vitest';
import { evaluateHaps } from './testing';

describe('evaluateHaps', () => {
	it('evaluates a script of named patterns as the REPL does, ignoring the tempo', async () => {
		const code = ['setcpm(120/4)', 'const a = note("c3 e3")', 'const b = s("bd")', 'stack(a, b)'].join('\n');
		expect(await evaluateHaps(code, 1)).toEqual([
			{ begin: 0, end: 0.5, value: { note: 'c3' } },
			{ begin: 0, end: 1, value: { s: 'bd' } },
			{ begin: 0.5, end: 1, value: { note: 'e3' } }
		]);
	});

	it('reads scales with Strudel names', async () => {
		const haps = await evaluateHaps('n("0 1 2").scale("Db3:major")', 1);
		expect(haps.map((hap) => hap.value.note)).toEqual(['Db3', 'Eb3', 'F3']);
	});

	it('returns only events that start inside the cycles asked for', async () => {
		const haps = await evaluateHaps('note("<c3 d3>").slow(2)', 3);
		expect(haps.map((hap) => [hap.begin, hap.value.note])).toEqual([
			[0, 'c3'],
			[2, 'd3']
		]);
	});

	it('refuses code that does not end in a pattern', async () => {
		await expect(evaluateHaps('const a = 1\na + 1', 1)).rejects.toThrow('does not end in a pattern');
	});
});
