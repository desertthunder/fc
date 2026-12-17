<script lang="ts">
	import { onMount } from 'svelte';
	import { RingMark } from '@fc/ui';
	import PrintedConcept from '#lib/components/PrintedConcept.svelte';
	import { CONCEPTS } from '#lib/concepts/index.js';
	import { libraryTopics } from '#lib/library.js';
	import { BOOK_AUTHOR, BOOK_TITLE, bookSources, cssString, HOME, shownAddress } from '#lib/print.js';
	import '../print.css';

	/** Set once the page has hydrated, so the build prints it only after its figures have measured themselves. */
	let ready = $state(false);
	onMount(() => (ready = true));

	/** The book follows the Library: each tag in the Library's order, its concepts simplest first. */
	const topics = libraryTopics({});

	/** Every source the book cites, listed once at its end. */
	const sources = bookSources(topics.flatMap((topic) => topic.concepts));

	/** The id of a source's entry in the end list. */
	const sourceId = (number: number) => `book-source-${number}`;

	/** Each source's entry in the end list by its address, for the citation numbers in the concepts' text. */
	const byUrl = new Map(
		sources.flatMap((group) =>
			group.sources.map(({ source, number }) => [source.url, { id: sourceId(number), number }] as const)
		)
	);

	/** Each concept's title by its id, to name the page a source's link goes to. */
	const titles = new Map(CONCEPTS.map((concept) => [concept.id, concept.title]));

	const home = shownAddress(HOME);

	/** The foot of every page names the book, who wrote it and where it lives. */
	const pageStyle = `<style>@page { @bottom-left { content: ${cssString(`${BOOK_TITLE} by ${BOOK_AUTHOR} · ${home}`)}; } }</style>`;

	const SOURCES_MARK = 'sources';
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
{#snippet pageOf(mark: string, target: string, title: string)}
	<a class="number" href="#{target}" aria-label="{title}, page" data-page-of={mark}></a>
{/snippet}

<main class="fc-paper" data-ready={ready || undefined}>
	<section class="cover" aria-label="Cover">
		<p class="maker">functional composer</p>
		<div class="mark"><RingMark label="The functional composer mark: broken rings around a lambda" /></div>
		<h1>Functional<br />Music Theory</h1>
		<p class="author">by {BOOK_AUTHOR}</p>
		<p class="byline">
			<span>{CONCEPTS.length} theory concepts</span><span>{home}</span>
		</p>
	</section>

	<section class="contents" aria-labelledby="contents">
		<h1 id="contents" data-mark="contents">Contents</h1>
		<ol>
			{#each topics as topic (topic.tag)}
				<li class="tag">
					<span>{topic.name}</span><span class="leader"></span>{@render pageOf(
						tagMark(topic.tag),
						`part-${topic.tag}`,
						topic.name
					)}
				</li>
				{#each topic.concepts as concept (concept.id)}
					<li>
						<span>{concept.title}</span><span class="leader"></span>{@render pageOf(
							conceptMark(concept.id),
							`${concept.id}-title`,
							concept.title
						)}
					</li>
				{/each}
			{/each}
			<li class="tag">
				<span>Sources</span><span class="leader"></span>{@render pageOf(SOURCES_MARK, 'sources', 'Sources')}
			</li>
		</ol>
	</section>

	{#each topics as topic, t (topic.tag)}
		<section class="opener" aria-labelledby="part-{topic.tag}">
			<p class="count">Part {t + 1} of {topics.length}</p>
			<h1 id="part-{topic.tag}" data-mark={tagMark(topic.tag)}>{topic.name}</h1>
			<ol>
				{#each topic.concepts as concept (concept.id)}
					<li>
						<span>{concept.title}</span>{@render pageOf(conceptMark(concept.id), `${concept.id}-title`, concept.title)}
					</li>
				{/each}
			</ol>
		</section>

		{#each topic.concepts as concept (concept.id)}
			<div class="concept">
				<PrintedConcept
					{concept}
					idPrefix="{concept.id}-"
					mark={conceptMark(concept.id)}
					sharedSource={(url: string) => byUrl.get(url)} />
			</div>
		{/each}
	{/each}

	<section class="sources" aria-labelledby="sources">
		<h1 id="sources" data-mark={SOURCES_MARK}>Sources</h1>
		{#each sources as group (group.publisher)}
			<h2>{group.publisher}</h2>
			<ol start={group.sources[0].number}>
				{#each group.sources as { source, concepts, number } (source.url)}
					<li id={sourceId(number)}>
						<span class="title">{source.title}</span>{source.author ? `, ${source.author}` : ''}.
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
						<a href={source.url} rel="external">{shownAddress(source.url)}</a>
						<span class="cited">
							{concepts.length > 1 ? 'pp.' : 'p.'}
							{#each concepts as id, i (id)}{i > 0 ? ', ' : ''}<a
									class="page"
									href="#{id}-title"
									aria-label="{titles.get(id)}, page"
									data-page-of={conceptMark(id)}></a
								>{/each}
						</span>
					</li>
				{/each}
			</ol>
		{/each}
		<p class="home">{BOOK_TITLE} by {BOOK_AUTHOR}. <a href={HOME} rel="external">{home}</a></p>
	</section>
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
	.concept,
	.sources {
		break-before: page;
	}

	@media screen {
		.contents,
		.opener,
		.concept,
		.sources {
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
		font: 500 15pt / 1 var(--fc-font-title);
	}

	/* A set size, since the mark's rings draw past its box and would otherwise reach the title. */
	.mark {
		display: grid;
		flex: 1;
		place-items: center;
		min-height: 0;
	}

	.mark :global(svg) {
		width: 5in;
	}

	.cover h1 {
		font: 500 57pt / 1.02 var(--fc-font-title);
		letter-spacing: -0.01em;
	}

	.author {
		margin-top: 9pt;
		font: 500 18pt / 1.2 var(--fc-font-title);
		color: var(--fc-muted);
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
		color: inherit;
		text-decoration: none;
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

	.sources h1 {
		margin-bottom: 9pt;
		font: 500 28pt / 1.1 var(--fc-font-title);
	}

	.sources h2 {
		margin: 18pt 0 6pt;
		padding-bottom: 4pt;
		border-bottom: 1px solid var(--fc-fg);
		font: 600 12pt / 1.2 var(--fc-font-title);
		break-after: avoid;
	}

	/* Numbered through the book: a concept's text cites a source by its number here. */
	.sources ol {
		padding-left: 22pt;
		list-style: decimal;
		font-size: 9.5pt;
		line-height: 1.4;
	}

	.sources li + li {
		margin-top: 4pt;
	}

	.sources li::marker {
		color: var(--fc-muted);
		font-variant-numeric: tabular-nums;
	}

	.sources li {
		break-inside: avoid;
	}

	.sources .title {
		font-weight: 500;
	}

	.sources a {
		font-family: var(--fc-font-mono);
		font-size: 8.5pt;
		color: var(--fc-muted);
		overflow-wrap: anywhere;
	}

	.sources a.page {
		font-family: inherit;
		font-size: inherit;
		color: inherit;
	}

	.cited {
		color: var(--fc-muted);
		font-variant-numeric: tabular-nums;
	}

	.sources .home {
		margin-top: 24pt;
		padding-top: 8pt;
		border-top: 1px solid var(--fc-line);
		font-size: 10pt;
	}

	.sources .home a {
		font-size: 10pt;
	}
</style>
