<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		/** `info` for a hint, `warning` when something will not work as asked, `error` when it failed. */
		tone?: 'info' | 'warning' | 'error';
		title?: string;
		/** Buttons under the text. */
		actions?: Snippet;
		children: Snippet;
	};

	let { tone = 'info', title, actions, children }: Props = $props();

	const icon = $derived(
		tone === 'error' ? 'i-bi-x-circle' : tone === 'warning' ? 'i-bi-exclamation-triangle-fill' : 'i-bi-info-circle'
	);
</script>

<!-- A strip of text in the flow of the page. A warning or an error is announced as it appears. -->
<div class="notice {tone}" role={tone === 'info' ? 'status' : 'alert'}>
	<span class="{icon} icon" aria-hidden="true"></span>
	<div class="body">
		{#if title}<p class="title">{title}</p>{/if}
		<div class="text">{@render children()}</div>
		{#if actions}<div class="actions">{@render actions()}</div>{/if}
	</div>
</div>

<style>
	.notice {
		display: flex;
		gap: var(--fc-space-2);
		padding: var(--fc-space-3);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		color: var(--fc-fg);
		font: var(--fc-text-sm) / 1.45 var(--fc-font-ui);
	}

	.warning {
		border-color: var(--fc-yellow);
	}

	.error {
		border-color: var(--fc-red);
	}

	.icon {
		margin-top: 0.15em;
		width: 1rem;
		height: 1rem;
	}

	.warning .icon {
		color: var(--fc-yellow);
	}

	.error .icon {
		color: var(--fc-red);
	}

	.body {
		display: grid;
		gap: var(--fc-space-2);
		min-width: 0;
	}

	.title {
		margin: 0;
		font-weight: 600;
	}

	.text :global(p) {
		margin: 0;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
	}
</style>
