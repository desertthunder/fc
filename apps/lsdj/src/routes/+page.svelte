<script lang="ts">
	const tagline = 'MIDI to LSDj sequencing';
	const description = 'This site turns a MIDI file into the buttons to press to enter the song in LSDj.';
</script>

<svelte:head>
	<title>midi to lsdj</title>
	<meta name="description" content={description} />
	<meta property="og:title" content="midi to lsdj" />
	<meta property="og:description" content={tagline} />
	<meta property="og:url" content="https://lsdj.functionalcomposer.dev/" />
</svelte:head>

<main>
	<h1>{tagline}</h1>
	<!-- TODO: replace this with the song picker and the steps. -->
	<p>{description}</p>
</main>

<style>
	main {
		width: 100%;
		max-width: 75rem;
		margin: 0 auto;
		padding: var(--fc-space-4);
	}

	h1 {
		margin: 0 0 var(--fc-space-2);
		font-size: var(--fc-text-xl);
		font-weight: 600;
	}

	p {
		margin: 0;
		line-height: 1.5;
	}

	@media (max-width: 40rem) {
		main {
			padding: var(--fc-space-3);
		}
	}
</style>
