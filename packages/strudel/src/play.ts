// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- a package that type-checks this file through its export gets the declarations with it
/// <reference path="./strudel.d.ts" />
/**
 * Plays Strudel code in the browser with Strudel's own synths.
 *
 * Strudel sets globals as it loads, so this module imports it only when a player is first asked for. A page imports
 * this module in the browser only. No samples are loaded, so code that names a sample sound plays nothing for it.
 */

/** Plays one piece of code at a time. */
export type StrudelPlayer = {
	/** Evaluate the code and play it from the start, in place of what was playing. Rejects with Strudel's error. */
	play(code: string): Promise<void>;
	stop(): void;
};

/** Strudel's tempo when the code sets none: half a cycle a second. */
const DEFAULT_CPS = 0.5;

let player: Promise<StrudelPlayer> | undefined;

/** The page's one player. The first call loads Strudel. */
export function loadPlayer(): Promise<StrudelPlayer> {
	player ??= import('@strudel/web').then(async ({ initStrudel }) => {
		const repl = await initStrudel();
		return {
			async play(code) {
				repl.stop();
				// Code that sets no tempo would otherwise keep the tempo of the code played before it.
				repl.setCps(DEFAULT_CPS);
				await repl.evaluate(code);
				if (repl.state.evalError) throw repl.state.evalError;
			},
			stop: () => repl.stop()
		};
	});
	return player;
}
