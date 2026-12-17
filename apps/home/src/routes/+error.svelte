<!--
	@component
	The error page of any page whose load fails, such as an example number the book does not have on a link inside
	the site.
-->
<script lang="ts">
	import { page } from '$app/state';
	import NotFound from '#lib/components/NotFound.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
</script>

<svelte:head>
	{#if page.status !== 404}<title>Something went wrong</title>{/if}
</svelte:head>

{#if page.status === 404}
	<NotFound />
{:else}
	<SiteHeader />
	<main>
		<h1>Something went wrong</h1>
		<p>{page.error?.message ?? 'The page could not be shown.'}</p>
	</main>
{/if}
