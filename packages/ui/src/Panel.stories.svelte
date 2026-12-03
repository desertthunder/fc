<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import IconButton from './IconButton.svelte';
	import Panel from './Panel.svelte';

	const { Story } = defineMeta({ title: 'Primitives/Panel', component: Panel });
</script>

<Story name="With header">
	{#snippet template()}
		<div class="box">
			<Panel title="logs">
				{#snippet actions()}
					<IconButton icon="i-bi-x-lg" label="Close" variant="quiet" size="sm" />
				{/snippet}
				<code>[superdough] ready</code>
				<code>12 voices</code>
			</Panel>
		</div>
	{/snippet}
</Story>

<Story name="Plain">
	{#snippet template()}
		<div class="box"><Panel>A bordered region with no header.</Panel></div>
	{/snippet}
</Story>

<Story name="Raised">
	{#snippet template()}
		<div class="box"><Panel raised>Sits above the page with a lighter fill and edge.</Panel></div>
	{/snippet}
</Story>

<style>
	.box {
		width: 18rem;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	code {
		display: block;
		font: var(--fc-text-xs) / 1.8 var(--fc-font-mono);
	}
</style>
