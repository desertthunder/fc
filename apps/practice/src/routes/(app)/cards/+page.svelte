<script lang="ts">
	import { Button, Panel } from '@fc/ui';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ChipRadios from '#lib/components/ChipRadios.svelte';
	import {
		cardsIn,
		cardTopics,
		reviewedToday,
		sessionLine,
		sessionMix,
		toggleTopic,
		topicCounts
	} from '#lib/card-topics.js';
	import { allCards, cardShows } from '#lib/concepts/cards.js';
	import { tagName } from '#lib/concepts/index.js';
	import type { Tag } from '#lib/concepts/types.js';
	import { practice } from '#lib/practice.svelte.js';
	import { SESSION_SIZES, type SessionSize, setCardTopics, setSessionSize } from '#lib/progress.js';
	import { libraryHref } from '#lib/search/hrefs.js';

	const topics = cardTopics(allCards());
	const sizes = SESSION_SIZES.map((size) => ({ value: size, label: `${size} cards` }));

	/** Read once the page is in the browser, so a prerendered page does not bake in the build time. */
	let now = $state(0);
	$effect(() => {
		if (practice.ready) now = Date.now();
	});

	const settings = $derived(practice.data.settings);
	const cards = $derived(allCards().filter((card) => cardShows(card, settings.instrument)));
	const picked = $derived(settings.cardTopics);
	const counts = $derived(topicCounts(practice.data, cards, topics, now));
	const mix = $derived(sessionMix(practice.data, cardsIn(cards, picked), settings.sessionSize, now));
	const empty = $derived(mix.learning + mix.new + mix.known === 0);

	const isOn = (chip: Tag | 'all') => (chip === 'all' ? picked === 'all' : picked !== 'all' && picked.includes(chip));
	const press = (chip: Tag | 'all') => practice.update((data) => setCardTopics(data, toggleTopic(picked, chip)));

	/** The width of one part of a bar, as a share of the topic's cards. */
	const share = (part: number, total: number) => (total ? `${(100 * part) / total}%` : '0%');

	// TODO: link to the session page as a resolved route once it exists.
	// eslint-disable-next-line svelte/no-navigation-without-resolve -- built from a resolved path
	const start = () => goto(`${resolve('/(app)/cards')}/session`);
</script>

<svelte:head>
	<title>Cards: practice</title>
	<meta name="description" content="Flash cards on music theory, by topic, with how well you know each one." />
</svelte:head>

