<script lang="ts">
	import { onMount } from 'svelte';
	import { version } from '$app/env';
	import { CircleOfFifths, RingMark } from '@fc/ui';
	import PrintedConcept from '#lib/components/PrintedConcept.svelte';
	import { CONCEPTS } from '#lib/concepts/index.js';
	import { PART_INSTRUMENTS, PART_NAMES } from '#lib/concepts/types.js';
	import { countConcepts, libraryTopics } from '#lib/library.js';
	import { BOOK_TITLE, cssString } from '#lib/print.js';
	import '../print.css';

	/** Set once the page has hydrated, so the build prints it only after its figures have measured themselves. */
	let ready = $state(false);
	onMount(() => (ready = true));

	/** The book follows the Library: each tag in the Library's order, its concepts simplest first. */
	const topics = libraryTopics({});

	/**
	 * When the site was built. SvelteKit names each build by the time it was made, so the date is the same when the
	 * page is built and when it is opened.
	 */
	const built = new Date(Number(version)).toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		timeZone: 'UTC'
	});

	const instruments = PART_INSTRUMENTS.map((instrument) => PART_NAMES[instrument].toLowerCase());
	const playedOn = `${instruments.slice(0, -1).join(', ')} and ${instruments.at(-1)}`;

	/** The foot of every page names the book. */
	const pageStyle = `<style>@page { @bottom-left { content: ${cssString(BOOK_TITLE)}; } }</style>`;

	const tagMark = (tag: string) => `tag:${tag}`;
	const conceptMark = (id: string) => `concept:${id}`;
</script>

<svelte:head>
	<title>{BOOK_TITLE}: print</title>
	<meta name="robots" content="noindex" />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- the title is escaped for CSS in cssString -->
	{@html pageStyle}
</svelte:head>

<!--
	Page numbers are left blank: the build prints the book once, reads where each title lands, and fills them in
	before it prints the book again. Each number keeps room for three digits, so filling them in moves nothing.
-->
{#snippet pageOf(mark: string)}
	<span class="number" data-page-of={mark}></span>
{/snippet}

<main class="fc-paper" data-ready={ready || undefined}>
	<section class="cover" aria-label="Cover">
		<p class="maker">
			<span class="ring"><RingMark /></span>
			functional composer
		</p>
		<div class="circle"><CircleOfFifths label="The circle of fifths" picked="C" size={440} /></div>
		<h1>Functional<br />Music Theory</h1>
		<p class="byline">
			<span>{countConcepts(CONCEPTS.length)} for {playedOn}, with every figure</span><span>{built}</span>
		</p>
	</section>

	<section class="contents" aria-labelledby="contents">
		<h1 id="contents" data-mark="contents">Contents</h1>
		<ol>
			{#each topics as topic (topic.tag)}
				<li class="tag">
					<span>{topic.name}</span><span class="leader"></span>{@render pageOf(tagMark(topic.tag))}
				</li>
				{#each topic.concepts as concept (concept.id)}
					<li>
						<span>{concept.title}</span><span class="leader"></span>{@render pageOf(conceptMark(concept.id))}
					</li>
				{/each}
			{/each}
		</ol>
	</section>

	{#each topics as topic, t (topic.tag)}
		<section class="opener" aria-labelledby="part-{topic.tag}">
			<p class="count">Part {t + 1} of {topics.length}</p>
			<h1 id="part-{topic.tag}" data-mark={tagMark(topic.tag)}>{topic.name}</h1>
			<ol>
				{#each topic.concepts as concept (concept.id)}
					<li><span>{concept.title}</span>{@render pageOf(conceptMark(concept.id))}</li>
				{/each}
			</ol>
		</section>

		{#each topic.concepts as concept (concept.id)}
			<div class="concept">
				<PrintedConcept {concept} idPrefix="{concept.id}-" mark={conceptMark(concept.id)} />
			</div>
		{/each}
	{/each}
</main>

<style>
	/* On screen the book is drawn as wide as the printed column, so it lays out the way it prints. */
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

	p,
	h1,
	ol {
		margin: 0;
	}

	ol {
		padding: 0;
		list-style: none;
	}

	.contents,
	.opener,
	.concept {
		break-before: page;
	}

	@media screen {
		.contents,
		.opener,
		.concept {
			margin-top: 0.6in;
			padding-top: 0.6in;
			border-top: 1px solid var(--fc-edge);
		}
	}

	/* The cover is a page of its own with nothing in its margins, a little shorter than the page so it never spills. */
	.cover {
		page: cover;
		display: flex;
		flex-direction: column;
		height: 9.6in;
	}

	.maker {
		display: flex;
		align-items: center;
		gap: 8pt;
		font: 500 15pt / 1 var(--fc-font-title);
	}

	.ring {
		display: flex;
		width: 21pt;
		height: 21pt;
	}

	.circle {
		display: grid;
		flex: 1;
		place-items: center;
		min-height: 0;
	}

	/* The cover shows the circle alone, without the facts about the picked key that sit under it on a page. */
	.circle :global(.facts) {
		display: none;
	}

	.cover h1 {
		font: 500 57pt / 1.02 var(--fc-font-title);
		letter-spacing: -0.01em;
	}

	.byline {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 18pt;
		margin-top: 15pt;
		padding-top: 10pt;
		border-top: 1.5pt solid var(--fc-fg);
		font-size: 12pt;
	}

	.byline span:last-child {
		color: var(--fc-muted);
		white-space: nowrap;
	}

	.contents h1 {
		margin-bottom: 9pt;
		font: 500 28pt / 1.1 var(--fc-font-title);
	}

	.contents ol {
		columns: 3;
		column-gap: 21pt;
		font-size: 9pt;
		line-height: 1.4;
	}

	.contents li {
		display: flex;
		align-items: baseline;
		gap: 4.5pt;
		padding: 1pt 0;
		break-inside: avoid;
	}

	.contents li.tag {
		margin-top: 7pt;
		font-size: 10pt;
		font-weight: 600;
		break-after: avoid;
	}

	.contents li.tag:first-child {
		margin-top: 0;
	}

	.leader {
		flex: 1;
		min-width: 6pt;
		border-bottom: 1px dotted var(--fc-edge);
		translate: 0 -3px;
	}

	.number {
		flex-shrink: 0;
		min-width: 3ch;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}

	.contents li:not(.tag) .number {
		color: var(--fc-muted);
	}

	.opener {
		display: flex;
		flex-direction: column;
		gap: 9pt;
	}

	.opener .count {
		font: 10.5pt var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.opener h1 {
		font: 500 57pt / 1 var(--fc-font-title);
	}

	.opener ol {
		max-width: 4.5in;
		margin-top: 15pt;
		font-size: 12pt;
	}

	.opener li {
		display: flex;
		justify-content: space-between;
		gap: 12pt;
		padding: 5pt 0;
		border-top: 1px solid var(--fc-line);
	}

	.opener li:first-child {
		border-top-color: var(--fc-fg);
	}

	.opener .number {
		color: var(--fc-muted);
	}
</style>
