<script lang="ts">
	import { createAudioEngine } from '@fc/audio';
	import { Tonnetz, createWebAudioPlayer } from '@fc/tonnetz';
	import { onDestroy } from 'svelte';

	const player = createWebAudioPlayer({ engine: createAudioEngine() });
	onDestroy(() => player.stop());

	const description =
		'A geometric chord progression map. Chords that share two notes sit side by side. Tap chords to build a progression in one key and hear it loop.';
</script>

<svelte:head>
	<title>tonnetz</title>
	<meta name="description" content={description} />
	<meta property="og:title" content="tonnetz" />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="https://tntz.functionalcomposer.dev/" />
</svelte:head>

<main>
	<h1 class="hidden">Tonnetz</h1>
	<Tonnetz {player} />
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
