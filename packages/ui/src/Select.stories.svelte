<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Select from './Select.svelte';

	const { Story } = defineMeta({ title: 'Primitives/Select', component: Select });

	const scales = [
		{ value: 'major', label: 'Major' },
		{ value: 'minor', label: 'Natural minor' },
		{ value: 'dorian', label: 'Dorian' },
		{ value: 'majpent', label: 'Major pentatonic' },
		{ value: 'minpent', label: 'Minor pentatonic' },
		{ value: 'locrian', label: 'Locrian', disabled: true }
	];

	let scale = $state('minpent');
</script>

<Story name="States">
	{#snippet template()}
		<div class="row">
			<div class="one"><Select label="Scale" items={scales} bind:value={scale} /></div>
			<div class="one"><Select label="Scale" items={scales} placeholder="Pick a scale" /></div>
			<div class="one"><Select label="Scale" items={scales} value="major" disabled /></div>
		</div>
	{/snippet}
</Story>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-6);
	}

	.one {
		width: 12rem;
	}
</style>
