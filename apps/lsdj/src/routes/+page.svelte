<script lang="ts">
	import { createAudioEngine } from '@fc/audio';
	import { Button, Notice, Select } from '@fc/ui';
	import { onMount } from 'svelte';
	import AboutCard from '#lib/components/AboutCard.svelte';
	import ChannelsCard from '#lib/components/ChannelsCard.svelte';
	import Handheld from '#lib/components/Handheld.svelte';
	import RoomCard from '#lib/components/RoomCard.svelte';
	import RowsCard from '#lib/components/RowsCard.svelte';
	import SongTable from '#lib/components/SongTable.svelte';
	import StepView from '#lib/components/StepView.svelte';
	import YourData from '#lib/components/YourData.svelte';
	import { fitWarnings } from '#lib/describe-fit.js';
	import type { Refusal } from '#lib/midi-file.js';
	import { type SaveFailure, STORAGE_KEY } from '#lib/saved-songs.js';
	import { SongLibrary } from '#lib/song-library.svelte.js';
	import { SongPlayer } from '#lib/song-player.svelte.js';

	const tagline = 'MIDI to LSDj sequencing';
	const description = 'This site turns a MIDI file into the buttons to press to enter the song in LSDj.';

	const NOT_SAVED: Readonly<Record<SaveFailure, string>> = {
		full: 'This browser has no room left. The song stays open until you close the page. Remove a song to make room.',
		blocked: 'This browser does not let the page save. The song stays open until you close the page.',
		newer: 'A newer version of this page saved your songs. Export this song, then reload the page.'
	};

	const library = new SongLibrary();
	/** Whether the saved songs are read. The page is built with the example, which must not flash before the open song. */
	let isLoaded = $state(false);
	let isDataOpen = $state(false);
	let refusal = $state.raw<Refusal>();
	let picker = $state<HTMLInputElement>();
	let stepView = $state<{ openStep: (id: string) => void }>();

	const song = $derived(library.open);
	const choices = $derived(library.songs.map(({ id, name }) => ({ value: id, label: name })));
	const failure = $derived(library.failureOf(library.openId));

	const engine = createAudioEngine();
	const player = new SongPlayer(engine);

	// Playback is of the open step and the fitted song, so it stops when either changes.
	$effect(() => {
		void [song.index, song.fitted];
		return () => player.stop();
	});
	$effect(() => () => engine.dispose());

	onMount(() => {
		library.load();
		isLoaded = true;
	});

	/** Another tab saved something, or cleared everything when the key is null. */
	const takeChange = ({ key }: StorageEvent) => {
		if (key === STORAGE_KEY || key === null) library.refresh();
	};

	const addFile = async () => {
		const file = picker?.files?.[0];
		if (!picker || !file) return;
		let bytes: Uint8Array | undefined;
		try {
			bytes = new Uint8Array(await file.arrayBuffer());
		} catch {
			refusal = { title: 'This file could not be opened', detail: 'It may have moved or changed. Choose it again.' };
		}
		// Without this, choosing the same file again does nothing.
		picker.value = '';
		if (!bytes) return;
		refusal = library.add(bytes, file.name);
	};
</script>

<svelte:head>
	<title>midi to lsdj</title>
	<meta name="description" content={description} />
	<meta property="og:title" content="midi to lsdj" />
	<meta property="og:description" content={tagline} />
	<meta property="og:url" content="https://lsdj.functionalcomposer.dev/" />
</svelte:head>

<svelte:window onstorage={takeChange} />

<main class:loading={!isLoaded}>
	<div class="intro">
		<h1>{tagline}</h1>
		<p>{description}</p>
	</div>

	<div class="songs">
		<div class="song">
			<Select
				label="Song"
				items={choices}
				bind:value={() => library.openId, (id) => (refusal = library.openSong(id))} />
		</div>
		<Button variant="primary" onclick={() => picker?.click()}>Add a MIDI file</Button>
		<input bind:this={picker} type="file" accept=".mid,.midi,audio/midi,audio/x-midi" hidden onchange={addFile} />
		<YourData {library} bind:open={isDataOpen} />
	</div>

	{#if refusal}
		<Notice tone="error" title={refusal.title}>
			{refusal.detail}
			{#snippet actions()}<Button onclick={() => picker?.click()}>Choose another file</Button>{/snippet}
		</Notice>
	{/if}

	{#if failure}
		<Notice tone="warning" title="This song is not saved">
			{NOT_SAVED[failure]}
			{#snippet actions()}<Button onclick={() => (isDataOpen = true)}>Your data</Button>{/snippet}
		</Notice>
	{/if}

	{#each fitWarnings(song.fitted.counts) as { title, detail } (title)}
		<Notice tone="warning" {title}>{detail}</Notice>
	{/each}
	{#if player.hasFailed}
		<Notice tone="error" title="No sound could start">
			Check that this browser can play sound, then press Play again.
		</Notice>
	{/if}
	<div class="work">
		<div class="handheld">
			<Handheld
				screen={song.step.screen}
				tempo={song.fitted.tempo}
				channel={song.step.channel}
				press={song.step.press} />
		</div>
		<StepView {song} {player} bind:this={stepView} />
	</div>
	<div class="cards">
		<ChannelsCard {song} />
		<RowsCard {song} />
		<RoomCard fitted={song.fitted} />
	</div>
	<div class="cards wide">
		<SongTable fitted={song.fitted} {player} onopen={(id: string) => stepView?.openStep(id)} />
		<AboutCard />
	</div>
</main>

<style>
	main {
		/* Taller controls than the other sites have, for a hand that also holds a Game Boy. */
		--fc-control: var(--fc-control-touch);

		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.25rem;
		width: 100%;
		max-width: 75rem;
		margin: 0 auto;
		padding: var(--fc-space-4);
	}

	.loading > :not(.intro) {
		visibility: hidden;
	}

	h1 {
		margin: 0 0 var(--fc-space-1);
		font-size: var(--fc-text-lg);
		font-weight: 600;
	}

	.intro p {
		margin: 0;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
		line-height: 1.5;
	}

	.songs {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--fc-space-3);
	}

	.song {
		flex: 1 1 13rem;
		max-width: 22.5rem;
	}

	.work {
		display: grid;
		grid-template-columns: 22.5rem minmax(0, 1fr);
		align-items: start;
		gap: var(--fc-space-8);
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18.75rem), 1fr));
		align-items: start;
		gap: var(--fc-space-4);
	}

	.wide {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 26.25rem), 1fr));
	}

	@media (max-width: 52rem) {
		main {
			--fc-control: 2.75rem;

			padding: var(--fc-space-3);
		}

		.work {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.25rem;
		}

		.handheld {
			width: 100%;
			max-width: 22.5rem;
			margin: 0 auto;
		}
	}
</style>
