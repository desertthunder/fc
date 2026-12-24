<script lang="ts">
	import { Button, Dialog, TextField } from '@fc/ui';
	import type { Take } from './take-files';
	import { writeLength, writeNoteCount, writeWhen } from './take-text';
	import Waveform from './Waveform.svelte';

	type Props = {
		take: Take;
		isPlaying: boolean;
		isRecording: boolean;
		onplay: () => void;
		onstop: () => void;
		onsavewav: () => void;
		onsavemidi: () => void;
		onrename: (name: string) => void;
		onremove: () => void;
	};

	let { take, isPlaying, isRecording, onplay, onstop, onsavewav, onsavemidi, onrename, onremove }: Props = $props();

	const id = $props.id();
	/** Says which take a button is for, since every row has the same ones. */
	const about = { 'aria-describedby': `${id}-name` };
	let isRenaming = $state(false);
	let isRemoving = $state(false);
	let name = $state('');

	function rename(event: SubmitEvent) {
		event.preventDefault();
		if (!name.trim()) return;
		isRenaming = false;
		onrename(name.trim());
	}

	function remove() {
		isRemoving = false;
		onremove();
	}
</script>

<li aria-label={take.name}>
	<div class="play">
		<!-- One button, so that it keeps the focus when it changes. -->
		<Button
			{...about}
			disabled={isRecording}
			icon={isPlaying ? 'i-bi-stop-fill' : 'i-bi-play-fill'}
			onclick={() => (isPlaying ? onstop() : onplay())}>
			{isPlaying ? 'Stop' : 'Play'}
		</Button>
	</div>
	<div class="words">
		<span class="name" id="{id}-name">{take.name}</span>
		<span class="facts">
			{writeLength(take.seconds)} · {writeWhen(take.startedAt)} · {writeNoteCount(take.notes.length)}
		</span>
	</div>
	<div class="wave"><Waveform peaks={take.peaks} /></div>
	<div class="actions">
		<Button {...about} onclick={onsavewav}>Save WAV</Button>
		{#if take.notes.length > 0}<Button {...about} onclick={onsavemidi}>Save MIDI</Button>{/if}
		<Dialog
			title="Rename {take.name}"
			bind:open={
				() => isRenaming,
				(open) => {
					isRenaming = open;
					name = take.name;
				}
			}>
			{#snippet trigger(props)}<Button variant="quiet" {...props} {...about}>Rename</Button>{/snippet}
			<form id="{id}-form" onsubmit={rename}>
				<TextField label="Name" maxlength={80} autocomplete="off" bind:value={name} />
			</form>
			{#snippet actions()}
				<Button onclick={() => (isRenaming = false)}>Cancel</Button>
				<Button variant="primary" type="submit" form="{id}-form" disabled={!name.trim()}>Rename</Button>
			{/snippet}
		</Dialog>
		<Dialog
			title="Delete {take.name}?"
			description="This deletes the recording from this browser."
			bind:open={isRemoving}>
			{#snippet trigger(props)}<Button variant="quiet" {...props} {...about}>Delete</Button>{/snippet}
			{#snippet actions()}
				<Button onclick={() => (isRemoving = false)}>Cancel</Button>
				<Button variant="primary" onclick={remove}>Delete</Button>
			{/snippet}
		</Dialog>
	</div>
</li>

<style>
	li {
		display: grid;
		grid-template-columns: auto minmax(9rem, 14rem) minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-4);
		padding: var(--fc-space-3) 0;
		border-top: 1px solid var(--fc-line);
	}

	/* Play and Stop take the same room, so the row does not move. */
	.play :global(button) {
		min-width: 5rem;
	}

	.words {
		display: grid;
		min-width: 0;
	}

	.name {
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	.facts {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
		font-variant-numeric: tabular-nums;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
	}

	@media (max-width: 56rem) {
		li {
			grid-template-columns: auto minmax(0, 1fr);
		}

		.wave,
		.actions {
			grid-column: 1 / -1;
		}
	}
</style>
