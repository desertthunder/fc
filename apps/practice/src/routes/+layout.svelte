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
	<!-- The picture a shared link shows. The address is written out in full because the sites that read it need one. -->
	<meta property="og:site_name" content="practice" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="https://practice.functionalcomposer.dev/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="The word practice beside a row of notes and a piano with the next key lit." />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

{@render children()}
