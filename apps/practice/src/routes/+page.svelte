<script lang="ts">
	import { RingMark } from '@fc/ui';
</script>

<svelte:head>
	<title>practice: functional composer</title>
	<meta name="description" content="Practice drills for keys and practice pad, from Functional Composer." />
</svelte:head>

<main>
	<div class="mark"><RingMark spin intro /></div>
	<h1>practice</h1>
	<p>
		Drills for keys and practice pad are being built. Lessons will be free and the same for everyone, and your schedule
		will stay in your browser.
	</p>
	<p><a href="https://functionalcomposer.dev">functionalcomposer.dev</a></p>
</main>

<style>
	main {
		display: grid;
		align-content: center;
		gap: var(--fc-space-4);
		min-height: 100dvh;
		max-width: 32rem;
		margin: 0 auto;
		padding: var(--fc-space-8) var(--fc-space-6);
	}

	.mark {
		width: 7rem;
	}

	h1 {
		margin: 0;
		font: 500 var(--fc-text-2xl) / 1 var(--fc-font-title);
	}

	p {
		margin: 0;
		color: var(--fc-muted);
		line-height: 1.5;
	}

	a {
		color: var(--fc-accent);
		font-family: var(--fc-font-mono);
		font-size: var(--fc-text-sm);
	}
</style>
