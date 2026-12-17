<script lang="ts">
	import { resolve } from '$app/paths';
	import { findConcept } from '#lib/concepts/index.js';

	/** The id of the concept that explains what a lookup page has picked. Nothing shows while it is unwritten. */
	let { id }: { id: string } = $props();

	const concept = $derived(findConcept(id));
</script>

{#if concept}
	<p class="read-about">
		Read about it in <a href={resolve('/(app)/concepts/[id]', { id: concept.id })}>{concept.title}</a>
	</p>
{/if}

<style>
	.read-about {
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	a {
		color: var(--fc-accent);
	}
</style>
