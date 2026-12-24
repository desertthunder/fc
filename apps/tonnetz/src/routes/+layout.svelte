<script lang="ts">
	import 'virtual:uno.css';
	import '@fc/ui/fonts.css';
	import '@fc/ui/tokens.css';
	import '@fc/ui/base.css';
	import favicon from '@fc/ui/favicon.svg';
	import { SiteNav } from '@fc/ui';
	import { resolve } from '$app/paths';
	import { feedbackLink } from '#lib/feedback.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<!-- The picture a shared link shows. The address is written out in full because the sites that read it need one. -->
	<meta property="og:site_name" content="tonnetz" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="https://tntz.functionalcomposer.dev/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="The word tonnetz beside a lattice of chords with a progression drawn across it." />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="app">
	<header>
		<SiteNav current="tonnetz" href={resolve('/')} />
	</header>

	{@render children()}

	<footer>
		<p>
			Part of
			<!-- eslint-disable svelte/no-navigation-without-resolve -- other sites, and an email -->
			<a href="https://functionalcomposer.dev">functional composer</a>.
		</p>
		<a href="https://github.com/desertthunder/fc">GitHub</a>
		<a href={feedbackLink()}>Feedback</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</footer>
</div>

<style>
	.app {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
	}

	header {
		padding: 0.375rem var(--fc-space-4);
		border-bottom: 1px solid var(--fc-line);
	}

	a {
		color: var(--fc-muted);
	}

	a:hover {
		color: var(--fc-fg);
	}

	footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-4);
		font-size: var(--fc-text-sm);
		margin-top: auto;
		padding: var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
		color: var(--fc-muted);
	}

	footer p {
		margin: 0 auto 0 0;
	}
</style>
