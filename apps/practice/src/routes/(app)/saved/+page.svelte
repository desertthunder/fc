<script lang="ts">
	import { Button } from '@fc/ui';
	import { resolve } from '$app/paths';
	import LinkButton from '#lib/components/LinkButton.svelte';
	import SaveButton from '#lib/components/SaveButton.svelte';
	import { formatScore } from '#lib/describe.js';
	import { conceptOfDrill, findDrill } from '#lib/concepts/index.js';
	import type { LessonDrill } from '#lib/concepts/content.js';
	import { practice } from '#lib/practice.svelte.js';
	import { exportFileName, exportPractice, importPractice } from '#lib/progress-store.js';
	import { bestScore, lastTake, type PracticeData, recentDrills, removeSaved } from '#lib/progress.js';

	/** Drills by id, leaving out any id that no concept has any more. */
	const drillsOf = (ids: readonly string[]) =>
		ids.map((id) => findDrill(id)).filter((drill): drill is LessonDrill => drill !== undefined);

	const saved = $derived(drillsOf(practice.data.saved));
	const recent = $derived(drillsOf(recentDrills(practice.data)));

	/** What a row says about a drill's tempo and scores. An ear drill has no tempo. */
	const row = (drill: LessonDrill) => {
		const take = lastTake(practice.data, drill.id);
		const best = bestScore(practice.data, drill.id);
		return {
			concept: conceptOfDrill(drill.id),
			bpm: drill.settings.type === 'ear' ? null : (take?.bpm ?? drill.bpm),
			last: take ? (take.score === null ? 'Played' : formatScore(take.score)) : 'Not played',
			best: best === null ? (take ? 'Not graded' : 'None') : formatScore(best)
		};
	};

	const saveFile = () => {
		const url = URL.createObjectURL(new Blob([exportPractice(practice.data)], { type: 'application/json' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = exportFileName(practice.today);
		link.click();
		URL.revokeObjectURL(url);
	};

	let picker = $state<HTMLInputElement>();
	/** A file that has been read and is waiting for the person to confirm it should replace what is saved. */
	let incoming = $state<PracticeData | null>(null);
	let importError = $state('');

	const readFile = async () => {
		const file = picker?.files?.[0];
		if (!file) return;
		importError = '';
		try {
			incoming = importPractice(await file.text());
		} catch (error) {
			incoming = null;
			importError = error instanceof Error ? error.message : 'This file could not be read.';
		}
		if (picker) picker.value = '';
	};
	const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;
	const confirmImport = () => {
		if (incoming) practice.replace(incoming);
		incoming = null;
	};
</script>

<svelte:head>
	<title>Saved: practice</title>
	<meta name="description" content="The drills you saved, the ones you played last, and your data." />
</svelte:head>

{#snippet drillRow(drill: LessonDrill, isSavedList: boolean)}
	{@const about = row(drill)}
	<li>
		<div class="what">
			<span class="title">{drill.title}</span>
			{#if about.concept}
				<span class="from">
					From <a href={resolve('/(app)/concepts/[id]', { id: about.concept.id })}>{about.concept.title}</a>
				</span>
			{/if}
		</div>
		<span class="cell">
			{#if about.bpm === null}<span class="visually-hidden">No tempo</span>{:else}<span class="visually-hidden">
					Tempo
				</span>
				{about.bpm} bpm{/if}
		</span>
		<span class="cell"><span class="visually-hidden">Last</span> {about.last}</span>
		<span class="cell"><span class="visually-hidden">Best</span> {about.best}</span>
		<span class="actions">
			{#if isSavedList}
				<Button onclick={() => practice.update((data) => removeSaved(data, drill.id))}>Remove</Button>
			{:else}
				<SaveButton drillId={drill.id} />
			{/if}
			<LinkButton href={resolve(`/(app)/play?drill=${drill.id}`)}>Start</LinkButton>
		</span>
	</li>
{/snippet}

{#snippet head()}
	<div class="head" aria-hidden="true">
		<span>Drill</span><span>Tempo</span><span>Last</span><span>Best</span><span></span>
	</div>
{/snippet}

<main>
	<h1>Saved</h1>

	<section aria-labelledby="saved-drills">
		<h2 id="saved-drills">Saved drills</h2>
		{#if practice.ready}
			{#if saved.length}
				{@render head()}
				<ul>
					{#each saved as drill (drill.id)}{@render drillRow(drill, true)}{/each}
				</ul>
			{:else}
				<p class="empty">No saved drills. Save a drill from any concept.</p>
			{/if}
		{/if}
	</section>

	{#if practice.ready && recent.length}
		<section aria-labelledby="recent">
			<h2 id="recent">Recently played</h2>
			{@render head()}
			<ul>
				{#each recent as drill (drill.id)}{@render drillRow(drill, false)}{/each}
			</ul>
		</section>
	{/if}

	<section class="file" aria-labelledby="your-data">
		<h2 id="your-data">Your data</h2>
		<p>Your saved drills, scores and card answers are saved in this browser only.</p>
		<div class="buttons">
			<Button onclick={saveFile} disabled={!practice.ready}>Export</Button>
			<Button onclick={() => picker?.click()} disabled={!practice.ready}>Import</Button>
			<input bind:this={picker} type="file" accept="application/json,.json" hidden onchange={readFile} />
		</div>
		{#if incoming}
			<div class="confirm" role="alertdialog" aria-label="Replace saved progress">
				<p>
					This file has {plural(incoming.takes.length, 'take')} and {plural(incoming.reviews.length, 'card answer')}.
					Replace what is saved here with it?
				</p>
				<div class="buttons">
					<Button variant="primary" onclick={confirmImport}>Replace</Button>
					<Button onclick={() => (incoming = null)}>Cancel</Button>
				</div>
			</div>
		{/if}
		{#if importError}<p class="error" role="alert">{importError}</p>{/if}
	</section>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: 2.25rem;
		max-width: 67.5rem;
		margin: 0 auto;
		padding: 2.5rem var(--fc-space-8) var(--fc-space-16);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	h2 {
		margin: 0 0 0.875rem;
		font-size: 1.3125rem;
		font-weight: 500;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.head,
	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 4.5rem 5rem 5rem 9.5rem;
		gap: var(--fc-space-1) 1.25rem;
		align-items: center;
		padding-inline: var(--fc-space-3);
	}

	.head {
		padding-bottom: var(--fc-space-2);
		border-bottom: 1px solid var(--fc-edge);
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	li {
		padding-block: var(--fc-space-3);
		border-bottom: 1px solid var(--fc-line);
	}

	.what {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.title {
		font-size: 1rem;
		font-weight: 500;
	}

	.from,
	.cell {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	a {
		color: var(--fc-accent);
	}

	.actions {
		display: inline-flex;
		justify-content: flex-end;
		gap: var(--fc-space-2);
	}

	.empty,
	.file p {
		margin: 0;
		color: var(--fc-muted);
	}

	.file {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--fc-space-3);
		padding-top: 1.25rem;
		border-top: 1px solid var(--fc-line);
	}

	.file h2 {
		margin: 0;
		font-size: 1.125rem;
	}

	.buttons {
		display: flex;
		gap: var(--fc-space-2);
	}

	.confirm {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		padding: var(--fc-space-3);
		border: 1px solid var(--fc-accent);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
	}

	.file .confirm p {
		color: var(--fc-fg);
	}

	.file .error {
		color: var(--fc-pink);
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (max-width: 40rem) {
		main {
			padding-inline: var(--fc-space-4);
		}

		.head {
			display: none;
		}

		li {
			grid-template-columns: repeat(3, auto) 1fr;
		}

		.what,
		.actions {
			grid-column: 1 / -1;
		}

		.actions {
			justify-content: flex-start;
		}

		.visually-hidden {
			position: static;
			width: auto;
			height: auto;
			clip-path: none;
		}
	}
</style>
