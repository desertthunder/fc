<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, children }: { title: string; children: Snippet } = $props();

	const id = $props.id();
</script>

<section aria-labelledby={id}>
	<h2 {id}>{title}</h2>
	{@render children()}
</section>

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: 0.875rem;
		min-width: 0;
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
		line-height: 1.5;
		/* The name of a track can be one long word. */
		overflow-wrap: anywhere;
	}

	h2 {
		margin: 0;
		font-size: var(--fc-text-md);
		font-weight: 600;
	}

	section :global(p) {
		margin: 0;
	}

	section :global(.hint) {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}
</style>
