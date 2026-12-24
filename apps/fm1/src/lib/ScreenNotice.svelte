<script lang="ts">
	import { Button, Notice } from '@fc/ui';
	import { fm1 } from './fm1-link.svelte';
	import type { ScreenLink } from './screen-link.svelte';

	let { screen }: { screen: ScreenLink } = $props();

	let box = $state<HTMLElement>();
	const unknown = $derived(fm1.unknownDevices);
	const isBlocked = $derived(screen.access === 'blocked' || fm1.state === 'blocked');
	/** A browser may allow SysEx but not the rest of MIDI, which finds the FM-1. */
	const isAllowed = $derived(screen.access === 'allowed' && fm1.state !== 'idle');

	/** Runs what a button here does. The button goes away with its notice, so the focus moves to what stays. */
	const act = (action: () => void) => {
		box?.focus();
		action();
	};

	async function allow() {
		await screen.open();
		if (screen.access === 'allowed') fm1.connect();
	}
</script>

<div bind:this={box} role="group" aria-label="Link to the FM-1's screen" tabindex="-1">
	{#if screen.access === 'unsupported'}
		<Notice tone="warning" title="This browser cannot read the FM-1">
			To see its screen, use Chrome, Edge or Firefox on a computer, or Chrome on Android.
		</Notice>
	{:else if isBlocked}
		<Notice tone="warning" title="The browser blocked MIDI">
			Allow MIDI devices for this site in the browser's settings, then try again.
			{#snippet actions()}<Button onclick={() => act(() => void allow())}>Try again</Button>{/snippet}
		</Notice>
	{:else if !isAllowed}
		<Notice>
			Allow MIDI to show the FM-1's screen.
			{#snippet actions()}
				<Button disabled={screen.access === 'asking'} onclick={() => act(() => void allow())}>Allow</Button>
			{/snippet}
		</Notice>
	{:else if unknown.length > 0}
		<Notice title="Is this the FM-1?">
			{new Intl.ListFormat('en-GB').format(unknown)}
			{unknown.length === 1 ? 'is' : 'are'} plugged in. Use Set up keys if {unknown.length === 1 ? 'it' : 'one'} is the FM-1.
			{#snippet actions()}<Button onclick={() => act(() => fm1.openSetup())}>Set up keys</Button>{/snippet}
		</Notice>
	{:else if !fm1.isLinked && (fm1.state === 'empty' || fm1.state === 'connected')}
		<Notice title="No FM-1 found">Plug it in by USB and switch it on.</Notice>
	{:else if screen.isUnanswered}
		<Notice tone="warning" title="This firmware does not send its screen">
			Install firmware that does, such as Backline 0.2.
			{#snippet actions()}<Button onclick={() => act(() => screen.retry())}>Try again</Button>{/snippet}
		</Notice>
	{:else if screen.isBlank}
		<Notice title="No picture yet">The FM-1 answers, but has not sent its screen. Press one of its buttons.</Notice>
	{/if}
</div>

<style>
	div:focus {
		outline: 0;
	}
</style>
