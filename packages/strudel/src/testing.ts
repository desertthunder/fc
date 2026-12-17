// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- a package that type-checks this file through its export gets the declarations with it
/// <reference path="./strudel.d.ts" />
/**
 * Evaluates exported code in Strudel 1.3.0, for tests only.
 *
 * These Strudel modules are pinned dev dependencies of this package, so nothing that imports this module may ship
 * in a site. A site plays code with `@fc/strudel/play`, never `@fc/strudel/testing`.
 */
import * as core from '@strudel/core';
import * as mini from '@strudel/mini';
import * as tonal from '@strudel/tonal';
import { evaluate } from '@strudel/transpiler';

/** One sounding event of an evaluated pattern, timed in cycles. */
export type TestHap = { begin: number; end: number; value: Record<string, unknown> };

type Hap = {
	whole?: { begin: { valueOf(): number }; end: { valueOf(): number } };
	value: unknown;
	hasOnset(): boolean;
};
type Pattern = { queryArc(begin: number, end: number): Hap[] };

const isPattern = (value: unknown): value is Pattern =>
	typeof value === 'object' && value !== null && typeof (value as Partial<Pattern>).queryArc === 'function';

/** The REPL defines these; the code is evaluated outside one, so they set nothing. */
const repl = { setcpm: () => {}, setCpm: () => {}, setcps: () => {}, setCps: () => {} };

let scope: Promise<unknown> | undefined;

/**
 * Evaluate Strudel code as the REPL would and return the events that start in the first `cycles`
 * cycles, sorted by start time.
 *
 * @example await evaluateHaps('note("c3 e3")', 1) // [{ begin: 0, end: 0.5, value: { note: 'c3' } }, …]
 */
export async function evaluateHaps(code: string, cycles: number): Promise<TestHap[]> {
	scope ??= core.evalScope(core, mini, tonal, repl);
	await scope;
	const { pattern } = await evaluate(code);
	if (!isPattern(pattern)) throw new Error('The code does not end in a pattern.');
	return pattern
		.queryArc(0, cycles)
		.filter((hap) => hap.whole && hap.hasOnset())
		.map((hap) => ({
			begin: hap.whole!.begin.valueOf(),
			end: hap.whole!.end.valueOf(),
			value: (typeof hap.value === 'object' && hap.value !== null ? hap.value : { value: hap.value }) as Record<
				string,
				unknown
			>
		}))
		.sort((a, b) => a.begin - b.begin);
}
