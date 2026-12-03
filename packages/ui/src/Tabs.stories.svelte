<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Tabs from './Tabs.svelte';

	const { Story } = defineMeta({ title: 'Primitives/Tabs', component: Tabs });

	const tabs = [
		{ value: 'sketches', label: 'Sketches' },
		{ value: 'tracks', label: 'Full tracks' },
		{ value: 'samples', label: 'Samples' },
		{ value: 'recordings', label: 'Recordings', disabled: true }
	];

	let tab = $state('sketches');
	let instrument = $state('keys');
</script>

<Story name="With panels">
	{#snippet template()}
		<div class="box">
			<Tabs label="Library" {tabs} bind:value={tab}>
				{#snippet panel(value)}
					<p>The {value} panel.</p>
				{/snippet}
			</Tabs>
		</div>
	{/snippet}
</Story>

<Story name="As a switch">
	{#snippet template()}
		<Tabs
			label="Instrument"
			tabs={[
				{ value: 'keys', label: 'Keys' },
				{ value: 'pad', label: 'Practice pad' }
			]}
			bind:value={instrument} />
	{/snippet}
</Story>

<style>
	.box {
		width: 24rem;
	}

	p {
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}
</style>
