<script lang="ts">
	import { page } from '$app/state';
	import NotFound from '#lib/components/NotFound.svelte';
</script>

<svelte:head>
	{#if page.status !== 404}<title>Something went wrong</title>{/if}
</svelte:head>

{#if page.status === 404}
	<NotFound />
{:else}
	<main>
		<h1>Something went wrong</h1>
		<p>{page.error?.message ?? 'The page could not be shown.'} Reload to try again.</p>
	</main>
{/if}

<style>
	main {
		max-width: 45rem;
		margin: 0 auto;
		padding: 4rem var(--fc-space-8) var(--fc-space-16);
	}

	h1 {
		margin: 0 0 var(--fc-space-4);
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	p {
		margin: 0;
		color: var(--fc-muted);
	}
</style>
