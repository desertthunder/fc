<script lang="ts" module>
	/** Stops the example playing anywhere on the page, so starting one never plays over another. */
	let stopPlaying: (() => void) | null = null;
</script>

<script lang="ts">
	import { Button } from '@fc/ui';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { engine, loadPads, loadPiano } from '#lib/audio.js';
	import { exampleRange, planExample, startExample } from '#lib/examples.js';
	import type { ExampleFigure } from '#lib/concepts/content.js';
	import type { Instrument } from '#lib/progress.js';

	type Props = {
		example: ExampleFigure;
		/** The instrument the page shows, whose voice the example plays in. */
		instrument: Instrument;
	};

	let { example, instrument }: Props = $props();

	let playing = $state(false);
	let stop = () => {};

	const play = () => {
		stopPlaying?.();
		const playback = startExample(engine, planExample(example, instrument));
		if (!playback) return;
		playing = true;
		stop = playback.stop;
		stopPlaying = playback.stop;
		void playback.done.then(() => {
			if (stopPlaying === playback.stop) stopPlaying = null;
			if (stop === playback.stop) playing = false;
		});
	};

	onMount(() => {
		const range = exampleRange(example);
		if (range && instrument !== 'guitar' && instrument !== 'ukulele') void loadPiano(range[0], range[1], resolve('/'));
		if (example.steps.some((step) => step.hit)) void loadPads(resolve('/'));
		return () => stop();
	});
</script>

<div class="example">
	{#if playing}
		<Button icon="i-bi-stop-fill" onclick={() => stop()} aria-label="Stop {example.title}">Stop</Button>
	{:else}
		<Button icon="i-bi-play-fill" onclick={play} aria-label="Play {example.title}">Play</Button>
	{/if}
	<span class="title">{example.title}</span>
	<span class="detail">{example.detail}</span>
</div>

<style>
	.example {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.625rem var(--fc-space-4);
		margin: var(--fc-space-2) 0;
		padding: var(--fc-space-3) var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
	}

	.title {
		font-size: 0.9375rem;
		font-weight: 500;
	}

	.detail {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}
</style>
