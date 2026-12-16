<!--
	@component
	A filter of one choice from a row of chips that wraps, as a radio group: arrow keys move through it and pick.
-->
<script lang="ts">
	type Item = { value: string; label: string };

	type Props = {
		/** Shown before the chips and names the group. */
		label: string;
		items: readonly Item[];
		value: string;
		onpick: (value: string) => void;
	};

	let { label, items, value, onpick }: Props = $props();
	const id = $props.id();

	const onkeydown = (event: KeyboardEvent) => {
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
		if (!step) return;
		event.preventDefault();
		const at = items.findIndex((item) => item.value === value);
		const next = items[(Math.max(at, 0) + step + items.length) % items.length];
		onpick(next.value);
		const group = event.currentTarget as HTMLElement;
		group.querySelectorAll<HTMLButtonElement>('[role="radio"]')[items.indexOf(next)]?.focus();
	};
</script>

<div class="filter">
	<span class="label" id="{id}-label">{label}</span>
	<div class="chips" role="radiogroup" aria-labelledby="{id}-label" tabindex="-1" {onkeydown}>
		{#each items as item (item.value)}
			<button
				type="button"
				role="radio"
				class="chip"
				aria-checked={item.value === value}
				tabindex={item.value === value ? 0 : -1}
				onclick={() => onpick(item.value)}>
				{item.label}
			</button>
		{/each}
	</div>
</div>

<style>
	.filter {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	.label {
		width: 5.5rem;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.chips {
		display: flex;
		flex: 1 1 18rem;
		flex-wrap: wrap;
		gap: var(--fc-space-1);
	}

	.chip {
		min-height: 1.75rem;
		padding: 0 0.625rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: inherit;
		font-size: var(--fc-text-sm);
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease);
	}

	.chip:hover {
		border-color: var(--fc-accent);
	}

	/* Chosen: filled, bold and underlined, so it shows without color. */
	.chip[aria-checked='true'] {
		border-color: var(--fc-accent);
		background: var(--fc-accent);
		color: var(--fc-bg);
		font-weight: 600;
		box-shadow: inset 0 -2px 0 var(--fc-bg);
	}

	.chip:focus-visible {
		outline: 2px solid var(--fc-fg);
		outline-offset: 1px;
	}

	@media (prefers-reduced-motion: reduce) {
		.chip {
			transition: none;
		}
	}
</style>
