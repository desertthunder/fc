<script lang="ts">
	type Item = { value: string; label: string; disabled?: boolean };

	type Props = {
		/** Names the group for screen readers, and is shown before it unless `hideLabel` is set. */
		label: string;
		items: readonly Item[];
		/** The item shown as chosen. Empty when none is. */
		value?: string;
		hideLabel?: boolean;
		/** Puts the label above the items instead of before them. */
		stacked?: boolean;
		/** Shown under the items, such as why some of them are off. */
		hint?: string;
		/** 44 px tall, for phones. */
		touch?: boolean;
		/** An item was pressed, even the one already chosen. */
		onpick?: (value: string) => void;
	};

	let {
		label,
		items,
		value = $bindable(''),
		hideLabel = false,
		stacked = false,
		hint,
		touch = false,
		onpick
	}: Props = $props();
	const id = $props.id();

	const pick = (next: string) => {
		value = next;
		onpick?.(next);
	};

	const enabled = $derived(items.filter((item) => !item.disabled));

	/** The item that takes Tab: the chosen one, or the first when none is. */
	const tabStop = $derived(enabled.some((item) => item.value === value) ? value : enabled[0]?.value);

	/** Arrow keys move to the next or previous item and pick it, as in any radio group. */
	const onkeydown = (event: KeyboardEvent) => {
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
		if (!step || enabled.length === 0) return;
		event.preventDefault();
		const at = enabled.findIndex((item) => item.value === value);
		const next = enabled[(Math.max(at, 0) + step + enabled.length) % enabled.length];
		pick(next.value);
		const group = event.currentTarget as HTMLElement;
		group.querySelectorAll<HTMLButtonElement>('[role="radio"]')[items.indexOf(next)]?.focus();
	};
</script>

<!-- Joined buttons for one choice of a few, as a radio group. Pressing the chosen one again picks it again, as Start from does. -->
<div class="seg" class:touch class:stacked>
	<span class="label" class:hidden={hideLabel} id="{id}-label">{label}</span>
	<div
		class="items"
		role="radiogroup"
		aria-labelledby="{id}-label"
		aria-describedby={hint ? `${id}-hint` : undefined}
		tabindex="-1"
		{onkeydown}>
		{#each items as item (item.value)}
			<button
				type="button"
				role="radio"
				class="item"
				aria-checked={item.value === value}
				disabled={item.disabled}
				tabindex={item.value === tabStop ? 0 : -1}
				onclick={() => pick(item.value)}>
				{item.label}
			</button>
		{/each}
	</div>
	{#if hint}<p class="hint" id="{id}-hint">{hint}</p>{/if}
</div>

<style>
	.seg {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		min-width: 0;
	}

	.label {
		font-size: var(--fc-text-xs);
		color: var(--fc-muted);
		white-space: nowrap;
	}

	.items {
		display: flex;
		flex: 1;
		min-width: 0;
	}

	.item {
		flex: 1;
		height: var(--fc-control);
		margin: 0;
		margin-left: -1px;
		padding: 0 0.625rem;
		border: 1px solid var(--fc-edge);
		background: transparent;
		color: var(--fc-fg);
		font: var(--fc-text-sm) var(--fc-font-ui);
		white-space: nowrap;
		cursor: pointer;
		transition: background-color var(--fc-fast) var(--fc-ease);
	}

	.item:first-child {
		margin-left: 0;
		border-radius: var(--fc-radius) 0 0 var(--fc-radius);
	}

	.item:last-child {
		border-radius: 0 var(--fc-radius) var(--fc-radius) 0;
	}

	.item:hover:not(:disabled) {
		background: var(--fc-raised);
	}

	.item:disabled {
		color: var(--fc-muted);
		cursor: not-allowed;
	}

	/* Chosen: a lighter fill, bold text and a bar under it, so it shows without colour. */
	.item[aria-checked='true'] {
		position: relative;
		z-index: 1;
		border-color: var(--fc-fg);
		background: var(--fc-line);
		font-weight: 600;
		box-shadow: inset 0 -2px 0 var(--fc-fg);
	}

	.item:focus-visible {
		position: relative;
		z-index: 2;
		outline: 2px solid var(--fc-fg);
		outline-offset: 1px;
	}

	.stacked {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.375rem;
	}

	.hint {
		margin: 0;
		color: var(--fc-muted);
		font-size: var(--fc-text-xs);
		line-height: 1.5;
	}

	.touch .item {
		height: 2.75rem;
	}

	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		.item {
			transition: none;
		}
	}
</style>
