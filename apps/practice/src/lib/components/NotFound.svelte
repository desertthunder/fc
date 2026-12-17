<!--
	@component
	What a wrong or old address shows: what was asked for, a search that opens the Library, and two ways back in.
	It names no page the address might have meant.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	/** The page is built ahead of time, so the address it was asked for is only known in the browser. */
	let address = $state<string>();
	onMount(() => (address = decodeURI(page.url.pathname)));
</script>

<svelte:head>
	<title>Page not found</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main>
	<h1>Page not found</h1>
	<p class="lead">
		{#if address}Nothing is at <code>{address}</code>.{:else}Nothing is at this address.{/if}
	</p>
	<form method="get" action={resolve('/(app)/library')} role="search">
		<span class="i-bi-search icon" aria-hidden="true"></span>
		<input
			type="search"
			name="q"
			aria-label="Search concepts, chords and scales"
			placeholder="Search concepts, chords and scales"
			autocomplete="off"
			spellcheck="false" />
	</form>
	<nav aria-label="Pages">
		<a href={resolve('/(app)/library')}>Library</a>
		<a href={resolve('/(app)/saved')}>Saved</a>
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

	.lead {
		margin: 0;
		color: var(--fc-muted);
		overflow-wrap: anywhere;
	}

	code {
		color: var(--fc-fg);
		font: var(--fc-text-md) var(--fc-font-mono);
	}

	form {
		position: relative;
		display: flex;
		align-items: center;
	}

	.icon {
		position: absolute;
		left: var(--fc-space-4);
		color: var(--fc-muted);
		pointer-events: none;
	}

	input {
		width: 100%;
		height: 3rem;
		padding: 0 var(--fc-space-4) 0 2.75rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-bg);
		color: var(--fc-fg);
		font: var(--fc-text-md) var(--fc-font-ui);
	}

	input:focus-visible {
		outline: 2px solid var(--fc-accent);
		outline-offset: -1px;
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
