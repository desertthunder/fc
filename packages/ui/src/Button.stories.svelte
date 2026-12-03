<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Button from './Button.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Button',
		component: Button,
		argTypes: {
			variant: { control: 'inline-radio', options: ['default', 'primary', 'quiet'] },
			size: { control: 'inline-radio', options: ['md', 'sm'] }
		}
	});
</script>

<Story name="Playground" args={{ variant: 'default', size: 'md', disabled: false }}>
	{#snippet template(args)}
		<Button variant={args.variant} size={args.size} disabled={args.disabled}>Export</Button>
	{/snippet}
</Story>

<Story name="Variants">
	{#snippet template()}
		<div class="row">
			<Button variant="primary" icon="i-bi-play-fill">Play</Button>
			<Button>Export</Button>
			<Button variant="quiet">Cancel</Button>
			<Button disabled>Export</Button>
			<Button size="sm">Tap tempo</Button>
		</div>
	{/snippet}
</Story>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-3);
	}
</style>
