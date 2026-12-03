<script lang="ts">
	import { Tabs } from 'bits-ui';
	import type { Snippet } from 'svelte';

	type Tab = { value: string; label: string; disabled?: boolean };

	type Props = {
		/** Names the set of tabs for screen readers. */
		label: string;
		tabs: Tab[];
		value?: string;
		/** Renders the panel for a tab. Leave out to use the tabs as a plain switch. */
		panel?: Snippet<[string]>;
	};

	let { label, tabs, value = $bindable(''), panel }: Props = $props();
</script>

<Tabs.Root bind:value class="fc-tabs">
	<Tabs.List class="fc-tabs-list" aria-label={label}>
		{#each tabs as tab (tab.value)}
			<Tabs.Trigger value={tab.value} disabled={tab.disabled} class="fc-tab">{tab.label}</Tabs.Trigger>
		{/each}
	</Tabs.List>
	{#if panel}
		{#each tabs as tab (tab.value)}
			<Tabs.Content value={tab.value} class="fc-tab-panel">{@render panel(tab.value)}</Tabs.Content>
		{/each}
	{/if}
</Tabs.Root>

<style>
	:global(.fc-tabs) {
		display: grid;
		gap: var(--fc-space-3);
		justify-items: start;
	}

	:global(.fc-tabs-list) {
		display: inline-flex;
		gap: 2px;
		height: var(--fc-control);
		padding: 2px;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
	}

	:global(.fc-tab) {
		height: 100%;
		padding: 0 0.625rem;
		border: 1px solid transparent;
		border-radius: var(--fc-radius-sm);
		background: transparent;
		color: var(--fc-muted);
		font: 500 var(--fc-text-sm) var(--fc-font-ui);
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease),
			color var(--fc-fast) var(--fc-ease);
	}

	:global(.fc-tab:hover:not([data-disabled])) {
		background: var(--fc-raised);
		color: var(--fc-fg);
	}

	/* Active: a solid accent border all the way around. */
	:global(.fc-tab[data-state='active']) {
		border-color: var(--fc-accent);
		background: color-mix(in srgb, var(--fc-accent) 12%, transparent);
		color: var(--fc-fg);
	}

	:global(.fc-tab[data-disabled]) {
		opacity: 0.4;
		cursor: not-allowed;
	}

	:global(.fc-tab-panel) {
		justify-self: stretch;
		animation: fc-fade var(--fc-fast) var(--fc-ease);
	}

	@keyframes -global-fc-fade {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.fc-tab) {
			transition: none;
		}

		:global(.fc-tab-panel) {
			animation: none;
		}
	}
</style>
