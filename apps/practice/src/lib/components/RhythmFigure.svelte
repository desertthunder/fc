<script lang="ts" module>
	/** The narrowest a step is drawn, in pixels, before its bar splits over another row. */
	const STEP_ROOM = 28;
	const PHONE_STEPS = 8;
</script>

<script lang="ts">
	import { BeatGrid } from '@fc/ui';
	import NoteValueSymbol from '#lib/components/NoteValueSymbol.svelte';
	import type { RhythmFigure } from '#lib/concepts/content.js';
	import {
		barGroups,
		barRows,
		countWords,
		describeRhythm,
		formatBeats,
		splitOf,
		valueBeats,
		valueName
	} from '#lib/rhythm-figure.js';

	type Props = { figure: RhythmFigure };

	let { figure }: Props = $props();

	/** Before the figure is measured, as in the prerendered page, a bar takes rows that fit a phone. */
	let width = $state(0);
	const split = $derived(splitOf(figure));
	const counts = $derived(countWords(split));
	const maxSteps = $derived(width > 0 ? Math.floor(width / STEP_ROOM) : PHONE_STEPS);
	const rowsOf = (bar: string) => barRows(barGroups(figure, bar), split, maxSteps);
	/**
	 * Each bar's rows. With a left hand, every row of the bar is a pair of lines, left above right, so the steps where
	 * both hands play sit one above the other.
	 */
	const bars = $derived(
		(figure.bars ?? []).map((bar, b) => {
			const right = rowsOf(bar);
			const left = figure.left?.[b];
			if (left === undefined) return right.map((runs) => [{ hand: undefined, runs }]);
			const leftRows = rowsOf(left);
			return right.map((runs, r) => [
				{ hand: 'L', runs: leftRows[r] ?? [] },
				{ hand: 'R', runs }
			]);
		})
	);
	/** Every row is measured against the longest, so a step is the same width in every bar. */
	const widest = $derived(
		Math.max(1, ...bars.flat(2).map((line) => line.runs.reduce((sum, run) => sum + run.steps.length, 0)))
	);
	const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
</script>

<div class="rhythm">
	{#if bars.length > 0}
		<!-- A picture: it reads out as one description, with each bar's hits as counts. -->
		<div class="bars" role="img" aria-label={describeRhythm(figure)} bind:clientWidth={width}>
			{#each bars as rows, b (b)}
				<div class="bar" aria-hidden="true">
					{#each rows as lines, r (r)}
						<div class="lines">
							{#each lines as line (line.hand)}
								<div class="row" class:hand={line.hand} style:--row-steps={widest}>
									{#if line.hand}
										<span class="hand-name">{line.hand}</span>
									{/if}
									{#each line.runs as run (run.firstBeat)}
										<div class="group" style:--run-steps={run.steps.length}>
											<BeatGrid steps={run.steps} beats={run.beats} firstBeat={run.firstBeat} {counts} />
										</div>
									{/each}
								</div>
							{/each}
						</div>
					{/each}
				</div>
			{/each}
		</div>
	{/if}
	{#if figure.values?.length}
		<ul class="values">
			{#each figure.values as value, v (v)}
				<li>
					<NoteValueSymbol {value} />
					<span class="name">{capitalized(valueName(value))}</span>
					<span class="beats">{formatBeats(valueBeats(value))}</span>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.rhythm {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
	}

	.bars {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	.bar {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		--fc-step-height: 2.25rem;
	}

	.lines {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
	}

	.row {
		display: flex;
		gap: var(--fc-space-4);
	}

	/* A hand's name takes a narrow column of its own, so both lines start their steps at the same place. */
	.hand-name {
		flex: 0 0 1rem;
		align-self: end;
		line-height: var(--fc-step-height);
		font-size: var(--fc-text-sm);
		font-weight: 600;
		color: var(--fc-muted);
	}

	.bar + .bar {
		padding-top: var(--fc-space-3);
		border-top: 1px solid var(--fc-line);
	}

	/* A group is drawn under a line of its own, so 3+2 reads apart from the beats inside each group. */
	.group {
		flex: 0 1 calc(100% * var(--run-steps) / var(--row-steps));
		min-width: 0;
		padding-top: var(--fc-space-2);
		border-top: 2px solid var(--fc-muted);
	}

	/* Counts are words to read, so they take the page's font rather than the grid's monospace. */
	.group :global(.grid) {
		font-family: inherit;
	}

	/* No timing notes and no foot here, so their rows go. */
	.group :global(.step) {
		grid-template-rows: 1rem 0.75rem var(--fc-step-height);
	}

	/* The right hand's line sits under the left's counts and group lines, so the two read as one bar. */
	.row.hand + .row.hand .group {
		padding-top: 0;
		border-top: none;
	}

	.row.hand + .row.hand .group :global(.step) {
		grid-template-rows: 0.75rem var(--fc-step-height);
	}

	.row.hand + .row.hand .group :global(.count) {
		display: none;
	}

	.group :global(.note),
	.group :global(.foot) {
		display: none;
	}

	/* An accented hit is a filled square as well as the accent mark above it. */
	.group :global(.accented .cell) {
		border-color: var(--fc-fg);
		background: var(--fc-fg);
		color: var(--fc-bg);
	}

	.values {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-3) var(--fc-space-6);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.values li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.125rem;
		min-width: 5rem;
		text-align: center;
	}

	.name {
		font-size: var(--fc-text-sm);
		font-weight: 600;
	}

	.beats {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}
</style>
