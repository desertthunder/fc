<script lang="ts">
	import { writeMidiFile } from '@fc/midi-file';
	import { onMount, untrack } from 'svelte';
	import type { Take } from './take-files';
	import { library } from './take-library.svelte.js';
	import { takeFileName, writeSize } from './take-text';
	import TakeRow from './TakeRow.svelte';

	let { takes, isRecording }: { takes: readonly Take[]; isRecording: boolean } = $props();

	let heading = $state<HTMLElement>();
	let player = $state<HTMLAudioElement>();
	let playingId = $state<string>();
	let address: string | undefined;

	const total = $derived(takes.reduce((sum, { size }) => sum + size, 0));

	onMount(() => stop);
	$effect(() => {
		// A take that plays could end up in the new one.
		if (isRecording) untrack(stop);
	});

	/** Stops the take that plays. */
	function stop() {
		playingId = undefined;
		player?.pause();
		if (address) URL.revokeObjectURL(address);
		address = undefined;
	}

	async function play({ id }: Take) {
		stop();
		playingId = id;
		const file = await library.open(id);
		// Another press may have come first.
		if (playingId !== id || !player) return;
		if (!file) return stop();
		address = URL.createObjectURL(file);
		player.src = address;
		await player.play().catch(() => {
			if (playingId === id) stop();
		});
	}

	async function saveWav({ id, name }: Take) {
		const file = await library.open(id);
		if (file) download(file, takeFileName(name, 'wav'));
	}

	function saveMidi({ name, notes }: Take) {
		download(new Blob([writeMidiFile(name, notes)], { type: 'audio/midi' }), takeFileName(name, 'mid'));
	}

	function download(file: Blob, name: string) {
		const link = document.createElement('a');
		link.href = URL.createObjectURL(file);
		link.download = name;
		link.click();
		// Safari reads the file only after the press is over.
		setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
	}

	async function remove({ id }: Take) {
		if (playingId === id) stop();
		await library.remove(id);
		// The button that had the focus is gone.
		heading?.focus();
	}
</script>

<section aria-labelledby="takes-heading">
	<div class="top">
		<h2 id="takes-heading" tabindex="-1" bind:this={heading}>Takes</h2>
		{#if takes.length > 0}
			<span class="room">
				{takes.length === 1 ? '1 take' : `${takes.length} takes`}, {writeSize(total)} on this device
			</span>
		{/if}
	</div>
	{#if takes.length > 0}
		<ul>
			{#each takes as take (take.id)}
				<TakeRow
					{take}
					{isRecording}
					isPlaying={playingId === take.id}
					onplay={() => play(take)}
					onstop={stop}
					onsavewav={() => saveWav(take)}
					onsavemidi={() => saveMidi(take)}
					onrename={(name: string) => library.rename(take.id, name)}
					onremove={() => remove(take)} />
			{/each}
		</ul>
	{:else}
		<p>No takes yet.</p>
	{/if}
	<audio bind:this={player} onended={stop}></audio>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--fc-space-2);
	}

	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0 var(--fc-space-3);
	}

	h2 {
		margin: 0;
		font-size: var(--fc-text-lg);
		font-weight: 600;
	}

	h2:focus {
		outline: 0;
	}

	.room,
	p {
		margin: 0;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
