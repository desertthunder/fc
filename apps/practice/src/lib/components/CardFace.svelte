<script lang="ts">
	import LessonFigure from '#lib/components/LessonFigure.svelte';
	import LinkedText from '#lib/components/LinkedText.svelte';
	import type { CardSide } from '#lib/concepts/types.js';
	import { isFigure } from '#lib/figures.js';
	import type { Instrument } from '#lib/progress.js';

	type Props = {
		side: CardSide;
		/** The instrument the site is on. An example plays in its voice. */
		instrument: Instrument;
	};

	let { side, instrument }: Props = $props();
</script>

<div class="face">
	{#each side as block, i (i)}
		{#if isFigure(block)}
			<LessonFigure figure={block} {instrument} />
		{:else}
			<p><LinkedText text={block.text} /></p>
		{/if}
	{/each}
</div>

<style>
	.face {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		min-width: 0;
	}

	p {
		margin: 0;
		font-size: var(--fc-text-xl);
		font-weight: 500;
		line-height: 1.3;
		text-wrap: balance;
	}
</style>
