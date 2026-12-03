<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = Omit<HTMLButtonAttributes, 'children' | 'aria-label' | 'aria-pressed'> & {
		/** An icon class from the shared preset, such as `i-bi-stop-fill`. */
		icon: string;
		/** What the button does, read by screen readers and shown as its tooltip. */
		label: string;
		/** Set for a button that stays on, such as record. Leave undefined for a plain action. */
		pressed?: boolean;
		variant?: 'default' | 'quiet';
		size?: 'md' | 'sm';
	};

	let { icon, label, pressed, variant = 'default', size = 'md', type = 'button', ...rest }: Props = $props();
</script>

<button class="ibtn {variant} {size}" {type} aria-label={label} title={label} aria-pressed={pressed} {...rest}>
	<span class={icon} aria-hidden="true"></span>
</button>

<style>
	.ibtn {
		display: inline-grid;
		place-items: center;
		flex: none;
		width: var(--fc-control);
		height: var(--fc-control);
		padding: 0;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font-size: var(--fc-text-md);
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease),
			color var(--fc-fast) var(--fc-ease),
			transform var(--fc-fast) var(--fc-ease);
	}

	.ibtn:hover:not(:disabled) {
		background: var(--fc-raised);
		border-color: var(--fc-edge);
	}

	.ibtn:active:not(:disabled) {
		transform: scale(0.94);
	}

	/* On: a solid accent border all the way around. */
	.ibtn[aria-pressed='true'] {
		border-color: var(--fc-accent);
		background: color-mix(in srgb, var(--fc-accent) 12%, transparent);
		color: var(--fc-accent);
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
		width: var(--fc-control-sm);
		height: var(--fc-control-sm);
		font-size: var(--fc-text-xs);
	}

	.ibtn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	@media (prefers-reduced-motion: reduce) {
		.ibtn {
			transition: none;
		}

		.ibtn:active:not(:disabled) {
			transform: none;
		}
	}
</style>
