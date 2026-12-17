<!--
	@component
	What one search result says: a lookup page a shortcut opens, or a concept with the line that matched.
-->
<script lang="ts">
	import MarkedLine from './MarkedLine.svelte';
	import { tagName } from '#lib/concepts/index.js';
	import { PART_NAMES } from '#lib/concepts/types.js';
	import { type ResultRow, SHORTCUT_KINDS } from '#lib/search/links.js';
	import type { MatchKind } from '#lib/search/search.js';

	let { row }: { row: ResultRow } = $props();

	/** Said before the line that matched, so it is clear where in the concept it is. */
	const LINE_LABELS: Readonly<Record<MatchKind, string>> = {
		title: 'Also called',
		heading: 'Heading',
		drill: 'Drill',
		text: 'Text'
	};
</script>

{#if 'shortcut' in row}
	<span class="head">
		<span class="title">{row.shortcut.label}</span>
		<span class="tag">{SHORTCUT_KINDS[row.shortcut.page]}</span>
	</span>
{:else}
	{@const { concept, tag, instruments, kind, line } = row.result}
	{@const onTitle = kind === 'title' && line.map((part) => part.text).join('') === concept.title}
	<span class="head">
		<span class="title">
			{#if onTitle}<MarkedLine parts={line} />{:else}{concept.title}{/if}
		</span>
		<span class="tag">{tagName(tag)}</span>
		{#if instruments.length > 0}
			<span class="instruments">
				{#each instruments as instrument (instrument)}<span class="instrument">{PART_NAMES[instrument]}</span>{/each}
			</span>
		{/if}
	</span>
	<span class="line">
		{#if onTitle}{concept.summary}{:else}<span class="kind">{LINE_LABELS[kind]}:</span> <MarkedLine parts={line} />{/if}
	</span>
{/if}

<style>
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--fc-space-1) var(--fc-space-3);
	}

	.title {
		color: var(--fc-fg);
		font-size: var(--fc-text-md);
		font-weight: 500;
	}

	.tag {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	.instruments {
		display: flex;
		gap: var(--fc-space-1);
		margin-left: auto;
	}

	.instrument {
		padding: 0 0.375rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-sm);
		color: var(--fc-muted);
		font-size: var(--fc-text-xs);
		line-height: 1.25rem;
	}

	.line {
		display: block;
		margin-top: var(--fc-space-1);
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	.line :global(b),
	.title :global(b) {
		color: var(--fc-fg);
		font-weight: 700;
	}

	.kind {
		color: var(--fc-fg);
	}
</style>
