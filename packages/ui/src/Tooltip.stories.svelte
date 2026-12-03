<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import IconButton from './IconButton.svelte';
	import Tooltip from './Tooltip.svelte';

	const { Story } = defineMeta({ title: 'Primitives/Tooltip', component: Tooltip });
</script>

<Story name="With a shortcut">
	{#snippet template()}
		<Tooltip text="Play" keys={['ctrl', 'enter']}>
			{#snippet trigger(props)}
				<IconButton icon="i-bi-play-fill" label="Play" title={undefined} {...props} />
			{/snippet}
		</Tooltip>
	{/snippet}
</Story>