<main>
	<div class="title">
		<h1>Cards</h1>
		{#if practice.ready}<span class="today">Reviewed today: {reviewedToday(practice.data, now)}</span>{/if}
	</div>

	<Panel>
		<div class="pick">
			<div class="field">
				<span class="label" id="topics-label">Topics</span>
				<div class="chips" role="group" aria-labelledby="topics-label">
					{#each [{ id: 'all' as const, name: 'Everything' }, ...topics.map( (tag) => ({ id: tag, name: tagName(tag) }) )] as chip (chip.id)}
						<button
							type="button"
							class="chip"
							aria-pressed={practice.ready && isOn(chip.id)}
							disabled={!practice.ready}
							onclick={() => press(chip.id)}>
							{chip.name}
						</button>
					{/each}
				</div>
			</div>
			<ChipRadios
				label="Size"
				groups={[{ options: sizes }]}
				value={settings.sessionSize}
				onpick={(size: SessionSize) => practice.update((data) => setSessionSize(data, size))} />
			<div class="start">
				<Button variant="primary" disabled={!practice.ready || empty} onclick={start}>Start</Button>
				<span class="line" aria-live="polite">{practice.ready ? sessionLine(mix) : ''}</span>
			</div>
		</div>
	</Panel>

	<section aria-labelledby="progress">
		<h2 id="progress">Progress by topic</h2>
		<div class="key">
			<span><span class="swatch known"></span>Known: 90% sure you remember it</span>
			<span><span class="swatch learning"></span>Learning</span>
			<span><span class="swatch new"></span>New</span>
		</div>
		<ul>
			{#each topics as tag, i (tag)}
				{@const row = counts.get(tag) ?? { known: 0, learning: 0, new: 0 }}
				{@const total = row.known + row.learning + row.new}
				<li style:--row={i}>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- libraryHref resolves it -->
					<a href={libraryHref({ q: '', tag })}>{tagName(tag)}</a>
					<span class="bar" aria-hidden="true">
						{#if practice.ready}
							<span class="part known" style:width={share(row.known, total)}></span>
							<span class="part learning" style:width={share(row.learning, total)}></span>
						{/if}
					</span>
					<span class="counts" class:none={row.known + row.learning === 0}>
						{#if practice.ready}{row.known} known, {row.learning} learning, {row.new} new{/if}
					</span>
				</li>
			{/each}
		</ul>
		<p class="note">Technique has no cards: it is practiced in drills.</p>
	</section>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: 1.75rem;
		width: 100%;
		max-width: 61.25rem;
		box-sizing: border-box;
		margin: 0 auto;
		padding: 2.5rem var(--fc-space-8) 4.5rem;
	}

	.title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--fc-space-2) var(--fc-space-6);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	.today {
		color: var(--fc-muted);
	}

	.pick {
		display: flex;
		flex-direction: column;
		gap: 0.875rem;
		padding: var(--fc-space-2);
	}

	.field {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	.label {
		width: 5.5rem;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.chips {
		display: flex;
		flex: 1 1 18rem;
		flex-wrap: wrap;
		gap: var(--fc-space-1);
	}

	.chip {
		min-height: 2.25rem;
		padding: 0 0.625rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: inherit;
		font-size: var(--fc-text-sm);
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease),
			color var(--fc-fast) var(--fc-ease);
	}

	.chip:hover:not(:disabled) {
		border-color: var(--fc-accent);
	}

	.chip[aria-pressed='true'] {
		border-color: var(--fc-accent);
		background: var(--fc-accent);
		color: var(--fc-bg);
		font-weight: 600;
	}

	.chip:disabled {
		cursor: default;
	}

	.start {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-4);
		padding-left: 6.5rem;
	}

	.line {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	section {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	h2 {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 500;
	}

	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem 1.25rem;
		font-size: 0.8125rem;
		color: var(--fc-muted);
	}

	.key > span {
		display: inline-flex;
		align-items: center;
		gap: 0.4375rem;
	}

	.swatch {
		width: 0.875rem;
		height: 0.625rem;
		border-radius: var(--fc-radius);
	}

	.known {
		background: var(--fc-blue);
	}

	.learning {
		background: repeating-linear-gradient(135deg, var(--fc-purple) 0 3px, transparent 3px 6px);
		box-shadow: inset 0 0 0 1px var(--fc-purple);
	}

	.swatch.new {
		box-shadow: inset 0 0 0 1px var(--fc-edge);
	}

	ul {
		margin: 0;
		padding: 0;
		border-top: 1px solid var(--fc-edge);
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 12.5rem minmax(0, 1fr) 15.625rem;
		gap: var(--fc-space-2) var(--fc-space-6);
		align-items: center;
		padding: var(--fc-space-3);
		border-bottom: 1px solid var(--fc-line);
		animation: arrive var(--fc-base) var(--fc-ease) calc(var(--row) * 30ms) both;
	}

	li a {
		color: var(--fc-fg);
		text-decoration: none;
	}

	li a:hover {
		color: var(--fc-accent);
		text-decoration: underline;
	}

	.bar {
		display: flex;
		height: 0.625rem;
		overflow: hidden;
		border-radius: var(--fc-radius);
		box-shadow: inset 0 0 0 1px var(--fc-edge);
	}

	.part {
		flex: none;
		height: 100%;
		animation: grow var(--fc-slow) var(--fc-ease) calc(var(--row) * 30ms) both;
		transition: width var(--fc-base) var(--fc-ease);
	}

	@keyframes grow {
		from {
			width: 0;
		}
	}

	.counts {
		font-size: 0.84375rem;
	}

	.counts.none {
		color: var(--fc-muted);
	}

	.note {
		margin: 0;
		font-size: 0.84375rem;
		color: var(--fc-muted);
	}

	@media (max-width: 45rem) {
		main {
			padding-inline: var(--fc-space-4);
		}

		.label {
			width: 100%;
		}

		.start {
			padding-left: 0;
		}

		li {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.chip,
		.part {
			transition: none;
		}

		li,
		.part {
			animation: none;
		}
	}
</style>
