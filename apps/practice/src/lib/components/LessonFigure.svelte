<script lang="ts">
	import {
		ChordDiagram,
		CircleOfFifths,
		describeTab,
		Fretboard,
		type KeyMark,
		PianoKeys,
		Staff,
		TabStrip
	} from '@fc/ui';
	import ExampleBlock from '#lib/components/ExampleBlock.svelte';
	import RhythmFigure from '#lib/components/RhythmFigure.svelte';
	import { describeKeyboard, tabLines } from '#lib/figures.js';
	import type { Figure } from '#lib/concepts/content.js';
	import type { Instrument } from '#lib/progress.js';

	type Props = {
		figure: Figure;
		/** The instrument the page shows. An example plays in its voice. */
		instrument: Instrument;
	};

	let { figure, instrument }: Props = $props();

	/** No name for any pitch class, for a fretboard that asks for the note. */
	const UNNAMED: readonly string[] = Array.from({ length: 12 }, () => '');

	const HAND_MARKS: Record<'L' | 'R', KeyMark> = { L: 'leftHand', R: 'rightHand' };

	/** Before the figure is measured, as in the prerendered page, tab draws one bar a line so nothing overflows a phone. */
	let width = $state(0);
	const lines = $derived(figure.kind === 'tab' ? tabLines(width, figure.bars, figure.slots ?? 8) : []);
	const tabText = $derived(figure.kind === 'tab' ? `${figure.description}. ${describeTab(figure.bars)}` : '');
	const keyMarks = $derived(
		figure.kind === 'keyboard'
			? Object.fromEntries(
					figure.notes.map((note): [number, KeyMark] => [
						note.midi,
						note.hand ? HAND_MARKS[note.hand] : note.root ? 'root' : 'tone'
					])
				)
			: {}
	);
	const keyLabels = $derived(
		figure.kind === 'keyboard'
			? Object.fromEntries(figure.notes.map((note) => [note.midi, note.hand ?? note.name]))
			: {}
	);
</script>

{#if figure.kind === 'example'}
	<ExampleBlock example={figure} {instrument} />
{:else}
	<figure bind:clientWidth={width}>
		{#if figure.kind === 'chords'}
			<div class="chords" role="group" aria-label={figure.description}>
				{#each figure.chords as chord, i (i)}
					<div class="chord">
						<span class="name" aria-hidden="true">{chord.name}</span>
						<ChordDiagram
							label={chord.name}
							frets={chord.frets}
							fingers={chord.fingers}
							barre={chord.barre}
							base={chord.base} />
					</div>
				{/each}
				{#if figure.note}<p class="note">{figure.note}</p>{/if}
			</div>
		{:else if figure.kind === 'fretboard'}
			<div class="neck">
				<Fretboard
					label={figure.description}
					from={figure.from}
					to={figure.to}
					dots={figure.dots}
					harmonics={figure.harmonics}
					spans={figure.spans}
					names={figure.quiz ? UNNAMED : undefined} />
			</div>
		{:else if figure.kind === 'keyboard'}
			<!-- A picture, not an instrument: its keys are out of the tab order and it reads out as one description. -->
			<div class="keyboard" role="img" aria-label={describeKeyboard(figure)}>
				<div inert>
					<PianoKeys from={figure.from} to={figure.to} marks={keyMarks} labels={keyLabels} />
				</div>
			</div>
		{:else if figure.kind === 'circle'}
			<CircleOfFifths label={figure.description} picked={figure.picked} />
		{:else if figure.kind === 'staff'}
			<div class="notation">
				<Staff label={figure.description} clef={figure.clef} key={figure.key} chords={figure.notes} />
			</div>
		{:else if figure.kind === 'rhythm'}
			<RhythmFigure {figure} />
		{:else if figure.kind === 'table'}
			<div class="table">
				<table>
					<thead>
						<tr>
							{#each figure.head as heading, i (i)}<th scope="col">{heading}</th>{/each}
						</tr>
					</thead>
					<tbody>
						{#each figure.rows as row, r (r)}
							<tr>
								{#each row as cell, i (i)}
									{#if i === 0}<th scope="row">{cell}</th>{:else}<td>{cell}</td>{/if}
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<div class="tab" role="img" aria-label={tabText}>
				{#each lines as bars, i (i)}
					<TabStrip label={figure.description} {bars} slots={figure.slots} noteNames={figure.noteNames} />
				{/each}
			</div>
		{/if}
		<figcaption>{figure.caption}</figcaption>
	</figure>
{/if}

<style>
	figure {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		min-width: 0;
		margin: var(--fc-space-2) 0;
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		--fc-tab-surface: var(--fc-raised);
	}

	.chords {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-3) 1.25rem;
	}

	.chord {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.125rem;
	}

	.name {
		font-weight: 600;
	}

	.note {
		flex: 1 1 13.75rem;
		margin: 0;
		font-size: var(--fc-text-sm);
		line-height: 1.55;
	}

	/* A long stretch of neck scrolls inside the figure rather than shrink until its dots are unreadable on a phone. */
	.neck {
		/* Without this the board's width still counts toward the page's, and the page scrolls instead. */
		contain: inline-size;
		overflow-x: auto;
	}

	.neck :global(.fretboard) {
		min-width: calc(var(--natural) * 0.65);
	}

	.tab {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
	}

	.table {
		overflow-x: auto;
	}

	/* A long line of notes scrolls rather than shrink its noteheads and names past reading on a phone. */
	.notation {
		contain: inline-size;
		overflow-x: auto;
	}

	.notation :global(.staff) {
		max-width: none;
	}

	.keyboard {
		contain: inline-size;
		--fc-key-height: 7rem;
	}

	/* The keys shrink to fit rather than scroll, since an inert keyboard cannot be scrolled by hand. */
	.keyboard :global(.keys) {
		min-width: 0;
	}

	.keyboard :global(.key) {
		cursor: default;
	}

	table {
		border-collapse: collapse;
		font-size: var(--fc-text-sm);
		line-height: 1.5;
	}

	th,
	td {
		padding: 0.375rem 1rem 0.375rem 0;
		border-bottom: 1px solid var(--fc-line);
		text-align: left;
		vertical-align: top;
	}

	thead th {
		color: var(--fc-muted);
		font-weight: 600;
	}

	tbody th {
		font-weight: 600;
	}

	tbody tr:last-child > * {
		border-bottom: none;
	}

	figcaption {
		font-size: var(--fc-text-sm);
		line-height: 1.5;
		color: var(--fc-muted);
	}
</style>
