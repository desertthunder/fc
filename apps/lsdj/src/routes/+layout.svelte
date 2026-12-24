<script lang="ts">
	import 'virtual:uno.css';
	import '@fc/ui/fonts.css';
	import '@fc/ui/tokens.css';
	import '@fc/ui/base.css';
	import favicon from '@fc/ui/favicon.svg';
	import { RingMark } from '@fc/ui';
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
		<a class="brand" href={resolve('/')}>
			<span class="mark"><RingMark /></span>
			<span class="name">midi to lsdj</span>
		</a>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- other sites -->
		<nav aria-label="Functional Composer">
			<a class="site" href="https://step.functionalcomposer.dev">stepwise</a>
			<a class="site" href="https://practice.functionalcomposer.dev">practice</a>
			<a class="site" href="https://tntz.functionalcomposer.dev">tonnetz</a>
			<a class="home" href="https://functionalcomposer.dev">home</a>
		</nav>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</header>

	{@render children()}

	<footer>
		<p>
			Part of
			<!-- eslint-disable svelte/no-navigation-without-resolve -- other sites, and an email -->
			<a href="https://functionalcomposer.dev">functional composer</a>. LSDj is made by Johan Kotlinski. This site is
			not connected with LSDj or Nintendo.
		</p>
		<a href="https://www.littlesounddj.com">LSDj</a>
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
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--fc-space-2) var(--fc-space-6);
		padding: var(--fc-space-3) var(--fc-space-4);
		border-bottom: 1px solid var(--fc-line);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		color: var(--fc-fg);
		text-decoration: none;
	}

	.mark {
		width: 1.75rem;
	}

	.name {
		font: 500 1.375rem / 1 var(--fc-font-title);
	}

	nav,
	footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-4);
		font-size: var(--fc-text-sm);
	}

	a {
		color: var(--fc-muted);
	}

	a:hover {
		color: var(--fc-fg);
	}

	.home {
		font-family: var(--fc-font-mono);
	}

	footer {
		margin-top: auto;
		padding: var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
		color: var(--fc-muted);
	}

	footer p {
		margin: 0 auto 0 0;
		max-width: 62ch;
	}

	@media (max-width: 40rem) {
		.site {
			display: none;
		}
	}
</style>
