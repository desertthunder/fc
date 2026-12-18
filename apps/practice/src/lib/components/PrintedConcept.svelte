<script lang="ts">
	import { resolve } from '$app/paths';
	import LessonFigure from '#lib/components/LessonFigure.svelte';
	import LinkedText from '#lib/components/LinkedText.svelte';
	import { findConcept, leadsTo, partsOf, tagName } from '#lib/concepts/index.js';
	import { type Concept, PART_NAMES } from '#lib/concepts/types.js';
	import type { LessonDrill, Section } from '#lib/concepts/content.js';
	import { isFigure } from '#lib/figures.js';
	import { headingSlug } from '#lib/lesson-text.js';
	import { type PrintBlock, printBlocks, shownAddress, SITE } from '#lib/print.js';
	import type { Instrument } from '#lib/progress.js';

	type Props = {
		concept: Concept;
		/**
		 * Put before every id the concept's page gives an element, so several concepts can share one document, as in the
		 * book, without one's source links jumping to another's sources.
		 */
		idPrefix?: string;
		/** Set on the title, so the book can find where it lands. */
		mark?: string;
		/**
		 * The id of a source's entry in a list the concept shares with others, such as the book's, and its number there.
		 * With it the concept prints no list of its own, and each citation shows and links to that number.
		 */
		sharedSource?: (url: string) => { id: string; number: number } | undefined;
	};

	let { concept, idPrefix = '', mark, sharedSource }: Props = $props();

	/** Where a citation number in the text points, and the number it shows. */
	const citation = (cite: number) => {
		const shared = sharedSource?.(concept.sources[cite - 1]?.url ?? '');
		return shared ? { target: shared.id, number: shared.number } : { target: idOf(`source-${cite}`), number: cite };
	};
	const parts = $derived(partsOf(concept));

	const builds = $derived(concept.buildsOn.flatMap((id) => findConcept(id) ?? []));
	const leads = $derived(leadsTo(concept.id).flatMap((id) => findConcept(id) ?? []));

	/** Each part's drills under its name, then the ear drills, leaving out a group with none. */
	const drillGroups = $derived(
		[
			...parts.map((instrument) => ({
				name: PART_NAMES[instrument],
				drills: concept.parts[instrument]?.drills ?? [],
				byEar: false
			})),
			{ name: 'By ear', drills: concept.ear, byEar: true }
		].filter((group) => group.drills.length > 0)
	);

	/**
	 * A part is a named page, and a new name starts a new page. The idea prints on the first part's pages and the
	 * drills, links and sources on the last part's, so only the start of a later part begins a page.
	 */
	const lastPart = $derived(parts.at(-1));

	const conceptPath = (target: Concept) => resolve('/(app)/concepts/[id]', { id: target.id });
	const address = $derived(`${SITE}${conceptPath(concept)}`);
	const idOf = (id: string) => `${idPrefix}${id}`;
</script>

