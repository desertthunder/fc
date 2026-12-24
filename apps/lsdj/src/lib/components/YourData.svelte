<script lang="ts">
	import { Button, Dialog } from '@fc/ui';
	import { tick } from 'svelte';
	import { EXAMPLE_ID, exportFileName, UnusableData } from '#lib/saved-songs.js';
	import type { ImportResult, SongLibrary } from '#lib/song-library.svelte.js';

	let { library, open = $bindable(false) }: { library: SongLibrary; open?: boolean } = $props();

	const uid = $props.id();
	const added = $derived(library.songs.filter(({ id }) => id !== EXAMPLE_ID));

	let picker = $state<HTMLInputElement>();
	let status = $state<HTMLElement>();
	/** What the last Import or Remove did. */
	let message = $state('');
	let importError = $state('');
	/** The id of the song that Remove was pressed for, until it is confirmed. */
	let removing = $state<string>();

	const clear = () => {
		message = '';
		importError = '';
		removing = undefined;
	};

	const saveFile = () => {
		const url = URL.createObjectURL(new Blob([library.exportText()], { type: 'application/json' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = exportFileName(new Date());
		link.click();
		URL.revokeObjectURL(url);
	};

	const songCount = (count: number) => `${count} ${count === 1 ? 'song' : 'songs'}`;

	const describeImport = ({ added, unreadable, example }: ImportResult): string => {
		const parts: string[] = [];
		if (added > 0) parts.push(`Added ${songCount(added)}.`);
		if (example) parts.push('Added your place in the example song.');
		if (unreadable > 0) parts.push(`${songCount(unreadable)} could not be read.`);
		return parts.join(' ') || 'There is nothing to add. These songs are here already.';
	};

	const readFile = async () => {
		const file = picker?.files?.[0];
		if (!picker || !file) return;
		clear();
		try {
			message = describeImport(library.importText(await file.text()));
		} catch (error) {
			importError = error instanceof UnusableData ? error.message : 'It may have moved or changed. Choose it again.';
		}
		// Without this, choosing the same file again does nothing.
		picker.value = '';
	};

	const focus = (element: HTMLElement) => element.focus();

	const askToRemove = (id: string) => {
		clear();
		removing = id;
	};

	const cancel = async (id: string) => {
		removing = undefined;
		await tick();
		document.getElementById(`${uid}-${id}`)?.focus();
	};

	const remove = async (id: string, name: string) => {
		library.remove(id);
		removing = undefined;
		message = `Removed ${name}.`;
		await tick();
		status?.focus();
	};
</script>

<Dialog title="Your data lives in your browser" bind:open={() => open, (value) => ((open = value), clear())}>
	{#snippet trigger(props)}<Button {...props}>Your data</Button>{/snippet}
	<div class="data">
		<div class="buttons">
			<Button onclick={saveFile}>Export</Button>
			<Button onclick={() => picker?.click()}>Import</Button>
			<input bind:this={picker} type="file" accept="application/json,.json" hidden onchange={readFile} />
		</div>
		<p bind:this={status} role="status" tabindex="-1" class:empty={!message}>{message}</p>
		{#if importError}<p class="error" role="alert">This file could not be imported. {importError}</p>{/if}
		{#if added.length > 0}
			<ul>
				{#each added as { id, name } (id)}
					<li>
						{#if removing === id}
							<span>Remove {name} and its done marks?</span>
							<span class="buttons">
								<Button onclick={() => remove(id, name)}>Remove</Button>
								<Button {@attach focus} onclick={() => cancel(id)}>Cancel</Button>
							</span>
						{:else}
							<span>
								{name}
								{#if library.failureOf(id)}<span class="unsaved">Not saved</span>{/if}
							</span>
							<Button id="{uid}-{id}" aria-label="Remove {name}" onclick={() => askToRemove(id)}>Remove</Button>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
	{#snippet actions()}<div class="close"><Button onclick={() => (open = false)}>Close</Button></div>{/snippet}
</Dialog>

<style>
	/* The dialog is outside the page's main element, so it repeats the control heights set there. */
	.data,
	.close {
		--fc-control: var(--fc-control-touch);
	}

	@media (max-width: 52rem) {
		.data,
		.close {
			--fc-control: 2.75rem;
		}
	}

	.data {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.875rem;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	p,
	ul {
		margin: 0;
		padding: 0;
	}

	p:focus {
		outline: 0;
	}

	.empty {
		display: none;
	}

	.error {
		color: var(--fc-pink);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
	}

	ul {
		display: grid;
		gap: var(--fc-space-2);
		list-style: none;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--fc-space-2) var(--fc-space-3);
	}

	li > span:first-child {
		flex: 1 1 8rem;
	}

	.unsaved {
		display: block;
		color: var(--fc-yellow);
	}
</style>
