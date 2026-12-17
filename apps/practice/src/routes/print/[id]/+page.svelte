<script lang="ts">
	import { onMount } from 'svelte';
	import LessonFigure from '#lib/components/LessonFigure.svelte';
	import PrintedConcept from '#lib/components/PrintedConcept.svelte';
	import { partsOf } from '#lib/concepts/index.js';
	import { cssString } from '#lib/print.js';
	import type { PageProps } from './$types';
	import '../print.css';

	/** Set once the page has hydrated, so the build prints it only after its figures have measured themselves. */
	let ready = $state(false);
	onMount(() => (ready = true));

	let { data }: PageProps = $props();
	const concept = $derived(data.concept);
	/**
	 * One figure drawn alone, as the address asks. It waits for the page to hydrate, since the page was built without
	 * the query and the first draw must match what was built.
	 */
	const alone = $derived(ready && 'alone' in data ? data.alone : undefined);

	/** The foot of every page but the first names the concept. */
	const pageStyle = $derived(`<style>@page { @bottom-left { content: ${cssString(concept.title)}; } }</style>`);
</script>

<svelte:head>
	<title>{alone ? `${concept.title}, figure ${alone.position}` : concept.title}: print</title>
	<meta name="robots" content="noindex" />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- the title is escaped for CSS in cssString -->
	{@html pageStyle}
</svelte:head>

{#if alone}
	<main
		class="alone"
		class:fc-paper={alone.theme === 'paper'}
		data-theme={alone.theme}
		data-ready=""
		style:width="{alone.width}px">
		<LessonFigure
			figure={alone.figure}
			instrument={partsOf(concept)[0] ?? 'keys'}
			printed
			column={alone.width}
			keyHeight={alone.keyHeight} />
	</main>
{:else}
	<main class="fc-paper" data-ready={ready || undefined}>
		<PrintedConcept {concept} />
	</main>
{/if}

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

	/* A figure alone fills the page edge to edge, so the export can size the page to it. */
	main.alone {
		margin: 0;
		padding: 0;
		page: figure;
	}
</style>
