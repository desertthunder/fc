<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = HTMLAttributes<HTMLElement> & {
		/** Shown in a header row. Leave out for a panel with no header. */
		title?: string;
		/** Buttons at the right of the header row. */
		actions?: Snippet;
		/** A lighter fill and edge, for things that sit above the page such as menus. */
		raised?: boolean;
		children: Snippet;
	};

	let { title, actions, raised = false, children, ...rest }: Props = $props();
</script>

<section class="panel" class:raised {...rest}>
	{#if title || actions}
		<header>
			{#if title}<h2>{title}</h2>{/if}
			{#if actions}<div class="actions">{@render actions()}</div>{/if}
		</header>
	{/if}
	<div class="body">{@render children()}</div>
</section>

<style>
	.panel {
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
		background: var(--fc-bg);
	}

	.raised {
		border-color: var(--fc-edge);
		background: var(--fc-raised);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--fc-space-2);
		min-height: calc(var(--fc-control) + 0.5rem);
		padding: 0 var(--fc-space-1) 0 var(--fc-space-3);
		border-bottom: 1px solid var(--fc-line);
	}

	.raised header {
		border-color: var(--fc-edge);
	}

	h2 {
		margin: 0;
		font: 500 var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.actions {
		display: flex;
		gap: var(--fc-space-1);
		margin-left: auto;
	}

	.body {
		padding: var(--fc-space-3);
	}
</style>
