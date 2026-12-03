<script lang="ts">
	import { Popover } from 'bits-ui';
	import type { Snippet } from 'svelte';

	type Props = {
		open?: boolean;
		side?: 'top' | 'right' | 'bottom' | 'left';
		align?: 'start' | 'center' | 'end';
		/** The button that opens the popover. Spread the given props onto it. */
		trigger: Snippet<[Record<string, unknown>]>;
		children: Snippet;
	};

	let { open = $bindable(false), side = 'bottom', align = 'start', trigger, children }: Props = $props();
</script>

<Popover.Root bind:open>
	<Popover.Trigger>
		{#snippet child({ props })}
			{@render trigger(props)}
		{/snippet}
	</Popover.Trigger>
	<Popover.Portal>
		<Popover.Content class="fc-popover" sideOffset={6} {side} {align}>
			{@render children()}
		</Popover.Content>
	</Popover.Portal>
</Popover.Root>

<style>
	:global(.fc-popover) {
		z-index: 50;
		display: grid;
		gap: var(--fc-space-4);
		min-width: 12rem;
		padding: var(--fc-space-3);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		color: var(--fc-fg);
		font: var(--fc-text-sm) var(--fc-font-ui);
		outline: 0;
		animation: fc-drop var(--fc-fast) var(--fc-ease);
	}

	@keyframes -global-fc-drop {
		from {
			opacity: 0;
			translate: 0 -4px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.fc-popover) {
			animation: none;
		}
	}
</style>
