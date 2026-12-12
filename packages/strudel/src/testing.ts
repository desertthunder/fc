// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- the declarations must reach packages that import this file.
/// <reference path="./strudel.d.ts" />
import * as core from '@strudel/core';
import { evaluate } from '@strudel/transpiler';

export type TestHap = { begin: number; end: number; value: Record<string, unknown> };

let ready: Promise<unknown> | undefined;

/**
 * Evaluate Strudel code as the REPL would, in the pinned Strudel 1.3.0, and return the haps that start in the first
 * `cycles` cycles, sorted by begin. For tests only: no site may import this.
 */
export const evaluateHaps = async (code: string, cycles: number): Promise<TestHap[]> => {
	ready ??= core.evalScope(core, import('@strudel/mini'), import('@strudel/tonal'), {
		setcpm: () => {},
		setcps: () => {}
	});
	await ready;
	const { pattern } = await evaluate(code);
	return pattern
		.queryArc(0, cycles)
		.filter((hap) => hap.hasOnset())
		.map((hap) => ({ begin: hap.whole.begin.valueOf(), end: hap.whole.end.valueOf(), value: hap.value }))
		.sort((a, b) => a.begin - b.begin);
};
