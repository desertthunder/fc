<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { SITES } from './sites';
	import SiteNav from './SiteNav.svelte';

	const { Story } = defineMeta({ title: 'Primitives/SiteNav', component: SiteNav });
</script>

<Story name="Playground" args={{ current: 'stepwise', href: '#' }} />

<Story name="On each site">
	{#snippet template()}
		<div class="column">
			{#each SITES as site (site.id)}<SiteNav current={site.id} href="#" />{/each}
		</div>
	{/snippet}
</Story>

<style>
	.column {
		display: grid;
		gap: var(--fc-space-4);
		justify-items: start;
	}
</style>
