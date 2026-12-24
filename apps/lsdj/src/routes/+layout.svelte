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
	<meta property="og:site_name" content="midi to lsdj" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="https://lsdj.functionalcomposer.dev/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="The words midi to lsdj beside a drawing of a handheld console that shows a phrase of four notes." />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="app">
	<header>
		<SiteNav current="lsdj" href={resolve('/')} />
	</header>

	{@render children()}

	<footer>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- other sites, and an email -->
		<div class="about">
			<p>Part of <a href="https://functionalcomposer.dev">functional composer</a>.</p>
			<p><a href="https://www.littlesounddj.com/lsd/index.php">LSDj</a> is made by Johan Kotlinski.</p>
			<p>This site is not connected with LSDj or Nintendo.</p>
		</div>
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

	.about {
		margin-right: auto;
	}

	.about p {
		margin: 0;
	}
</style>
