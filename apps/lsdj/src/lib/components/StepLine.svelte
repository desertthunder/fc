<script lang="ts">
	import { type StepText, timesLabel } from '#lib/step-text.js';

	/** Held in a constant because the template drops a space at the end of a block. */
	const AND = ' + ';

	let { text }: { text: StepText } = $props();
</script>

<p>
	{#each text as part, index (index)}{#if typeof part === 'string'}{part}{:else}<span>
				{#if part.hold}<kbd>{part.hold}</kbd>{AND}{/if}<kbd>{part.button}</kbd>
			</span>{timesLabel(part)}{/if}{/each}
</p>

<style>
	p {
		max-width: 75ch;
		margin: 0;
		line-height: 1.6;
	}

	span {
		white-space: nowrap;
	}

	kbd {
		padding: 0.0625rem 0.375rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		font: 500 var(--fc-text-sm) var(--fc-font-ui);
	}
</style>
