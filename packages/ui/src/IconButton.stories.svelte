<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import IconButton from './IconButton.svelte';

	const { Story } = defineMeta({ title: 'Primitives/IconButton', component: IconButton });

	let recording = $state(false);
	let playing = $state(true);
</script>

<Story
	name="Playground"
	args={{ icon: 'i-bi-stop-fill', label: 'Stop', variant: 'default', size: 'md', disabled: false }} />

<Story name="States">
	{#snippet template()}
		<div class="row">
			<IconButton icon="i-bi-stop-fill" label="Stop" />
			<IconButton icon="i-bi-record-fill" label="Record" pressed />
			<IconButton icon="i-bi-arrow-repeat" label="Loop" disabled />
			<IconButton icon="i-bi-x-lg" label="Close" variant="quiet" size="sm" />
		</div>
	{/snippet}
</Story>

<Story name="Transport group">
	{#snippet template()}
		<div class="group">
			<IconButton icon="i-bi-skip-start-fill" label="Back to start" />
			<IconButton icon="i-bi-play-fill" label="Play" pressed={playing} onclick={() => (playing = !playing)} />
			<IconButton icon="i-bi-stop-fill" label="Stop" onclick={() => (playing = false)} />
			<IconButton icon="i-bi-record-fill" label="Record" pressed={recording} onclick={() => (recording = !recording)} />
		</div>
	{/snippet}
</Story>

<style>
	.row {
		display: flex;
		align-items: center;
		gap: var(--fc-space-3);
	}

	.group {
		display: flex;
		gap: var(--fc-space-1);
	}
</style>
