// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	/** Chrome and Edge send it when the site can be installed. TypeScript has no type for it. */
	type InstallPromptEvent = Event & { prompt(): Promise<unknown> };

	interface Window {
		/** The newest offer, kept by the script in `app.html`. */
		installOffer?: InstallPromptEvent;
	}

	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
