<!--
	@component
	The small search field in the header: a combobox whose list shows the first few results as each letter is typed.
	Enter with no result highlighted opens the Library with the search.
-->
<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ResultBody from './ResultBody.svelte';
	import { countResults } from '#lib/library.js';
	import { SEARCH_FILE } from '#lib/search/build.js';
	import { hasLookupPage, libraryHref, rowHref } from '#lib/search/hrefs.js';
	import { HEADER_RESULTS, resultRows } from '#lib/search/links.js';
	import { loadSearchIndex, searchConcepts, type SearchIndex } from '#lib/search/search.js';
	import { searchShortcuts } from '#lib/search/shortcuts.js';

	const id = $props.id();

	let query = $state('');
	let open = $state(false);
	/** The highlighted option, or -1 when none is. */
	let active = $state(-1);
	let index = $state<SearchIndex>();
	let failed = $state(false);

	const searching = $derived(query.trim() !== '');
	const shortcuts = $derived(searching ? searchShortcuts(query).filter(hasLookupPage) : []);
	const results = $derived(index && searching ? searchConcepts(index, query) : []);
	const rows = $derived(resultRows(shortcuts, results, HEADER_RESULTS));
	const total = $derived(shortcuts.length + results.length);
	const shown = $derived(open && searching && (index !== undefined || failed || rows.length > 0));

	/** Loaded the first time the field is focused, so a page that is never searched never fetches it. */
	const load = () => {
		if (index) return;
		failed = false;
		loadSearchIndex(resolve(SEARCH_FILE)).then(
			(loaded) => (index = loaded),
			() => (failed = true)
		);
	};

	const go = (href: string) => {
		open = false;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- every href here is resolved in hrefs.ts
		void goto(href);
	};

	const onkeydown = (event: KeyboardEvent) => {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			open = true;
			if (rows.length === 0) return;
			// The field itself is one more stop in the loop, after the last result and before the first.
			const stops = rows.length + 1;
			const step = event.key === 'ArrowDown' ? 1 : -1;
			active = ((active + 1 + step + stops) % stops) - 1;
		} else if (event.key === 'Enter') {
			if (!searching) return;
			event.preventDefault();
			go(active >= 0 && rows[active] ? rowHref(rows[active]) : libraryHref({ q: query.trim() }));
		} else if (event.key === 'Escape' && shown) {
			event.preventDefault();
			open = false;
			active = -1;
		}
	};

	afterNavigate(() => {
		query = '';
		open = false;
		active = -1;
	});
</script>

<div class="box" onfocusout={(event) => event.currentTarget.contains(event.relatedTarget as Node) || (open = false)}>
	<span class="i-bi-search icon" aria-hidden="true"></span>
	<input
		type="search"
		role="combobox"
		aria-label="Search concepts, chords and scales"
		aria-expanded={shown}
		aria-controls="{id}-list"
		aria-autocomplete="list"
		aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined}
		placeholder="Search"
		autocomplete="off"
		spellcheck="false"
		data-page-search
		bind:value={query}
		onfocus={load}
		oninput={() => {
			open = true;
			active = -1;
		}}
		{onkeydown} />
	<kbd aria-hidden="true">/</kbd>

	<div class="list" hidden={!shown}>
		<ul id="{id}-list" role="listbox" aria-label="Results">
			{#each rows as row, i (i)}
				<!-- Options are picked with the arrow keys from the field, so they take no focus of their own. -->
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<li
					id="{id}-{i}"
					role="option"
					aria-selected={i === active}
					onmousedown={(event) => event.preventDefault()}
					onclick={() => go(rowHref(row))}>
					<ResultBody {row} />
				</li>
			{/each}
		</ul>
		<p class="foot">
			{#if failed}Search could not load. Check your connection and try again.{:else if !index}Loading{:else if total === 0}Nothing
				matches "{query.trim()}".{:else}{countResults(total)}{/if}
		</p>
	</div>
	<p class="said" role="status">{shown && index ? countResults(total) : ''}</p>
</div>

<style>
	.box {
		position: relative;
		display: flex;
		align-items: center;
		width: 100%;
	}

	.icon {
		position: absolute;
		left: 0.625rem;
		color: var(--fc-muted);
		pointer-events: none;
	}

	input {
		width: 100%;
		height: var(--fc-control);
		padding: 0 2rem 0 2rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-bg);
		color: var(--fc-fg);
		font: var(--fc-text-sm) var(--fc-font-ui);
	}

	input:focus-visible {
		outline: 2px solid var(--fc-accent);
		outline-offset: -1px;
	}

	input::-webkit-search-cancel-button {
		display: none;
	}

	kbd {
		position: absolute;
		right: 0.5rem;
		padding: 0 0.3125rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-sm);
		color: var(--fc-muted);
		font: var(--fc-text-xs) / 1.125rem var(--fc-font-ui);
		pointer-events: none;
	}

	.list {
		position: absolute;
		top: calc(100% + var(--fc-space-1));
		left: 0;
		z-index: 10;
		width: max(100%, min(35rem, calc(100vw - 2rem)));
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-bg);
		box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 0.4);
	}

	.list[hidden] {
		display: none;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		padding: var(--fc-space-2) var(--fc-space-3);
		border-bottom: 1px solid var(--fc-line);
		cursor: pointer;
	}

	li:hover,
	li[aria-selected='true'] {
		background: var(--fc-raised);
	}

	/* Highlighted: a bar at the start as well as the fill, so it shows without color. */
	li[aria-selected='true'] {
		box-shadow: inset 3px 0 0 var(--fc-accent);
	}

	.foot {
		margin: 0;
		padding: var(--fc-space-2) var(--fc-space-3);
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	.said {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
