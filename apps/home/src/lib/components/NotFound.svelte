<!--
	@component
	What a wrong address shows, such as the number of an example the book does not have.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import SiteHeader from './SiteHeader.svelte';

	/** The page is built ahead of time, so the address it was asked for is only known in the browser. */
	let address = $state<string>();
	onMount(() => (address = decodeURI(page.url.pathname)));
</script>

<svelte:head>
	<title>Page not found</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<SiteHeader />

<main>
	<h1>Page not found</h1>
	<p>
		{#if address}Nothing is at <code>{address}</code>.{:else}Nothing is at this address.{/if}
	</p>
	<nav aria-label="Pages">
		<a href={resolve('/')}>Home</a>
		<a href={resolve('/book')}>Book examples</a>
	</nav>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-6);
		box-sizing: border-box;
		width: 100%;
		max-width: 45rem;
		margin: 0 auto;
		padding: 4rem var(--fc-space-8) var(--fc-space-16);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	p {
		margin: 0;
		color: var(--fc-muted);
		overflow-wrap: anywhere;
	}

	code {
		color: var(--fc-fg);
		font: var(--fc-text-md) var(--fc-font-mono);
	}

	nav {
		display: flex;
		gap: var(--fc-space-6);
	}

	nav a {
		color: var(--fc-accent);
	}

	@media (max-width: 40rem) {
		main {
			padding: 2.5rem var(--fc-space-4) var(--fc-space-12);
		}
	}
</style>
