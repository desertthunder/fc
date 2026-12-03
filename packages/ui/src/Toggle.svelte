<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = Omit<HTMLInputAttributes, 'type' | 'checked' | 'children'> & {
		checked?: boolean;
		/** The label, shown after the switch. */
		children: Snippet;
	};

	let { checked = $bindable(false), children, ...rest }: Props = $props();
</script>

<label class="tgl">
	<input type="checkbox" role="switch" bind:checked {...rest} />
	<span class="track" aria-hidden="true"><span class="thumb"></span></span>
	<span class="text">{@render children()}</span>
</label>

<style>
	.tgl {
		display: inline-flex;
		align-items: center;
		gap: var(--fc-space-2);
		min-height: var(--fc-control);
		font-size: var(--fc-text-sm);
		cursor: pointer;
	}

	input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
		pointer-events: none;
	}

	.track {
		position: relative;
		flex: none;
		width: 2rem;
		height: 1.125rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		transition:
			background-color var(--fc-base) var(--fc-ease),
			border-color var(--fc-base) var(--fc-ease);
	}

	.thumb {
		position: absolute;
		top: 3px;
		left: 3px;
		width: 0.625rem;
		height: 0.625rem;
		border-radius: var(--fc-radius-sm);
		background: var(--fc-muted);
		transition:
			transform var(--fc-base) var(--fc-ease),
			background-color var(--fc-base) var(--fc-ease);
	}

	input:checked + .track {
		background: var(--fc-accent);
		border-color: var(--fc-accent);
	}

	input:checked + .track .thumb {
		transform: translateX(0.875rem);
		background: var(--fc-bg);
	}

	input:focus-visible + .track {
		outline: 2px solid var(--fc-accent);
		outline-offset: 2px;
	}

	.tgl:has(input:disabled) {
		opacity: 0.4;
		cursor: not-allowed;
	}

	@media (prefers-reduced-motion: reduce) {
		.track,
		.thumb {
			transition: none;
		}
	}
</style>
