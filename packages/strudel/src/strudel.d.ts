declare module '@strudel/core' {
	export function evalScope(...modules: unknown[]): Promise<unknown>;
}

declare module '@strudel/mini';
declare module '@strudel/tonal';

declare module '@strudel/transpiler' {
	type Fraction = { valueOf(): number };
	type Hap = { whole: { begin: Fraction; end: Fraction }; value: Record<string, unknown>; hasOnset(): boolean };
	export function evaluate(code: string): Promise<{ pattern: { queryArc(begin: number, end: number): Hap[] } }>;
}
