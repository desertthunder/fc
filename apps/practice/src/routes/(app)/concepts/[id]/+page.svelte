<script lang="ts">
	import { Segmented } from '@fc/ui';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { cardCounts, knownLine } from '#lib/card-progress.js';
	import CardBar from '#lib/components/CardBar.svelte';
	import LessonFigure from '#lib/components/LessonFigure.svelte';
	import LinkButton from '#lib/components/LinkButton.svelte';
	import LinkedText from '#lib/components/LinkedText.svelte';
	import SaveButton from '#lib/components/SaveButton.svelte';
	import { cardShows, conceptCards } from '#lib/concepts/cards.js';
	import { findConcept, leadsTo, partsOf, shownPart, tagName } from '#lib/concepts/index.js';
	import { type Concept, PART_NAMES, type PartInstrument } from '#lib/concepts/types.js';
	import { formatScore } from '#lib/describe.js';
	import { isFigure } from '#lib/figures.js';
	import { headingSlug } from '#lib/lesson-text.js';
	import type { LessonDrill, Section } from '#lib/concepts/content.js';
	import { practice } from '#lib/practice.svelte.js';
	import { libraryHref } from '#lib/search/hrefs.js';
	import { bestScore, setInstrument } from '#lib/progress.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const concept = $derived(data.concept);
	const parts = $derived(partsOf(concept));

	/**
	 * The instrument the address names with `?on=`. It is read after each navigation, in the browser, because the
	 * page is built ahead of time with no address to read.
	 */
	let on = $state<string | null>(null);
	afterNavigate(() => (on = page.url.searchParams.get('on')));

	const shown = $derived(shownPart(concept, practice.data.settings.instrument, on));
	const part = $derived(shown ? concept.parts[shown] : undefined);
	const drills = $derived(part?.drills ?? []);
	/** Examples in the idea play on the part shown, or on the saved instrument when the concept has no part. */
	const voice = $derived(shown ?? practice.data.settings.instrument);

	/** The cards a session started here studies: the concept's, on the instrument the site is on. */
	const cards = $derived(conceptCards(concept.id).filter((card) => cardShows(card, practice.data.settings.instrument)));
	/** Read once the page is in the browser, so a prerendered page does not bake in the build time. */
	let now = $state(0);
	$effect(() => {
		if (practice.ready) now = Date.now();
	});
	const counts = $derived(practice.ready ? cardCounts(practice.data, cards, now) : undefined);
	const rail = $derived(drills.length > 0 || concept.ear.length > 0 || cards.length > 0);

	const builds = $derived(concept.buildsOn.flatMap((id) => findConcept(id) ?? []));
	const leads = $derived(leadsTo(concept.id).flatMap((id) => findConcept(id) ?? []));

	/** Using the switch saves the choice for every concept page and puts it in the address. */
	const pick = (value: string) => {
		const instrument = value as PartInstrument;
		on = instrument;
		practice.update((saved) => setInstrument(saved, instrument));
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is resolved; only the search is added
		void replaceState(`${conceptHref(concept)}?on=${instrument}`, page.state);
	};

	/** A drill row's tempo and best score, such as "60 bpm, best 82%". An ear drill has no tempo. */
	const meta = (drill: LessonDrill, best: number | null, byEar: boolean) => {
		const score = best === null ? 'no best score yet' : `best ${formatScore(best)}`;
		const text = [byEar ? '' : `${drill.bpm} bpm`, practice.ready ? score : ''].filter(Boolean).join(', ');
		return text.charAt(0).toUpperCase() + text.slice(1);
	};

	const conceptHref = (target: Concept) => resolve('/(app)/concepts/[id]', { id: target.id });
</script>

<svelte:head>
	<title>{concept.title}: practice</title>
	<meta name="description" content={concept.summary} />
</svelte:head>

