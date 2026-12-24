<script lang="ts">
	import { Button, Dialog } from '@fc/ui';
	import { nameExport, UnusableFile } from './song-export';
	import type { ImportResult, SongLibrary } from './song-library.svelte';
	import { keepStorage } from './storage';

	let { library }: { library: SongLibrary } = $props();

	let open = $state(false);
	let picker = $state<HTMLInputElement>();
	/** What the last Import did. */
	let message = $state('');
	let problem = $state('');

	const clear = () => {
		message = '';
		problem = '';
	};

	const countSongs = (count: number) => `${count} ${count === 1 ? 'song' : 'songs'}`;

	function describeImport({ added, unreadable, hasSettings, failure }: ImportResult): string {
		const parts: string[] = [];
		if (added > 0) parts.push(`Added ${countSongs(added)}.`);
		if (hasSettings) parts.push('Added settings to songs that were here.');
		if (parts.length === 0 && unreadable === 0) parts.push('Nothing to add. These songs are here already.');
		if (unreadable > 0) parts.push(`${countSongs(unreadable)} could not be read.`);
		if (failure && (added > 0 || hasSettings))
			parts.push('This browser did not save them, so they stay until you close the page.');
		return parts.join(' ');
	}

	async function saveFile() {
		clear();
		let text: string;
		try {
			text = await library.exportText();
		} catch {
			problem = 'The page cannot reach your saved songs, so nothing was exported.';
			return;
		}
		const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = nameExport(new Date());
		link.click();
		URL.revokeObjectURL(url);
	}

	async function readFile() {
		const file = picker?.files?.[0];
		if (!picker || !file) return;
		clear();
		try {
			const result = await library.importText(await file.text());
			message = describeImport(result);
			if (result.added > 0) void keepStorage();
		} catch (error) {
			const why = error instanceof UnusableFile ? error.message : 'It may have moved or changed. Choose it again.';
			problem = `This file could not be imported. ${why}`;
		}
		// Without this, choosing the same file again does nothing.
		picker.value = '';
	}
</script>

<Dialog
	title="Your data"
	description="Your songs and their settings are saved in this browser only. Export writes them to a file. Import adds the songs from that file."
	bind:open={() => open, (value) => ((open = value), clear())}>
	{#snippet trigger(props)}<Button variant="quiet" {...props}>Your data</Button>{/snippet}
	<div class="data">
		<div class="buttons">
			<Button onclick={saveFile}>Export</Button>
			<Button onclick={() => picker?.click()}>Import</Button>
			<input bind:this={picker} type="file" accept="application/json,.json" hidden onchange={readFile} />
		</div>
		<p role="status" class:empty={!message}>{message}</p>
		{#if problem}<p class="problem" role="alert">{problem}</p>{/if}
	</div>
	{#snippet actions()}<Button onclick={() => (open = false)}>Close</Button>{/snippet}
</Dialog>

<style>
	.data {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--fc-space-3);
		line-height: 1.5;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
	}

	p {
		margin: 0;
	}

	.empty {
		display: none;
	}

	.problem {
		color: var(--fc-pink);
	}
</style>
