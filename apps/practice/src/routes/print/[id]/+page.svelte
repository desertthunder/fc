<script lang="ts">
	import { onMount } from 'svelte';
	import PrintedConcept from '#lib/components/PrintedConcept.svelte';
	import { cssString } from '#lib/print.js';
	import type { PageProps } from './$types';
	import '../print.css';

	/** Set once the page has hydrated, so the build prints it only after its figures have measured themselves. */
	let ready = $state(false);
	onMount(() => (ready = true));

	let { data }: PageProps = $props();
	const concept = $derived(data.concept);

	/** The foot of every page but the first names the concept. */
	const pageStyle = $derived(`<style>@page { @bottom-left { content: ${cssString(concept.title)}; } }</style>`);
</script>

<svelte:head>
	<title>{concept.title}: print</title>
	<meta name="robots" content="noindex" />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- the title is escaped for CSS in cssString -->
	{@html pageStyle}
</svelte:head>

<main class="fc-paper" data-ready={ready || undefined}>
	<PrintedConcept {concept} />
</main>

<style>
	/* On screen the page is drawn as wide as the printed column, so it lays out the way it prints. */
	main {
		width: 7.3in;
		margin: 0 auto;
		padding: 0.6in 0;
		background: var(--fc-bg);
		color: var(--fc-fg);
		font-size: 11pt;
		line-height: 1.5;
	}

	@media print {
		main {
			padding: 0;
		}
	}
</style>
