<script lang="ts">
	import { Button, Toggle } from '@fc/ui';
	import { fm1 } from './fm1-link.svelte.js';

	type Props = {
		/** Whether to record the notes when an FM-1 is linked. */
		isWanted: boolean;
		isRecording: boolean;
	};

	let { isWanted = $bindable(), isRecording }: Props = $props();

	const id = $props.id();
	let box = $state<HTMLElement>();

	const unknown = $derived(fm1.unknownDevices);
	/** Why it is off, and what to do about it. */
	const reason = $derived.by(() => {
		if (fm1.isLinked) return undefined;
		if (fm1.state === 'unsupported')
			return 'This browser has no MIDI. Use Chrome, Edge or Firefox on a computer, or Chrome on Android.';
		if (fm1.state === 'blocked')
			return "The browser blocked MIDI. Allow MIDI devices for this site in the browser's settings, then link the FM-1 again.";
		if (unknown.length > 0)
			return `If ${new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(unknown)} is the FM-1, use Set up keys to link it.`;
		if (fm1.state === 'empty' || fm1.state === 'connected') return 'No FM-1 found. Plug it in by USB and switch it on.';
		return 'Link the FM-1 to record its notes.';
	});
	const action = $derived.by(() => {
		if (reason === undefined) return undefined;
		if (unknown.length > 0) return { label: 'Set up keys', act: () => fm1.openSetup() };
		if (fm1.state === 'idle' || fm1.state === 'looking' || fm1.state === 'blocked')
			return { label: 'Link the FM-1', act: () => fm1.connect() };
		return undefined;
	});

	/** The button goes away once the FM-1 is linked, so the focus moves to what stays. */
	function press(act: () => void) {
		box?.focus();
		act();
	}
</script>

<div class="notes" bind:this={box} role="group" aria-label="Notes" tabindex="-1">
	<Toggle
		disabled={!fm1.isLinked || isRecording}
		aria-describedby={reason && `${id}-reason`}
		bind:checked={() => isWanted && fm1.isLinked, (wanted) => (isWanted = wanted)}>
		Also record the notes I play
	</Toggle>
	{#if reason}
		<p id="{id}-reason">{reason}</p>
	{/if}
	{#if action}
		<Button disabled={isRecording} onclick={() => press(action.act)}>{action.label}</Button>
	{/if}
</div>

<style>
	.notes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	.notes:focus {
		outline: 0;
	}

	p {
		margin: 0;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}
</style>
