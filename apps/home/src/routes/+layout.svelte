<script lang="ts">
	import 'virtual:uno.css';
	import '@fc/ui/fonts.css';
	import '@fc/ui/tokens.css';
	import '@fc/ui/base.css';
	import favicon from '@fc/ui/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<!-- The picture a shared link shows. The address is written out in full because the sites that read it need one. -->
	<meta property="og:site_name" content="functional composer" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="https://functionalcomposer.dev/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="The words functional composer beside a mark of broken rings around a lambda." />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

{@render children()}
