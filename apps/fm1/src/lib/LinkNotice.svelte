<script lang="ts">
	import { Button, Notice } from '@fc/ui';
	import { fm1 } from './fm1-link.svelte';
	import { LAYOUTS } from './key-layouts';
	import { writePitch } from './next-line';

	const layout = $derived(LAYOUTS.find(({ value }) => value === fm1.keys.layout));
	let box = $state<HTMLElement>();

	/** Runs what a button here does. The button goes away with its notice, so the focus moves to what stays. */
	const act = (action: () => void) => {
		box?.focus();
		action();
	};

	const unknown = $derived(fm1.unknownDevices);
</script>

{#snippet linkButton()}
	<Button onclick={() => act(() => fm1.connect())}>Link the FM-1</Button>
{/snippet}

<div bind:this={box} role="group" aria-label="Link to the FM-1" tabindex="-1">
	{#if fm1.isLinked && fm1.isSilent}
		<Notice tone="warning" title="The FM-1 is linked but sends no notes">Check the firmware's MIDI out setting.</Notice>
	{:else if fm1.isLinked}
		<Notice title="FM-1 linked">
			{#if !layout}
				Keys set up. The lowest key sends {writePitch(fm1.keys.map.lowestNote)}.
			{:else if fm1.hasSavedKeys}
				Keys set up for {layout.label}.
			{:else}
				Keys set up for {layout.label}. On other firmware, use Set up keys.
			{/if}
		</Notice>
	{:else if fm1.state === 'unsupported'}
		<Notice tone="warning" title="This browser cannot read the FM-1">
			To have your playing checked, use Chrome, Edge or Firefox on a computer, or Chrome on Android.
		</Notice>
	{:else if fm1.state === 'blocked'}
		<Notice tone="warning" title="The browser blocked MIDI" actions={linkButton}>
			Allow MIDI devices for this site in the browser's settings, then link the FM-1 again.
		</Notice>
	{:else if unknown.length > 0}
		<Notice title="Is this the FM-1?">
			{new Intl.ListFormat('en-GB').format(unknown)}
			{unknown.length === 1 ? 'is' : 'are'} plugged in. Use Set up keys if {unknown.length === 1 ? 'it' : 'one'} is the FM-1.
			{#snippet actions()}<Button onclick={() => act(() => fm1.openSetup())}>Set up keys</Button>{/snippet}
		</Notice>
	{:else if fm1.state === 'empty' || fm1.state === 'connected'}
		<Notice title="No FM-1 found">Plug it in by USB and switch it on.</Notice>
	{:else}
		<Notice title="No FM-1 linked" actions={linkButton}>Link it by USB to have your playing checked.</Notice>
	{/if}
</div>
