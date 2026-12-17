<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import CircleOfFifths from './CircleOfFifths.svelte';

	const { Story } = defineMeta({ title: 'Music/Circle of fifths', component: CircleOfFifths });
</script>

<script lang="ts">
	let picked = $state('D');
</script>

<Story name="Still figure">
	{#snippet template()}
		<CircleOfFifths label="Keys a fifth apart" picked="G" />
	{/snippet}
</Story>

<Story name="Nothing picked">
	{#snippet template()}
		<CircleOfFifths />
	{/snippet}
</Story>

<Story name="Flat key picked">
	{#snippet template()}
		<CircleOfFifths picked="E♭" />
	{/snippet}
</Story>

<Story name="Pick a key">
	{#snippet template()}
		<CircleOfFifths label="Pick a key" interactive bind:picked />
	{/snippet}
</Story>

<Story name="Narrow">
	{#snippet template()}
		<div style="width: 18rem;">
			<CircleOfFifths picked="C" size={260} />
		</div>
	{/snippet}
</Story>
