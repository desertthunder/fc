<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import type { ComponentProps } from 'svelte';
	import RingMark from './RingMark.svelte';

	const { Story } = defineMeta({
		title: 'Brand/RingMark',
		component: RingMark,
		argTypes: { active: { control: { type: 'number', min: 0, max: 5 } } },
		render: template
	});
</script>

{#snippet template(args: ComponentProps<typeof RingMark>)}
	<div class="frame"><RingMark {...args} /></div>
{/snippet}

<Story name="Still" />
<Story name="Spinning" args={{ spin: true }} />
<Story name="Intro" args={{ spin: true, intro: true }} />
<Story name="One ring lit" args={{ active: 2 }} />

<style>
	.frame {
		width: 20rem;
	}
</style>
