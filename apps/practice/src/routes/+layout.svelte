<script lang="ts">
	import 'virtual:uno.css';
	import '@fc/ui/fonts.css';
	import '@fc/ui/tokens.css';
	import '@fc/ui/base.css';
	import '#lib/transitions.css';
	import favicon from '@fc/ui/favicon.svg';
	import { onNavigate } from '$app/navigation';
	import { navDirection } from '#lib/motion.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Every move between pages is a view transition, where the browser has them. The direction is set first so
	// the styles in `transitions.css` can slide the right way.
	onNavigate((navigation) => {
		if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const from = navigation.from?.url.pathname ?? '/';
		const to = navigation.to?.url.pathname ?? '/';
		document.documentElement.dataset.nav = navDirection(from, to);
		return new Promise<void>((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
