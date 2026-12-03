<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import type { Snippet } from 'svelte';

	type Props = {
		text: string;
		/** Keys of a shortcut, shown after the text. */
		keys?: string[];
		side?: 'top' | 'right' | 'bottom' | 'left';
		/** The element the tooltip describes. Spread the given props onto it. */
		trigger: Snippet<[Record<string, unknown>]>;
	};

	let { text, keys = [], side = 'bottom', trigger }: Props = $props();
</script>

<Tooltip.Provider delayDuration={500}>
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				{@render trigger(props)}
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Portal>
			<Tooltip.Content class="fc-tip" sideOffset={6} {side}>
				{text}
				{#each keys as key (key)}<kbd>{key}</kbd>{/each}
			</Tooltip.Content>
		</Tooltip.Portal>
	</Tooltip.Root>
</Tooltip.Provider>

<style>
	:global(.fc-tip) {
		z-index: 60;
		display: inline-flex;
		align-items: center;
		gap: var(--fc-space-1);
		padding: 0.25rem var(--fc-space-2);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		color: var(--fc-fg);
		font: var(--fc-text-xs) var(--fc-font-ui);
		animation: fc-fade var(--fc-fast) var(--fc-ease);
	}

	kbd {
		padding: 0 0.3rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius-sm);
		color: var(--fc-muted);
		font: 0.6875rem / 1.4 var(--fc-font-mono);
	}

	@keyframes -global-fc-fade {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.fc-tip) {
			animation: none;
		}
	}
</style>
