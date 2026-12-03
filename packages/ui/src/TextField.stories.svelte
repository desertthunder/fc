<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import TextField from './TextField.svelte';

	const { Story } = defineMeta({ title: 'Primitives/TextField', component: TextField });

	let tempo = $state(12);
	const tempoError = $derived(tempo < 40 || tempo > 240 ? 'Use 40 to 240' : undefined);
</script>

<Story
	name="Playground"
	args={{ label: 'Sketch name', value: 'after hours', placeholder: 'untitled', mono: false, disabled: false }}>
	{#snippet template(args)}
		<div class="one"><TextField {...args} /></div>
	{/snippet}
</Story>

<Story name="States">
	{#snippet template()}
		<div class="row">
			<div class="one"><TextField label="Sketch name" value="after hours" /></div>
			<div class="one"><TextField label="Sketch name" placeholder="untitled" /></div>
			<div class="num"><TextField label="Tempo" value={128} type="number" suffix="bpm" mono /></div>
			<div class="num">
				<TextField label="Tempo" bind:value={tempo} type="number" suffix="bpm" mono error={tempoError} />
			</div>
			<div class="one"><TextField label="Sketch name" value="after hours" disabled /></div>
		</div>
	{/snippet}
</Story>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--fc-space-6);
	}

	.one {
		width: 12rem;
	}

	.num {
		width: 7.5rem;
	}
</style>
