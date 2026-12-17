<script lang="ts">
	import { afterNavigate, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import ChipRadios from '#lib/components/ChipRadios.svelte';
	import LinkButton from '#lib/components/LinkButton.svelte';
	import ResultBody from '#lib/components/ResultBody.svelte';
	import { CONCEPTS, conceptDrills, partsOf } from '#lib/concepts/index.js';
	import { PART_INSTRUMENTS, PART_NAMES, type PartInstrument, TAGS, type Tag } from '#lib/concepts/types.js';
	import { countDrills } from '#lib/describe.js';
	import { countConcepts, countResults, type LibraryAddress, libraryTopics, readLibraryAddress } from '#lib/library.js';
	import { practice } from '#lib/practice.svelte.js';
	import { BOOK_TITLE } from '#lib/print.js';
	import { setClosedTopics } from '#lib/progress.js';
	import { SEARCH_FILE } from '#lib/search/build.js';
	import { libraryHref, rowHref } from '#lib/search/hrefs.js';
	import { resultRows } from '#lib/search/links.js';
	import { loadSearchIndex, searchConcepts, type SearchIndex } from '#lib/search/search.js';
	import { searchShortcuts } from '#lib/search/shortcuts.js';

	/** Sections take their saved open or closed state without animating; only a change after that moves. */
	let settled = $state(false);
	onMount(() => {
		requestAnimationFrame(() => requestAnimationFrame(() => (settled = true)));
	});

	/**
	 * The book's page count, which the build writes beside the book once it is printed, after this page is built. Left
	 * out until it loads, and where there is no book, as in development.
	 */
	let bookPages = $state<number>();
	onMount(() => {
		fetch('/pdf/functional-music-theory.json')
			.then((response) => (response.ok ? response.json() : undefined))
			.then((book: { pages?: number } | undefined) => (bookPages = book?.pages))
			.catch(() => {});
	});

	const drillCount = CONCEPTS.reduce((sum, concept) => sum + conceptDrills(concept).length, 0);

	/** Read after each navigation, in the browser: the page is built ahead of time with no address to read. */
	let address = $state<LibraryAddress>({ q: '' });
	let index = $state<SearchIndex>();
	let failed = $state(false);

	const load = () => {
		if (index) return;
		failed = false;
		loadSearchIndex(resolve(SEARCH_FILE)).then(
			(loaded) => (index = loaded),
			() => (failed = true)
		);
	};

	afterNavigate(() => {
		address = readLibraryAddress(page.url.searchParams);
		if (address.q.trim()) load();
	});

	/** Every change to the search or the filters is kept in the address, without a new history entry. */
	const show = (next: LibraryAddress) => {
		address = next;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved in libraryHref
		void replaceState(libraryHref(next), page.state);
	};

	const query = $derived(address.q.trim());
	const filters = $derived({ tag: address.tag, instrument: address.on });
	const shortcuts = $derived(query ? searchShortcuts(query) : []);
	const rows = $derived(query && index ? resultRows(shortcuts, searchConcepts(index, query, filters)) : undefined);

	const topics = $derived(libraryTopics(address));
	const closed = $derived(new Set(practice.data.settings.closedTopics));
	const setClosed = (tags: readonly Tag[]) => practice.update((data) => setClosedTopics(data, tags));
	const toggle = (tag: Tag) =>
		setClosed(closed.has(tag) ? [...closed].filter((other) => other !== tag) : [...closed, tag]);

	/** Picking one tag shows its section open. */
	const pickTag = (value: string) => {
		const tag = value === 'all' ? undefined : (value as Tag);
		if (tag && closed.has(tag)) toggle(tag);
		show({ ...address, tag });
	};

	const pickInstrument = (value: string) =>
		show({ ...address, on: value === 'any' ? undefined : (value as PartInstrument) });

	const tagItems = [{ value: 'all', label: 'All' }, ...TAGS.map((tag) => ({ value: tag.id, label: tag.name }))];
	const instrumentItems = [
		{ value: 'any', label: 'Any' },
		...PART_INSTRUMENTS.map((instrument) => ({ value: instrument, label: PART_NAMES[instrument] }))
	];
</script>

<svelte:head>
	<title>Library: practice</title>
	<meta name="description" content="Every music concept, by topic: {TAGS.map((tag) => tag.name).join(', ')}." />
</svelte:head>

{#snippet grouped()}
	<div class="all">
		<button type="button" class="quiet" onclick={() => setClosed(TAGS.map((tag) => tag.id))}>Collapse all</button>
		<button type="button" class="quiet" onclick={() => setClosed([])}>Expand all</button>
	</div>
	{#each topics as topic (topic.tag)}
		{@const open = !closed.has(topic.tag)}
		<section aria-labelledby="topic-{topic.tag}">
			<h2>
				<button
					type="button"
					id="topic-{topic.tag}"
					aria-expanded={open}
					aria-controls="rows-{topic.tag}"
					onclick={() => toggle(topic.tag)}>
					<span class="chevron i-bi-chevron-right" class:open aria-hidden="true"></span>
					<span class="name">{topic.name}</span>
					<span class="count">{countConcepts(topic.concepts.length)}</span>
				</button>
			</h2>
			<div class="fold" class:open class:settled id="rows-{topic.tag}" inert={!open}>
				<ul class="rows">
					{#each topic.concepts as concept (concept.id)}
						{@const drills = conceptDrills(concept).length}
						<li>
							<span class="text">
								<a href={resolve('/(app)/concepts/[id]', { id: concept.id })}>{concept.title}</a>
								<span class="summary">{concept.summary}</span>
							</span>
							<span class="instruments">
								{#each partsOf(concept) as instrument (instrument)}
									<span class="instrument">{PART_NAMES[instrument]}</span>
								{/each}
							</span>
							<span class="drills" class:none={drills === 0}>{drills ? countDrills(drills) : 'No drills'}</span>
						</li>
					{/each}
				</ul>
			</div>
		</section>
	{/each}
{/snippet}

<main>
	<div>
		<h1>Library</h1>
		<p class="lead">{countConcepts(CONCEPTS.length)} with {countDrills(drillCount)}.</p>
	</div>

	<div class="find">
		<div class="field">
			<span class="i-bi-search icon" aria-hidden="true"></span>
			<input
				type="search"
				aria-label="Search concepts, chords and scales"
				placeholder="Search concepts, chords and scales"
				autocomplete="off"
				spellcheck="false"
				data-page-search
				value={address.q}
				onfocus={load}
				oninput={(event) => show({ ...address, q: event.currentTarget.value })} />
			<kbd aria-hidden="true">/</kbd>
		</div>
		<div class="book">
			<LinkButton
				href="/pdf/functional-music-theory.pdf"
				download="functional-music-theory.pdf"
				icon="i-bi-file-earmark-arrow-down">
				All concepts as one PDF
			</LinkButton>
			<span class="book-name">{BOOK_TITLE}{bookPages ? `, ${bookPages} pages` : ''}</span>
		</div>
		<ChipRadios label="Tag" groups={[{ options: tagItems }]} value={address.tag ?? 'all'} onpick={pickTag} />
		<ChipRadios
			label="Instrument"
			groups={[{ options: instrumentItems }]}
			value={address.on ?? 'any'}
			onpick={pickInstrument} />
	</div>

	{#if !query}
		{@render grouped()}
	{:else if failed}
		<p class="said" role="status">Search could not load. Check your connection and try again.</p>
		{@render grouped()}
	{:else if !rows}
		<p class="said" role="status">Loading</p>
	{:else if rows.length === 0}
		<p class="said" role="status">Nothing matches "{query}".</p>
		{@render grouped()}
	{:else}
		<p class="said" role="status">{countResults(rows.length)} for "{query}"</p>
		<ul class="results">
			{#each rows as row, i (i)}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved in hrefs.ts -->
				<li><a href={rowHref(row)}><ResultBody {row} /></a></li>
			{/each}
		</ul>
	{/if}
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-6);
		width: 100%;
		max-width: 67.5rem;
		margin: 0 auto;
		padding: 2.5rem var(--fc-space-8) var(--fc-space-16);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	.lead {
		margin: var(--fc-space-2) 0 0;
		color: var(--fc-muted);
	}

	.find {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	.field {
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
		padding: 0 3rem 0 2.75rem;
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

	kbd {
		position: absolute;
		right: var(--fc-space-4);
		padding: 0 0.375rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-sm);
		color: var(--fc-muted);
		font: var(--fc-text-xs) / 1.25rem var(--fc-font-ui);
		pointer-events: none;
	}

	.book {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-3);
	}

	.book-name {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	.said {
		margin: 0;
		color: var(--fc-muted);
	}

	.all {
		display: flex;
		justify-content: flex-end;
		gap: var(--fc-space-2);
	}

	.quiet {
		height: var(--fc-control);
		padding: 0 var(--fc-space-3);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: var(--fc-text-sm) var(--fc-font-ui);
		cursor: pointer;
	}

	.quiet:hover {
		background: var(--fc-raised);
	}

	section {
		display: flex;
		flex-direction: column;
	}

	section + section {
		margin-top: var(--fc-space-6);
	}

	h2 {
		margin: 0;
		border-bottom: 1px solid var(--fc-edge);
	}

	h2 button {
		display: flex;
		align-items: baseline;
		gap: var(--fc-space-3);
		width: 100%;
		min-height: 2.75rem;
		padding: var(--fc-space-2) 0;
		border: 0;
		background: transparent;
		color: var(--fc-fg);
		text-align: left;
		cursor: pointer;
	}

	h2 button:focus-visible {
		outline: 2px solid var(--fc-fg);
		outline-offset: 2px;
	}

	.chevron {
		align-self: center;
		color: var(--fc-muted);
		transition: transform var(--fc-fast) var(--fc-ease);
	}

	.chevron.open {
		transform: rotate(90deg);
	}

	.name {
		font: 500 1.75rem / 1.1 var(--fc-font-title);
	}

	.count {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
		font-weight: 400;
		white-space: nowrap;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/** A topic folds by animating its row track from 0fr to 1fr, so it opens to its content's own height. */
	.fold {
		display: grid;
		grid-template-rows: 0fr;
		visibility: hidden;
	}

	.fold.open {
		grid-template-rows: 1fr;
		visibility: visible;
	}

	.fold.settled {
		transition:
			grid-template-rows var(--fc-base) var(--fc-ease),
			visibility 0s linear var(--fc-base);
	}

	.fold.settled.open {
		transition:
			grid-template-rows var(--fc-base) var(--fc-ease),
			visibility 0s;
	}

	.fold > .rows {
		min-height: 0;
		overflow: hidden;
		opacity: 0;
		translate: 0 calc(-1 * var(--fc-space-2));
	}

	.fold.open > .rows {
		opacity: 1;
		translate: 0 0;
	}

	.fold.settled > .rows {
		transition:
			opacity var(--fc-base) var(--fc-ease),
			translate var(--fc-base) var(--fc-ease);
	}

	.rows {
		margin-inline: calc(-1 * var(--fc-space-3));
	}

	/** The title's link covers the whole row, so the row is one target. */
	.rows li {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 9rem 5rem;
		align-items: start;
		gap: var(--fc-space-2) var(--fc-space-6);
		padding: var(--fc-space-3);
		transition: background-color var(--fc-fast) var(--fc-ease);
	}

	/** The rule between rows lines up with the topic's, inside the row's hover fill. */
	.rows li + li::before {
		content: '';
		position: absolute;
		top: 0;
		right: var(--fc-space-3);
		left: var(--fc-space-3);
		border-top: 1px solid var(--fc-line);
	}

	.rows li:hover {
		background: var(--fc-raised);
	}

	.rows li:has(a:focus-visible) {
		outline: 2px solid var(--fc-accent);
		outline-offset: -2px;
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
		min-width: 0;
	}

	.rows a {
		color: var(--fc-fg);
		font-size: var(--fc-text-lg);
		font-weight: 600;
		line-height: 1.4;
		text-decoration: underline;
		text-decoration-color: transparent;
		text-underline-offset: 0.2em;
		transition: text-decoration-color var(--fc-fast) var(--fc-ease);
	}

	.rows a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.rows a:focus-visible {
		outline: none;
	}

	.rows li:hover a {
		text-decoration-color: currentcolor;
	}

	.summary {
		max-width: 60ch;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
		line-height: 1.5;
	}

	.drills {
		padding-top: 0.125rem;
		font-size: var(--fc-text-sm);
		font-variant-numeric: tabular-nums;
		line-height: 1.5rem;
		text-align: right;
		white-space: nowrap;
	}

	.drills.none {
		color: var(--fc-muted);
	}

	.instruments {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-1);
		padding-top: 0.125rem;
	}

	.instrument {
		padding: 0 0.375rem;
		border-radius: var(--fc-radius-sm);
		background: var(--fc-line);
		color: var(--fc-fg);
		font-size: var(--fc-text-xs);
		line-height: 1.5rem;
	}

	.results li {
		border-bottom: 1px solid var(--fc-line);
	}

	.results li:first-child {
		border-top: 1px solid var(--fc-line);
	}

	.results a {
		display: block;
		padding: var(--fc-space-3);
		text-decoration: none;
	}

	.results a:hover {
		background: var(--fc-raised);
	}

	@media (max-width: 45rem) {
		main {
			padding-inline: var(--fc-space-4);
		}

		.rows li {
			grid-template-columns: 1fr auto;
		}

		.text {
			grid-column: 1 / -1;
		}

		.instruments {
			padding-top: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.chevron,
		.rows li,
		.rows a,
		.fold.settled,
		.fold.settled.open,
		.fold.settled > .rows {
			transition: none;
		}
	}
</style>
