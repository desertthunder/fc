<script lang="ts">
	import 'virtual:uno.css';
	import '@fc/ui/fonts.css';
	import '@fc/ui/tokens.css';
	import '@fc/ui/base.css';
	import favicon from '@fc/ui/favicon.svg';
	import { SiteNav } from '@fc/ui';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { fm1 } from '#lib/fm1-link.svelte.js';
	import InstallOffer from '#lib/InstallOffer.svelte';
	import LinkStatus from '#lib/LinkStatus.svelte';
	import UpdateNotice from '#lib/UpdateNotice.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const TOOLS = [
		{ name: 'Play along', route: '/' },
		{ name: 'Record', route: '/record' },
		{ name: 'Screen', route: '/screen' }
	] as const;

	onMount(() => fm1.start());

	const description = 'Tools for the M-VAVE FM-1: Play along, Record and Screen.';
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="description" content={description} />
	<!-- The picture a shared link shows. The address is written out in full because the sites that read it need one. -->
	<meta property="og:site_name" content="FM-1" />
	<meta property="og:type" content="website" />
	<meta property="og:description" content={description} />
	<meta property="og:image" content="https://fm1.functionalcomposer.dev/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="The name FM-1 above a drawing of the FM-1's 27 keys, with three keys lit." />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="app">
	<header>
		<SiteNav current="fm1" href={resolve('/')} />
		<nav aria-label="Tools">
			{#each TOOLS as { name, route } (route)}
				<a href={resolve(route)} aria-current={page.route.id === route ? 'page' : undefined}>{name}</a>
			{/each}
		</nav>
		<LinkStatus hasSetup={page.route.id === '/'} />
	</header>

	<main>
		{@render children()}
	</main>

	<UpdateNotice />

	<footer>
		<span>Your data lives in your browser. <span class="whole">Not connected with M-VAVE.</span></span>
		<InstallOffer />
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
		gap: 0 var(--fc-space-4);
		padding: 0.375rem var(--fc-space-4) 0;
		border-bottom: 1px solid var(--fc-line);
	}

	nav {
		display: flex;
		/* The last name lines up with the page's edge, and its target still reaches past it. */
		margin-right: calc(-1 * var(--fc-space-3));
	}

	a {
		display: flex;
		align-items: center;
		height: 2.75rem;
		padding: 0 var(--fc-space-3);
		border-bottom: 2px solid transparent;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
	}

	a:hover,
	a[aria-current] {
		color: var(--fc-fg);
	}

	a[aria-current] {
		border-color: var(--fc-accent);
	}

	a:focus-visible {
		outline-offset: -2px;
	}

	main {
		padding: var(--fc-space-4);
	}

	main :global(h1) {
		margin: 0;
		font-size: var(--fc-text-xl);
		font-weight: 600;
	}

	footer {
		--fc-control: var(--fc-control-touch);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--fc-space-2) var(--fc-space-4);
		/* Room for the install button, which comes after the page has loaded. */
		min-height: calc(var(--fc-control) + 2 * var(--fc-space-3) + 1px);
		margin-top: auto;
		padding: var(--fc-space-3) var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	/* Without it, a phone breaks the line inside "M-VAVE". */
	.whole {
		white-space: nowrap;
	}
</style>
