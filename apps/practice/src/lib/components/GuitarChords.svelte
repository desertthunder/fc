<!--
	@component
	The chords of a chord drill on guitar: a diagram for each bar of one time through, with the bar being played
	marked, and the strumming for that bar under them. A form longer than four bars, such as the twelve-bar blues, is
	laid out in rows of four.
-->
<script lang="ts">
	import type { Drill } from '@fc/drills';
	import { ChordDiagram } from '@fc/ui';
	import { chordPass, type GuitarPart, strumBar, strumName } from '../guitar';

	type Props = {
		drill: Drill;
		part: GuitarPart;
		/** The index of the event being played, or of the first one while stopped. */
		current: number;
		/** Where the take has got to, in beats, or `null` when stopped. */
		beat: number | null;
	};

	let { drill, part, current, beat }: Props = $props();

	const BEATS_PER_BAR = 4;
	const BARS_PER_ROW = 4;
	const COUNTS = ['1', '&', '2', '&', '3', '&', '4', '&'];

	const shown = $derived(chordPass(drill, current));
	const rows = $derived(shown.length > BARS_PER_ROW && shown.length % BARS_PER_ROW === 0);
	/** Progression and chord drills have a key, so each chord gets its roman numeral. Chord changes have none. */
	const numerals = $derived(drill.settings.type !== 'changes');
	const strum = $derived(strumBar(drill, part, current, beat));
	const name = $derived(strumName(drill));
</script>

<section aria-label="Chords">
	<ol class="chords" class:rows>
		{#each shown as index (index)}
			{@const event = drill.events[index]}
			{@const shape = part.shapes[index]}
			{@const now = index === current}
			<li class:now aria-current={now ? 'true' : undefined}>
				<span class="bar">
					Bar {Math.floor(event.beat / BEATS_PER_BAR) + 1}{#if now}<span class="mark">, now</span>{/if}
				</span>
				<div class="card">
					<div class="name">
						<span class="symbol">{event.label}</span>
						{#if numerals && event.detail}<span class="numeral">{event.detail}</span>{/if}
					</div>
					{#if shape}
						<ChordDiagram
							label={event.label}
							frets={shape.frets}
							fingers={shape.fingers}
							barre={shape.barre}
							base={shape.base} />
					{/if}
				</div>
			</li>
		{/each}
	</ol>

	{#if strum.strokes.length}
		<div class="strum">
			<span class="title">Strumming</span>
			<span class="aside">{name}</span>
		</div>
		<ol class="steps" aria-label="{name}: {strum.strokes.join(', ')}">
			{#each strum.strokes as stroke, step (step)}
				{@const now = step === strum.step}
				<li class:now aria-current={now ? 'step' : undefined}>
					<span class="count" aria-hidden="true">{COUNTS[step]}</span>
					<span class="stroke" class:miss={stroke === 'miss'} aria-hidden="true">
						{#if stroke === 'down'}
							<span class="i-bi-arrow-down"></span>
						{:else if stroke === 'up'}
							<span class="i-bi-arrow-up"></span>
						{/if}
					</span>
					<svg class="caret" aria-hidden="true" viewBox="0 0 10 6"><path d="M0 6 L5 0 L10 6 Z" /></svg>
				</li>
			{/each}
		</ol>
	{/if}
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		min-width: 0;
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chords {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-3);
	}

	.chords li {
		display: flex;
		flex: 1 1 7rem;
		flex-direction: column;
		gap: var(--fc-space-1);
		max-width: 10rem;
	}

	.rows {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--fc-space-2);
	}

	.rows li {
		max-width: none;
	}

	.rows .card {
		padding: var(--fc-space-2);
	}

	/* Four diagrams to a row may be narrower than they are drawn, so they shrink to fit. */
	.rows .card :global(svg) {
		max-width: 100%;
	}

	.bar,
	.numeral,
	.aside,
	.count {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.now .bar {
		color: var(--fc-fg);
	}

	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--fc-space-1);
		padding: var(--fc-space-2) var(--fc-space-3);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
	}

	.now .card {
		border: 2px solid var(--fc-blue);
		background: var(--fc-raised);
	}

	.name {
		display: flex;
		align-items: baseline;
		gap: var(--fc-space-2);
	}

	.symbol,
	.title {
		font-weight: 600;
	}

	.strum {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--fc-space-1) var(--fc-space-3);
		padding-top: var(--fc-space-2);
		border-top: 1px solid var(--fc-line);
	}

	.steps {
		display: flex;
		gap: var(--fc-space-1);
	}

	.steps li {
		display: flex;
		flex: 1 1 0;
		flex-direction: column;
		align-items: center;
		gap: var(--fc-space-1);
		min-width: 0;
	}

	.stroke {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 100%;
		height: 2rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
	}

	.stroke.miss {
		border-style: dashed;
		background: none;
	}

	.now .stroke {
		border-color: var(--fc-blue);
		background: var(--fc-blue);
		color: var(--fc-bg);
	}

	.caret {
		width: 0.7rem;
		height: 0.45rem;
		fill: var(--fc-fg);
		visibility: hidden;
	}

	.now .caret {
		visibility: visible;
	}
</style>