{#snippet block(item: PrintBlock, instrument: Instrument)}
	{#if 'text' in item}
		<p>
			<LinkedText
				text={item.text}
				origin={SITE} />{#each (item.cites ?? []).map(citation) as { target, number } (target)}<sup>
					<a href="#{target}" aria-label="Source {number}">{number}</a>
				</sup>{/each}
		</p>
	{:else if item.kind === 'pack'}
		<div class="pack" style:--across={item.across}>
			{#each item.figures as figure, i (i)}
				<LessonFigure {figure} {instrument} printed />
			{/each}
		</div>
	{:else if isFigure(item)}
		<LessonFigure figure={item} {instrument} printed />
	{/if}
{/snippet}

<!-- A heading never ends a page: it is kept with the block under it, and a part's name with its first heading. -->
{#snippet sections(list: readonly Section[], instrument: Instrument, part?: string)}
	{#each list as section, s (s)}
		{@const items = printBlocks(section.blocks)}
		{@const lead = s === 0 ? part : undefined}
		{#if lead || section.heading}
			<div class="keep">
				{#if lead}<h2 class="part">{lead}</h2>{/if}
				{#if section.heading}
					{#if part}
						<h3 id={idOf(headingSlug(section.heading))}>{section.heading}</h3>
					{:else}
						<h2 id={idOf(headingSlug(section.heading))}>{section.heading}</h2>
					{/if}
				{/if}
				{#if items[0]}{@render block(items[0], instrument)}{/if}
			</div>
			{#each items.slice(1) as item, i (i)}{@render block(item, instrument)}{/each}
		{:else}
			{#each items as item, i (i)}{@render block(item, instrument)}{/each}
		{/if}
	{/each}
{/snippet}

{#snippet links(id: string, title: string, list: readonly Concept[])}
	{#if list.length > 0}
		<section aria-labelledby={idOf(id)}>
			<h2 id={idOf(id)} class="small">{title}</h2>
			<ul class="plain">
				{#each list as other (other.id)}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved in conceptPath -->
					<li><a href="{SITE}{conceptPath(other)}">{other.title}</a></li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

{#snippet drillList(list: readonly LessonDrill[], byEar: boolean)}
	<ul class="drills">
		{#each list as drill (drill.id)}
			<li>
				<span class="title">{drill.title}</span>
				{#if !byEar}<span class="meta">{drill.bpm} bpm</span>{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<article class="concept">
	<div class="idea" style:page={parts[0]}>
		<header>
			<h1 id={idOf('title')} data-mark={mark}>{concept.title}</h1>
			{#if concept.aka.length > 0}<p class="aka">Also called {concept.aka.join(', ')}</p>{/if}
			<p class="tags">{concept.tags.map(tagName).join(' · ')}</p>
		</header>

		{@render sections(concept.sections, parts[0] ?? 'keys')}
	</div>

	{#each parts as instrument (instrument)}
		{@const part = concept.parts[instrument]}
		{#if part}
			<section class="part" style:page={instrument} aria-label={PART_NAMES[instrument]}>
				{@render sections(part.sections, instrument, PART_NAMES[instrument])}
			</section>
		{/if}
	{/each}

	<footer style:page={lastPart}>
		{#if drillGroups.length > 0 || builds.length > 0 || leads.length > 0}
			<div class="ends">
				{#if drillGroups.length > 0}
					<section aria-labelledby={idOf('drills')}>
						<h2 id={idOf('drills')} class="small">Drills on the site</h2>
						{#each drillGroups as group (group.name)}
							{#if drillGroups.length > 1}<h3 class="group">{group.name}</h3>{/if}
							{@render drillList(group.drills, group.byEar)}
						{/each}
					</section>
				{/if}
				<div class="related">
					{@render links('builds-on', 'Builds on', builds)}
					{@render links('leads-to', 'Leads to', leads)}
				</div>
			</div>
		{/if}

		{#if concept.sources.length > 0 && !sharedSource}
			<section aria-labelledby={idOf('sources')}>
				<h2 id={idOf('sources')} class="small">Sources</h2>
				<ol class="sources">
					{#each concept.sources as source, i (source.url)}
						<li id={idOf(`source-${i + 1}`)}>
							{source.title}{source.author ? `, ${source.author}` : ''}. {source.publisher}.
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
							<a href={source.url} rel="external">{shownAddress(source.url)}</a>
						</li>
					{/each}
				</ol>
			</section>
		{/if}

		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved in conceptPath -->
		<p class="address"><a href={address}>{shownAddress(address)}</a></p>
	</footer>
</article>

<style>
	.concept {
		display: flex;
		flex-direction: column;
		gap: 9pt;
	}

	header {
		display: flex;
		flex-direction: column;
		gap: 3pt;
		margin-bottom: 6pt;
	}

	h1 {
		margin: 0;
		font: 500 28pt / 1.1 var(--fc-font-title);
	}

	.aka,
	.tags {
		margin: 0;
		color: var(--fc-muted);
	}

	.tags {
		font-size: 9pt;
	}

	p {
		margin: 0;
	}

	a {
		color: var(--fc-accent);
	}

	sup {
		line-height: 0;
	}

	sup a {
		margin-left: 1pt;
		font-size: 7pt;
		color: var(--fc-muted);
		text-decoration: none;
	}

	h2,
	h3 {
		margin: 6pt 0 0;
		font-size: 13.5pt;
		font-weight: 600;
		line-height: 1.3;
		break-after: avoid;
	}

	.keep {
		display: flex;
		flex-direction: column;
		gap: 9pt;
		break-inside: avoid;
	}

	.idea,
	.part {
		display: flex;
		flex-direction: column;
		gap: 9pt;
	}

	/* On screen a rule marks where a part starts; on paper each part starts a page. */
	h2.part {
		padding-top: 9pt;
		border-top: 1px solid var(--fc-edge);
		font: 500 18pt / 1.2 var(--fc-font-title);
	}

	@media print {
		h2.part {
			padding-top: 0;
			border-top: none;
		}
	}

	.pack {
		display: grid;
		grid-template-columns: repeat(var(--across), minmax(0, 1fr));
		gap: 12pt 15pt;
		align-items: start;
		break-inside: avoid;
	}

	footer {
		display: flex;
		flex-direction: column;
		gap: 12pt;
		margin-top: 12pt;
		font-size: 10pt;
		line-height: 1.45;
	}

	/* The rule goes with the drills and links, so it never ends a page on its own. */
	.ends {
		padding-top: 12pt;
		border-top: 1px solid var(--fc-edge);
		display: grid;
		grid-template-columns: 1.15fr 1fr;
		gap: 15pt 27pt;
		break-inside: avoid;
	}

	.related {
		display: flex;
		flex-direction: column;
		gap: 9pt;
	}

	h2.small {
		margin: 0 0 4pt;
		font-size: 9pt;
		color: var(--fc-muted);
	}

	h3.group {
		margin: 6pt 0 2pt;
		font-size: 9pt;
		font-weight: 500;
	}

	ul,
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.drills li {
		display: flex;
		justify-content: space-between;
		gap: 9pt;
		padding: 2pt 0;
		border-bottom: 1px solid var(--fc-line);
		break-inside: avoid;
	}

	.drills .title {
		font-weight: 500;
	}

	.drills .meta {
		flex-shrink: 0;
		color: var(--fc-muted);
	}

	.plain {
		display: flex;
		flex-direction: column;
		gap: 2pt;
	}

	.sources {
		display: flex;
		flex-direction: column;
		gap: 3pt;
		padding-left: 14pt;
		list-style: decimal;
	}

	.sources li {
		break-inside: avoid;
	}

	.sources a {
		font-family: var(--fc-font-mono);
		font-size: 8.5pt;
		color: var(--fc-muted);
		overflow-wrap: anywhere;
	}

	.address {
		font-family: var(--fc-font-mono);
		font-size: 9pt;
	}
</style>
