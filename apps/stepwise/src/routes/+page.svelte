<script lang="ts">
	import Stepwise from '@fc/stepwise/Stepwise.svelte';
	import { createWebAudioPlayer } from '@fc/stepwise/web-audio';
	import { onDestroy } from 'svelte';

	const player = createWebAudioPlayer();
	onDestroy(() => player.dispose());

	const description =
		'A step sequencer. Each row is a note in one key. Turn on cells to write a melody, and the loop plays it.';
</script>

<svelte:head>
	<title>stepwise</title>
	<meta name="description" content={description} />
	<meta property="og:title" content="stepwise" />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="https://step.functionalcomposer.dev/" />
</svelte:head>

<main>
	<h1 class="hidden">Stepwise</h1>
	<Stepwise {player} />
</main>

<style>
	main {
		width: 100%;
		max-width: 80rem;
		margin: 0 auto;
		padding: var(--fc-space-4);
		box-sizing: border-box;
	}

	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (max-width: 40rem) {
		main {
			padding: var(--fc-space-3);
		}
	}
</style>
