<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		/** Names the bar for screen readers. */
		label: string;
		/** Buttons, which share the width. Each is at least 44 px tall. */
		children: Snippet;
	};

	let { label, children }: Props = $props();
</script>

<!-- A bar of large buttons along the bottom of a phone screen. -->
<div class="bar" role="toolbar" aria-label={label}>
	{@render children()}
</div>

<style>
	.bar {
		display: flex;
		align-items: stretch;
		border-top: 1px solid var(--fc-line);
		background: var(--fc-raised);
		padding-bottom: env(safe-area-inset-bottom);
	}

	.bar > :global(button) {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.125rem;
		min-width: 0;
		min-height: 3.5rem;
		margin: 0;
		padding: var(--fc-space-2);
		border: 0;
		border-left: 1px solid var(--fc-line);
		background: transparent;
		color: var(--fc-fg);
		font: 500 var(--fc-text-sm) var(--fc-font-ui);
		cursor: pointer;
	}

	.bar > :global(button:first-child) {
		border-left: 0;
	}

	.bar > :global(button:hover) {
		background: var(--fc-line);
	}

	.bar > :global(button:focus-visible) {
		outline: 2px solid var(--fc-fg);
		outline-offset: -2px;
	}
</style>
