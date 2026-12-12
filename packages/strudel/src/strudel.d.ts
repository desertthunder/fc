// Strudel 1.3.0 ships no types. These cover what `testing.ts` uses.

declare module '@strudel/core' {
	/** Put every export of the modules in the scope that evaluated code sees. */
	export function evalScope(...modules: object[]): Promise<object[]>;
}

declare module '@strudel/mini' {}

declare module '@strudel/tonal' {}

declare module '@strudel/transpiler' {
	/** Transpile and evaluate code as the REPL does. `pattern` is the value of its last expression. */
	export function evaluate(code: string): Promise<{ pattern: unknown }>;
}
