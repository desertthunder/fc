<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Button from './Button.svelte';
	import Dialog from './Dialog.svelte';
	import Drawer from './Drawer.svelte';
	import Sheet from './Sheet.svelte';

	const { Story } = defineMeta({ title: 'Primitives/Dialog, drawer and sheet', parameters: { layout: 'fullscreen' } });

	const versions = ['Version 7', 'Version 6', 'Version 5', 'Version 4'];
	const sketches = ['after hours', 'wistful', 'uplift', 'cannon', 'nova'];

	let dialog = $state(false);
	let drawer = $state(false);
	let sheet = $state(false);
	let docked = $state(true);
</script>

<Story name="Dialog">
	{#snippet template()}
		<div class="pad">
			<Dialog
				bind:open={dialog}
				title="Discard changes?"
				description="“after hours” has edits that are not saved as a version.">
				{#snippet trigger(props)}
					<Button {...props}>Close sketch</Button>
				{/snippet}
				{#snippet actions()}
					<Button variant="quiet" onclick={() => (dialog = false)}>Keep editing</Button>
					<Button variant="primary" onclick={() => (dialog = false)}>Discard</Button>
				{/snippet}
			</Dialog>
		</div>
	{/snippet}
</Story>

<Story name="Drawer">
	{#snippet template()}
		<div class="pad">
			<Drawer bind:open={drawer} title="versions" side="right">
				{#snippet trigger(props)}
					<Button {...props}>Versions</Button>
				{/snippet}
				<ul>
					{#each versions as version (version)}<li>{version}</li>{/each}
				</ul>
			</Drawer>
		</div>
	{/snippet}
</Story>

<Story name="Docked drawer">
	{#snippet template()}
		<div class="split">
			<Drawer bind:open={docked} title="sketches" side="left" docked>
				<ul>
					{#each sketches as sketch (sketch)}<li>{sketch}</li>{/each}
				</ul>
			</Drawer>
			<div class="pad">
				<Button onclick={() => (docked = !docked)}>{docked ? 'Hide' : 'Show'} sketches</Button>
			</div>
		</div>
	{/snippet}
</Story>

<Story name="Sheet">
	{#snippet template()}
		<div class="pad">
			<Sheet bind:open={sheet} title="Export">
				{#snippet trigger(props)}
					<Button {...props}>Export</Button>
				{/snippet}
				<div class="options">
					<Button icon="i-bi-file-earmark-music" onclick={() => (sheet = false)}>Audio file</Button>
					<Button icon="i-bi-code-slash" onclick={() => (sheet = false)}>Strudel code</Button>
					<Button icon="i-bi-link-45deg" onclick={() => (sheet = false)}>Share link</Button>
				</div>
			</Sheet>
		</div>
	{/snippet}
</Story>

<style>
	.pad {
		padding: var(--fc-space-6);
	}

	.split {
		display: flex;
		height: 100vh;
	}

	ul {
		display: grid;
		gap: var(--fc-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		padding: var(--fc-space-1) var(--fc-space-2);
		color: var(--fc-muted);
	}

	.options {
		display: grid;
		gap: var(--fc-space-2);
	}

	.options :global(.btn) {
		justify-content: flex-start;
		height: var(--fc-control-touch);
	}
</style>
