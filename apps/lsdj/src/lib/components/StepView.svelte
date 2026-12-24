<script lang="ts">
	import { Button, Select } from '@fc/ui';
	import type { SongPlayer } from '#lib/song-player.svelte.js';
	import type { SongSteps } from '#lib/song-steps.svelte.js';
	import { toHex } from '#lib/lsdj-song.js';
	import { plainText } from '#lib/step-text.js';
	import PlayButton from './PlayButton.svelte';
	import StepLine from './StepLine.svelte';

	let { song, player }: { song: SongSteps; player: SongPlayer } = $props();

	const step = $derived(song.step);
	const count = $derived(song.steps.length);
	const doneCount = $derived(song.done.size);
	const choices = $derived(
		song.steps.map(({ id, title }) => ({ value: id, label: song.done.has(id) ? `${title} (done)` : title }))
	);

	let view = $state<HTMLElement>();
	let heading = $state<HTMLElement>();

	/** Opens a step and shows its start. On a phone the buttons are below a long step, so its start can be out of view. */
	const open = (go: () => void) => {
		go();
		if (view && view.getBoundingClientRect().top < 0) view.scrollIntoView({ block: 'start' });
	};

	/** Opens a step from another part of the page, and moves the focus here with it. */
	export const openStep = (id: string) => {
		song.goToStep(id);
		view?.scrollIntoView({ block: 'start' });
		heading?.focus({ preventScroll: true });
	};
</script>

<section aria-labelledby="step-title" bind:this={view}>
	<div class="place">
		<span>Step {song.index + 1} of {count}</span>
		<span>{doneCount === count ? 'All done' : `${doneCount} done`}</span>
	</div>
	<div
		class="progress"
		role="progressbar"
		aria-label="Steps done"
		aria-valuemin="0"
		aria-valuenow={doneCount}
		aria-valuemax={count}>
		<div style:width="{(doneCount / count) * 100}%"></div>
	</div>
	<h2 id="step-title" aria-live="polite" tabindex="-1" bind:this={heading}>{step.title}</h2>

	{#each step.text as text, index (index)}
		<StepLine {text} />
		{#if index === 0 && step.entries.length > 0}
			<table>
				<thead>
					<tr><th scope="col">Row</th><th scope="col">Note</th><th scope="col">Buttons</th></tr>
				</thead>
				<tbody>
					{#each step.entries as { row, note, buttons } (row)}
						<tr>
							<th scope="row">Row {toHex(row, 1)}</th>
							<td class="note">{note ?? '---'}</td>
							<td>{plainText(buttons)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	{/each}

	<div class="buttons">
		<Button disabled={song.isFirst} onclick={() => open(() => song.goTo(song.index - 1))}>Back</Button>
		<Button variant="primary" onclick={() => open(() => song.finishStep())}>
			{song.isLast ? 'Done' : 'Done, next'}
		</Button>
		<Button disabled={song.isLast} onclick={() => open(() => song.goTo(song.index + 1))}>Skip</Button>
		{#if step.bar !== undefined}
			<PlayButton {player} fitted={song.fitted} bar={step.bar}>Play bar {step.bar}</PlayButton>
		{/if}
	</div>
	<Select label="Go to a step" items={choices} bind:value={() => step.id, (id) => open(() => song.goToStep(id))} />
</section>

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.875rem;
		scroll-margin-top: var(--fc-space-3);
	}

	.place {
		display: flex;
		justify-content: space-between;
		gap: var(--fc-space-3);
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	.progress {
		height: 0.25rem;
		background: var(--fc-raised);
	}

	.progress div {
		height: 100%;
		background: var(--fc-accent);
	}

	h2 {
		margin: 0;
		font-size: var(--fc-text-xl);
		font-weight: 600;
		line-height: 1.25;
	}

	/* The focus only moves here to carry on from this place, so there is nothing to press. */
	h2:focus {
		outline: none;
	}

	table {
		justify-self: start;
		border-collapse: collapse;
		line-height: 1.5;
	}

	th,
	td {
		padding: 0.375rem var(--fc-space-4) 0.375rem 0;
		text-align: left;
		vertical-align: baseline;
	}

	th:last-child,
	td:last-child {
		padding-right: 0;
	}

	th {
		color: var(--fc-muted);
		font-weight: 400;
		white-space: nowrap;
	}

	thead th {
		padding-block: 0 var(--fc-space-1);
		font-size: var(--fc-text-sm);
	}

	.note {
		font-family: var(--fc-font-mono);
		font-weight: 500;
		white-space: nowrap;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
		padding-top: var(--fc-space-1);
	}
</style>
