<script lang="ts">
	import { Watermark } from '@fc/ui';
</script>

<svelte:head>
	<title>functional composer</title>
	<meta name="description" content="Live-coded music, tools and notes by Functional Composer." />
</svelte:head>

<main>
	<h1><Watermark /></h1>
	<p>Something is being composed here.</p>
</main>

<style>
	main {
		min-height: 100dvh;
		display: grid;
		place-content: center;
		gap: 0.5rem;
		text-align: center;
	}

	h1 {
		margin: 0;
		font-size: clamp(1.25rem, 5vw, 2.5rem);
		font-weight: 500;
	}

	p {
		margin: 0;
		color: var(--fc-muted);
	}
</style>
