// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			/** The tuner is open over the drill, so Back closes it. */
			tuner?: boolean;
		}
		// interface Platform {}
	}
}

export {};

/** An article in `concepts/articles`, read into its concept when the site is built. */
declare module '*.md' {
	import type { Concept } from '#lib/concepts/types.js';
	const concept: Concept;
	export default concept;
}
