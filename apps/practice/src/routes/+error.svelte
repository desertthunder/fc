<!--
	@component
	The error page of the print pages, and of any page whose load fails as it hydrates, which SvelteKit shows from the
	root. A print address asking for a figure the concept does not have fails that way.
-->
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
		<p>{page.error?.message ?? 'The page could not be shown.'}</p>
	</main>
{/if}
