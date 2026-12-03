<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Toggle from './Toggle.svelte';

	const { Story } = defineMeta({ title: 'Primitives/Toggle', component: Toggle });

	let swing = $state(true);
</script>

<Story name="Playground" args={{ checked: false, disabled: false }}>
	{#snippet template(args)}
		<Toggle checked={args.checked} disabled={args.disabled}>Swing</Toggle>
	{/snippet}
</Story>

<Story name="States">
	{#snippet template()}
		<div class="row">
			<Toggle>Metronome</Toggle>
			<Toggle bind:checked={swing}>Swing</Toggle>
			<Toggle disabled>Grade my playing</Toggle>
			<Toggle checked disabled>Guide notes</Toggle>
		</div>
	{/snippet}
</Story>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-6);
	}
</style>
