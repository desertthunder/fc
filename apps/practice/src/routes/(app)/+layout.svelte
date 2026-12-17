<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import PageTabs from '#lib/components/PageTabs.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { practice } from '#lib/practice.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The address of the page, with its drill, is only known in the browser: pages are built ahead of time.
	let inBrowser = $state(false);
	onMount(() => {
		inBrowser = true;
		practice.load();
	});
</script>

<div class="app">
	<SiteHeader search={page.route.id !== '/(app)/library'} />
	<PageTabs />

	{#if practice.ready && !practice.saved}
		<p class="warning" role="status">
			Your browser is not letting this page save, so progress will be lost when you close it. Export a file from Saved
			to keep it.
		</p>
	{/if}

	{@render children()}

	<SiteFooter page={inBrowser ? page.url.href : undefined} />
</div>

<style>
	.app {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
	}

	.warning {
		margin: 0;
		padding: var(--fc-space-3) var(--fc-space-8);
		border-bottom: 1px solid var(--fc-line);
		background: var(--fc-raised);
		font-size: var(--fc-text-sm);
	}

	@media (max-width: 40rem) {
		.warning {
			padding-inline: var(--fc-space-4);
		}
	}

	/* A printed page carries its content alone. */
	@media print {
		.app > :global(header),
		.app > :global(nav),
		.app > :global(footer),
		.warning {
			display: none;
		}
	}
</style>
