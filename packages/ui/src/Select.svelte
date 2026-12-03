<script lang="ts">
	import { Select } from 'bits-ui';

	type Item = { value: string; label: string; disabled?: boolean };

	type Props = { label: string; items: Item[]; value?: string; placeholder?: string; disabled?: boolean };

	let { label, items, value = $bindable(''), placeholder = 'Choose', disabled = false }: Props = $props();

	const id = $props.id();
	const chosen = $derived(items.find((item) => item.value === value)?.label);
</script>

<div class="fld" class:disabled>
	<span class="label" id="{id}-label">{label}</span>
	<Select.Root type="single" bind:value {items} {disabled}>
		<Select.Trigger class="fc-select-trigger" aria-labelledby="{id}-label">
			<span class="fc-select-value" data-placeholder={chosen ? undefined : ''}>{chosen ?? placeholder}</span>
			<span class="i-bi-chevron-down fc-select-chevron" aria-hidden="true"></span>
		</Select.Trigger>
		<Select.Portal>
			<Select.Content class="fc-select-menu" sideOffset={2}>
				<Select.Viewport>
					{#each items as item (item.value)}
						<Select.Item value={item.value} label={item.label} disabled={item.disabled} class="fc-select-item">
							{#snippet children({ selected })}
								<span>{item.label}</span>
								{#if selected}<span class="i-bi-check2" aria-hidden="true"></span>{/if}
							{/snippet}
						</Select.Item>
					{/each}
				</Select.Viewport>
			</Select.Content>
		</Select.Portal>
	</Select.Root>
</div>

<style>
	.fld {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.375rem;
	}

	.label {
		font-size: var(--fc-text-xs);
		color: var(--fc-muted);
	}

	.disabled {
		opacity: 0.4;
	}

	:global(.fc-select-trigger) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--fc-space-2);
		width: 100%;
		height: var(--fc-control);
		padding: 0 var(--fc-space-2);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: var(--fc-text-sm) var(--fc-font-ui);
		text-align: left;
		cursor: pointer;
		transition: border-color var(--fc-fast) var(--fc-ease);
	}

	:global(.fc-select-trigger:hover) {
		border-color: var(--fc-edge);
	}

	:global(.fc-select-trigger[data-state='open']) {
		border-color: var(--fc-accent);
	}

	:global(.fc-select-trigger[data-disabled]) {
		cursor: not-allowed;
	}

	:global(.fc-select-value) {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	:global(.fc-select-value[data-placeholder]) {
		color: var(--fc-edge);
	}

	:global(.fc-select-chevron) {
		font-size: var(--fc-text-xs);
		color: var(--fc-muted);
		transition: rotate var(--fc-fast) var(--fc-ease);
	}

	:global(.fc-select-trigger[data-state='open'] .fc-select-chevron) {
		rotate: 180deg;
	}

	:global(.fc-select-menu) {
		z-index: 50;
		min-width: var(--bits-select-anchor-width);
		max-height: min(18rem, var(--bits-select-content-available-height));
		padding: var(--fc-space-1);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		color: var(--fc-fg);
		font: var(--fc-text-sm) var(--fc-font-ui);
		overflow-y: auto;
		animation: fc-drop var(--fc-fast) var(--fc-ease);
	}

	:global(.fc-select-item) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--fc-space-3);
		height: 1.5rem;
		padding: 0 var(--fc-space-2);
		border-radius: var(--fc-radius-sm);
		outline: 0;
		cursor: pointer;
	}

	:global(.fc-select-item[data-highlighted]) {
		background: var(--fc-line);
	}

	:global(.fc-select-item[data-selected]) {
		color: var(--fc-accent);
	}

	:global(.fc-select-item[data-disabled]) {
		opacity: 0.4;
		cursor: not-allowed;
	}

	@keyframes -global-fc-drop {
		from {
			opacity: 0;
			translate: 0 -4px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.fc-select-menu) {
			animation: none;
		}

		:global(.fc-select-chevron),
		:global(.fc-select-trigger) {
			transition: none;
		}
	}
</style>
