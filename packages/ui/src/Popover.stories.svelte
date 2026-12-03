<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import IconButton from './IconButton.svelte';
	import Popover from './Popover.svelte';
	import Slider from './Slider.svelte';
	import Toggle from './Toggle.svelte';

	const { Story } = defineMeta({ title: 'Primitives/Popover', component: Popover });

	let open = $state(false);
	let reverb = $state(35);
	let sidechain = $state(true);
</script>

<Story name="Voice settings">
	{#snippet template()}
		<Popover bind:open>
			{#snippet trigger(props)}
				<IconButton icon="i-bi-sliders" label="Voice settings" pressed={open} {...props} />
			{/snippet}
			<Slider label="Reverb" bind:value={reverb} />
			<Toggle bind:checked={sidechain}>Sidechain</Toggle>
		</Popover>
	{/snippet}
</Story>
