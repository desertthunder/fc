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
		<Notice tone="warning" title="The FM-1 is linked but sends no notes">
			Some firmware sends notes only when its MIDI out setting is on. Check that setting, or carry on without checking.
		</Notice>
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
			Safari and iPhone browsers have no MIDI. The page still shows what to press. To have your playing checked, use
			Chrome, Edge or Firefox on a computer, or Chrome on Android.
		</Notice>
	{:else if fm1.state === 'blocked'}
		<Notice tone="warning" title="The browser blocked MIDI" actions={linkButton}>
			Allow MIDI devices for this site in the browser's settings, then link the FM-1 again.
		</Notice>
	{:else if unknown.length > 0}
		<Notice title="Is this the FM-1?">
			{new Intl.ListFormat('en-GB').format(unknown)}
			{unknown.length === 1 ? 'is' : 'are'} plugged in. If the FM-1 is {unknown.length === 1
				? 'this one'
				: 'one of them'}, use Set up keys to link it.
			{#snippet actions()}<Button onclick={() => act(() => fm1.openSetup())}>Set up keys</Button>{/snippet}
		</Notice>
	{:else if fm1.state === 'empty' || fm1.state === 'connected'}
		<Notice title="No FM-1 found">
			Plug the FM-1 in by USB and switch it on. The page links it when the browser sees it.
		</Notice>
	{:else}
		<Notice title="No FM-1 linked" actions={linkButton}>
			The page shows what to press. Link the FM-1 by USB and the page also checks what you play.
		</Notice>
	{/if}
</div>
