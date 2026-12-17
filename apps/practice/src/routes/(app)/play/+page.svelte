<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import EarPlayer from '#lib/components/EarPlayer.svelte';
	import Player from '#lib/components/Player.svelte';
	import { conceptOfDrill } from '#lib/concepts/index.js';
	import { findDrill } from '#lib/concepts/index.js';

	/**
	 * The drill comes from the address, as `?drill=<whole drill id>`. It is read in the browser because this page is
	 * built ahead of time, when there is no address to read.
	 */
	let looked = $state(false);
	onMount(() => (looked = true));

	const drill = $derived(looked ? findDrill(page.url.searchParams.get('drill') ?? '') : undefined);
	const concept = $derived(drill ? conceptOfDrill(drill.id) : undefined);
</script>

<svelte:head>
	<title>{drill ? `${drill.title}: practice` : 'Play: practice'}</title>
</svelte:head>

{#if drill && concept}
	<!-- A new drill gets a new player, so a take, its tempo and its listeners never carry over. -->
	{#key drill.id}
		{#if drill.settings.type === 'ear'}
			<EarPlayer {drill} {concept} />
		{:else}
			<Player {drill} {concept} />
		{/if}
	{/key}
{:else if looked}
	<main>
		<h1>No drill here</h1>
		<p>This address does not name a drill. <a href={resolve('/(app)/library')}>Pick one from the Library.</a></p>
	</main>
{/if}

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		max-width: 40rem;
		margin: 0 auto;
		padding: var(--fc-space-8);
	}

	h1 {
		margin: 0;
		font: 500 2.125rem / 1.1 var(--fc-font-title);
	}

	p {
		margin: 0;
	}

	a {
		color: var(--fc-accent);
	}
</style>