{#snippet sections(list: readonly Section[])}
	{#each list as section, s (s)}
		{#if section.heading}<h2 id={headingSlug(section.heading)}>{section.heading}</h2>{/if}
		{#each section.blocks as block, i (i)}
			{#if isFigure(block)}
				<LessonFigure figure={block} instrument={voice} />
			{:else}
				<p>
					<LinkedText text={block.text} />{#each block.cites ?? [] as cite (cite)}<sup>
							<a href="#source-{cite}" aria-label="Source {cite}">[{cite}]</a>
						</sup>{/each}
				</p>
			{/if}
		{/each}
	{/each}
{/snippet}

{#snippet links(id: string, title: string, list: readonly Concept[])}
	{#if list.length > 0}
		<section class="links" aria-labelledby={id}>
			<h2 {id}>{title}</h2>
			<ul>
				{#each list as other (other.id)}
					<li><a href={conceptHref(other)}>{other.title}</a></li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

{#snippet drillList(list: readonly LessonDrill[], byEar = false)}
	<ul class="drills" aria-labelledby={byEar ? 'by-ear' : undefined}>
		{#each list as drill (drill.id)}
			{@const best = bestScore(practice.data, drill.id)}
			<li>
				<span class="title">{drill.title}</span>
				<span class="meta">{meta(drill, best, byEar)}</span>
				<span class="actions">
					<SaveButton drillId={drill.id} />
					<LinkButton href={resolve(`/(app)/play?drill=${drill.id}`)}>Start</LinkButton>
				</span>
			</li>
		{/each}
	</ul>
{/snippet}

<main class="fc-print-paper" class:rail>
	<div class="text">
		<header>
			<div class="title">
				<h1>{concept.title}</h1>
				<span class="screen-only">
					<LinkButton href="/pdf/{concept.id}.pdf" download="{concept.id}.pdf" icon="i-bi-file-earmark-arrow-down">
						PDF
					</LinkButton>
				</span>
			</div>
			{#if concept.aka.length > 0}<p class="aka">Also called {concept.aka.join(', ')}</p>{/if}
			<ul class="tags" aria-label="Tags">
				{#each concept.tags as tag (tag)}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved in libraryHref -->
					<li><a href={libraryHref({ q: '', tag })}>{tagName(tag)}</a></li>
				{/each}
			</ul>
		</header>

		{@render sections(concept.sections)}

		{#if shown && part}
			<div class="switch">
				{#if parts.length > 1}
					<div class="screen-only">
						<Segmented
							label="Instrument"
							items={parts.map((instrument) => ({ value: instrument, label: PART_NAMES[instrument] }))}
							value={shown}
							onpick={pick} />
					</div>
				{/if}
				<p class="one" class:print-only={parts.length > 1}>{PART_NAMES[shown]}</p>
			</div>
			{@render sections(part.sections)}
		{/if}
	</div>

	{#if rail}
		<aside aria-label="Practice">
			{#if drills.length > 0 || concept.ear.length > 0}
				<h2 id="drills">Drills</h2>
				{#if drills.length > 0}{@render drillList(drills)}{/if}
				{#if concept.ear.length > 0}
					<h3 id="by-ear">By ear</h3>
					{@render drillList(concept.ear, true)}
				{/if}
			{/if}
			{#if cards.length > 0}
				<section class="cards" aria-labelledby="cards">
					<h2 id="cards">Cards</h2>
					<div class="row">
						<span class="line" aria-live="polite">{counts ? knownLine(counts) : ''}</span>
						<CardBar {counts} />
						<span class="actions">
							<LinkButton href={resolve(`/(app)/cards/session?concept=${concept.id}`)}>Study these cards</LinkButton>
						</span>
					</div>
				</section>
			{/if}
		</aside>
	{/if}

	<div class="after">
		{@render links('builds-on', 'Builds on', builds)}
		{@render links('leads-to', 'Leads to', leads)}

		{#if concept.sources.length > 0}
			<section class="sources" aria-labelledby="sources">
				<h2 id="sources">Sources</h2>
				<ol>
					{#each concept.sources as source, i (source.url)}
						<li id="source-{i + 1}">
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
							<a href={source.url} rel="external">{source.title}</a>{source.author ? `, ${source.author}` : ''}. {source.publisher}.
						</li>
					{/each}
				</ol>
			</section>
		{/if}
	</div>
</main>

<style>
	main {
		display: grid;
		grid-template-columns: minmax(0, 42rem);
		gap: var(--fc-space-8);
		justify-content: center;
		margin: 0 auto;
		padding: var(--fc-space-8) var(--fc-space-8) var(--fc-space-16);
	}

	/* From 900px the drills sit in a rail on the right that stays in view while the text scrolls. */
	@media (min-width: 900px) {
		main.rail {
			grid-template-columns: minmax(0, 42rem) minmax(16rem, 20rem);
			grid-template-areas: 'text rail' 'after rail';
			column-gap: 3rem;
		}

		.rail .text {
			grid-area: text;
		}

		.rail .after {
			grid-area: after;
		}

		.rail aside {
			grid-area: rail;
			align-self: start;
			position: sticky;
			top: var(--fc-space-8);
			max-height: calc(100vh - 2 * var(--fc-space-8));
			overflow-y: auto;
		}
	}

	.text,
	.after {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
		min-width: 0;
	}

	header {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	/* The button sits level with the heading's first line, and drops under it when the heading fills the row. */
	.title {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	.title .screen-only {
		margin-top: 0.5rem;
	}

	.aka {
		margin: 0;
		color: var(--fc-muted);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.tags a {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
		padding: 0.125rem 0.5rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
		text-decoration: none;
		transition: color var(--fc-fast) var(--fc-ease);
	}

	.tags a:hover {
		color: var(--fc-fg);
	}

	@media (prefers-reduced-motion: reduce) {
		.tags a {
			transition: none;
		}
	}

	a {
		color: var(--fc-accent);
	}

	.text p {
		margin: 0;
		font-size: 1.0625rem;
		line-height: 1.65;
	}

	h2 {
		margin: var(--fc-space-4) 0 0;
		font-size: 1.25rem;
		font-weight: 500;
	}

	sup a {
		margin-left: 0.125rem;
		font-size: var(--fc-text-xs);
		text-decoration: none;
	}

	.switch {
		margin-top: var(--fc-space-4);
		padding-top: var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
	}

	.switch .one {
		font-weight: 500;
	}

	aside {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	aside h2 {
		margin: 0;
		font-size: 1.0625rem;
	}

	aside h3 {
		margin: var(--fc-space-3) 0 0;
		font-size: 0.9375rem;
		font-weight: 500;
	}

	.drills {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.cards {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	.cards:not(:first-child) {
		margin-top: var(--fc-space-3);
	}

	.drills li,
	.cards .row {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		padding: 0.75rem var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.cards .row {
		gap: 0.625rem;
	}

	.cards .line {
		min-height: 1.5em;
		font-weight: 500;
	}

	.title {
		font-weight: 500;
	}

	.meta {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.actions {
		display: flex;
		gap: var(--fc-space-2);
		align-items: center;
	}

	.links ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2) var(--fc-space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.links a {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
	}

	.links h2,
	.sources h2 {
		margin: 0 0 var(--fc-space-2);
		font-size: 0.9375rem;
	}

	.sources {
		margin-top: var(--fc-space-4);
		padding-top: var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
	}

	.sources ol {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		margin: 0;
		padding-left: 1.25rem;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.sources li:target {
		color: var(--fc-fg);
	}

	@media (max-width: 40rem) {
		main {
			padding-inline: var(--fc-space-4);
		}

		h1 {
			font-size: 2rem;
		}
	}

	.print-only {
		display: none;
	}

	/* On paper the page is the text alone: the part shown on screen, named in place of the switch, and no drills. */
	@media print {
		main,
		main.rail {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: none;
			padding: 0;
		}

		.rail .text,
		.rail .after {
			grid-area: auto;
		}

		aside,
		.screen-only {
			display: none;
		}

		.print-only {
			display: block;
		}
	}
</style>
