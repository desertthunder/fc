<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = HTMLButtonAttributes & {
		/** `primary` for the one main action, `quiet` for the least important. */
		variant?: 'default' | 'primary' | 'quiet';
		size?: 'md' | 'sm';
		/** An icon class from the shared preset, such as `i-bi-play-fill`, shown before the label. */
		icon?: string;
		children: Snippet;
	};

	let { variant = 'default', size = 'md', icon, type = 'button', children, ...rest }: Props = $props();
</script>

<button class="btn {variant} {size}" {type} {...rest}>
	{#if icon}<span class={icon} aria-hidden="true"></span>{/if}
	{@render children()}
</button>

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--fc-space-2);
		height: var(--fc-control);
		padding: 0 0.625rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: 500 var(--fc-text-sm) var(--fc-font-ui);
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease),
			color var(--fc-fast) var(--fc-ease),
			transform var(--fc-fast) var(--fc-ease);
	}

	.btn:hover:not(:disabled) {
		background: var(--fc-raised);
		border-color: var(--fc-edge);
	}

	.btn:active:not(:disabled) {
		transform: scale(0.97);
	}

	.primary {
		background: var(--fc-accent);
		border-color: var(--fc-accent);
		color: var(--fc-bg);
	}

	.primary:hover:not(:disabled) {
		background: color-mix(in srgb, var(--fc-accent) 85%, var(--fc-fg));
		border-color: transparent;
	}

	.quiet {
		border-color: transparent;
		color: var(--fc-muted);
	}

	.quiet:hover:not(:disabled) {
		border-color: transparent;
		color: var(--fc-fg);
	}

	.sm {
		height: var(--fc-control-sm);
		padding: 0 var(--fc-space-2);
		font-size: var(--fc-text-xs);
	}

	.btn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	@media (prefers-reduced-motion: reduce) {
		.btn {
			transition: none;
		}

		.btn:active:not(:disabled) {
			transform: none;
		}
	}
</style>
