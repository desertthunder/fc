<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Slider from './Slider.svelte';

	const { Story } = defineMeta({ title: 'Primitives/Slider', component: Slider });

	let echo = $state(45);
</script>

<Story name="States">
	{#snippet template()}
		<div class="col">
			<Slider label="Echo" bind:value={echo} />
			<Slider label="Tempo" value={128} min={40} max={240} step={2} format={(v) => `${v} bpm`} />
			<Slider label="Filter" value={30} disabled />
		</div>
	{/snippet}
</Story>

<style>
	.col {
		display: grid;
		gap: var(--fc-space-6);
		width: 14rem;
	}
</style>
