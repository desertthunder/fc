<script lang="ts">
	import { createAudioEngine } from '@fc/audio';
	import { EXAMPLE_SONG, readMidiFile, type Refusal, type Song } from '@fc/midi-file';
	import { Button, Notice, Select } from '@fc/ui';
	import { untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import FallingNotes from '#lib/FallingNotes.svelte';
	import Fm1Keys from '#lib/Fm1Keys.svelte';
	import LinkNotice from '#lib/LinkNotice.svelte';
	import OctaveLights from '#lib/OctaveLights.svelte';
	import PlayResults from '#lib/PlayResults.svelte';
	import PlaySettingsPanel from '#lib/PlaySettingsPanel.svelte';
	import { keysAt, octaveAtPlace, stepTime, viewFalling } from '#lib/falling-view.js';
	import { fm1 } from '#lib/fm1-link.svelte.js';
	import { writeChange, writeNext, writeOctave } from '#lib/next-line.js';
	import { barAtTime, buildPassage, foldTime } from '#lib/passage.js';
	import { SAME_SECONDS } from '#lib/play-check.js';
	import type { PlaySettings } from '#lib/play-settings.js';
	import { listParts, numberRepeats, proposePart } from '#lib/song-parts.js';
	import { type Playback, SongPlayer } from '#lib/song-player.svelte.js';
	import { timeSong } from '#lib/song-timeline.js';

	/** How far a note falls in a second of the song at full speed, in pixels. */
	const PIXELS_PER_SECOND = 130;
	/** Notes spread out as the speed goes down to this, and no further, so that the next ones stay in view. */
	const WIDEST_AT_SPEED = 0.4;

	// TODO: keep the added songs and the settings of each one in the browser.
	let songs = $state.raw<readonly Song[]>([EXAMPLE_SONG]);
	let openIndex = $state(0);
	let refusal = $state.raw<Refusal>();
	let picker = $state<HTMLInputElement>();
	let fallingHeight = $state(0);

	const timeline = $derived(timeSong(songs[openIndex]));
	let settings = $state<PlaySettings>({
		mode: 'listen',
		part: untrack(() => proposePart(timeline)),
		plays: 'everything',
		speed: 100,
		loop: undefined,
		hasCountIn: true,
		hasClick: false,
		showsOther: true
	});

	const passage = $derived(buildPassage(timeline, settings.part, fm1.keys.map, settings.loop));
	const mode = $derived(fm1.isLinked ? settings.mode : 'listen');
	const speed = $derived(settings.speed / 100);
	const playback = $derived<Playback>({
		passage,
		mode,
		plays: settings.plays,
		speed,
		hasClick: settings.hasClick,
		hasCountIn: settings.hasCountIn
	});

	const engine = createAudioEngine();
	const player = new SongPlayer(
		engine,
		untrack(() => playback)
	);
	$effect(() => {
		const next = playback;
		untrack(() => player.update(next));
	});
	$effect(() => () => {
		player.stop();
		engine.dispose();
	});
	$effect(() => {
		if (!player.isPlaying) return;
		let frame = requestAnimationFrame(function draw() {
			player.follow();
			frame = requestAnimationFrame(draw);
		});
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => fm1.listen((pitch, secondsAgo) => player.press(pitch, secondsAgo)));
	const firstNote = $derived(
		passage.notes.find(({ isMine, start }) => isMine && start >= player.place.from)?.start ?? Infinity
	);
	const expectsNotes = $derived(mode !== 'listen' && player.isPlaying && player.place.time >= firstNote);
	$effect(() => {
		if (expectsNotes) return fm1.expectNotes();
	});

	// Unplugged, the FM-1 can play no note, and a song that waits for one must not run on alone.
	$effect(() => {
		if (!fm1.isLinked && settings.mode !== 'listen') untrack(() => player.stop());
	});

	const place = $derived(player.place);
	/** The place the notes are drawn at. It moves in steps for a visitor who asked for less motion. */
	const drawn = $derived(prefersReducedMotion.current ? { ...place, time: stepTime(passage, place) } : place);
	const pixelsPerSecond = $derived(PIXELS_PER_SECOND / Math.max(speed, WIDEST_AT_SPEED));
	const view = $derived(viewFalling(passage, drawn, fallingHeight / pixelsPerSecond, settings.showsOther));
	const keys = $derived(player.isPlaying ? keysAt(passage, place) : { mine: [], other: [] });
	const octave = $derived(octaveAtPlace(passage, place));
	const next = $derived(writeNext(passage, player.isWaiting ? { ...place, time: place.time - SAME_SECONDS } : place));
	const change = $derived(view.changes.at(0)?.change);
	const bar = $derived(barAtTime(passage, foldTime(passage, Math.max(place.time, place.from)).time));

	const names = $derived(numberRepeats(songs.map(({ name }) => name)));
	const choices = $derived(names.map((label, index) => ({ value: String(index), label })));

	function openSong(index: number) {
		openIndex = index;
		refusal = undefined;
		settings.part = proposePart(timeline);
		settings.loop = undefined;
	}

	async function addFile() {
		const file = picker?.files?.[0];
		if (!picker || !file) return;
		let bytes: Uint8Array | undefined;
		try {
			bytes = new Uint8Array(await file.arrayBuffer());
		} catch {
			refusal = { title: 'This file could not be opened.', detail: 'It may have moved or changed. Choose it again.' };
		}
		// Without this, choosing the same file again does nothing.
		picker.value = '';
		if (!bytes) return;
		const result = readMidiFile(bytes, file.name.replace(/\.midi?$/i, ''));
		if (result.ok) {
			songs = [...songs, result.song];
			openSong(songs.length - 1);
		} else refusal = result.refusal;
	}
</script>

<svelte:head>
	<title>Play along · FM-1</title>
	<meta property="og:title" content="Play along · FM-1" />
	<meta property="og:url" content="https://fm1.functionalcomposer.dev/" />
</svelte:head>

<div class="page">
	<h1>Play along</h1>

	<div class="songs">
		<div class="song">
			<Select label="Song" items={choices} bind:value={() => String(openIndex), (value) => openSong(Number(value))} />
		</div>
		<Button onclick={() => picker?.click()}>Add a MIDI file</Button>
		<input bind:this={picker} type="file" accept=".mid,.midi,audio/midi,audio/x-midi" hidden onchange={addFile} />
	</div>

	{#if refusal}
		<Notice tone="error" title={refusal.title}>{refusal.detail}</Notice>
	{/if}
	{#if player.hasFailed}
		<Notice tone="error" title="No sound could start">
			Check that this browser can play sound, then press Play again.
		</Notice>
	{/if}
	<div class="work">
		<section class="stage" aria-label="The song">
			<p class="next">
				{#if next.first}
					Next: <strong>{next.first}</strong>{next.then ? `, then ${next.then}.` : '.'}
				{:else}
					No more notes to play.
				{/if}
				{#if !player.isPlaying && octave !== 0}
					<span class="press">Start at octave {writeOctave(octave)}.</span>
				{/if}
				{#if change}
					<span class="press">{writeChange(change)}</span>
				{/if}
			</p>

			<div class="board">
				<FallingNotes {view} time={drawn.time} {pixelsPerSecond} bind:height={fallingHeight} />
				<Fm1Keys pressed={keys.mine} played={settings.showsOther ? keys.other : []} />
			</div>

			<div class="controls">
				{#if !passage.isAnyOctave}<OctaveLights {octave} />{/if}
				<div class="transport">
					<!-- One button, so that it keeps the focus when it changes. -->
					<Button
						variant="primary"
						icon={player.isPlaying ? 'i-bi-stop-fill' : 'i-bi-play-fill'}
						onclick={() => (player.isPlaying ? player.stop() : player.play())}>
						{player.isPlaying ? 'Stop' : 'Play'}
					</Button>
					<Button onclick={() => player.restart()}>Back to bar {passage.bars[0].number}</Button>
					<span class="bar">Bar <strong>{bar.number}</strong> of {timeline.bars.length}</span>
				</div>
			</div>

			{#if mode !== 'listen'}
				<PlayResults {mode} counts={player.counts} verdict={player.verdict} />
			{/if}

			{#if passage.movedCount > 0}
				<Notice
					tone="warning"
					title={passage.movedCount === 1 ? '1 note is out of reach' : `${passage.movedCount} notes are out of reach`}>
					{passage.movedCount === 1 ? 'It is' : 'They are'} shown in another octave. The 27 keys do not reach that far, or
					getting there takes too many octave presses or too quick a one.
				</Notice>
			{/if}
		</section>

		<div class="side">
			<LinkNotice />
			<PlaySettingsPanel
				bind:settings
				parts={listParts(timeline)}
				barCount={timeline.bars.length}
				canCheck={fm1.isLinked}
				canLink={fm1.state !== 'unsupported'} />
		</div>
	</div>
</div>

<style>
	.page {
		--fc-control: var(--fc-control-touch);

		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--fc-space-4);
		max-width: 90rem;
		margin: 0 auto;
	}

	/* The tab above already says it, so only a screen reader needs it. */
	h1 {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.songs {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--fc-space-3);
	}

	.song {
		flex: 0 1 20rem;
		min-width: 0;
	}

	.work {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 18rem;
		gap: var(--fc-space-6);
	}

	.stage {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--fc-space-3);
	}

	.next {
		margin: 0;
		font: 500 var(--fc-text-lg) / 1.4 var(--fc-font-ui);
	}

	.next strong {
		color: var(--fc-blue-light);
		font-weight: 600;
	}

	.press {
		color: var(--fc-yellow);
	}

	.board {
		/* The keys and the Stop button stay in view with the notes above them. */
		--fm1-falling-height: clamp(14rem, 100dvh - 29rem, 36rem);

		display: grid;
		gap: var(--fc-space-3);
		padding: 0 var(--fc-space-3) var(--fc-space-3);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.controls,
	.transport {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-3);
	}

	.controls {
		justify-content: space-between;
	}

	.bar {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
		font-variant-numeric: tabular-nums;
	}

	.bar strong {
		color: var(--fc-fg);
		font-weight: 500;
	}

	.side {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--fc-space-4);
		padding-left: var(--fc-space-6);
		border-left: 1px solid var(--fc-line);
	}

	@media (max-width: 56rem) {
		.page {
			--fc-control: 2.75rem;
		}

		.song {
			flex-basis: 100%;
		}

		.work {
			grid-template-columns: minmax(0, 1fr);
		}

		/* Two lines, so that the notes do not move when the octave press comes and goes. */
		.next {
			min-height: 2.8em;
		}

		.board {
			--fm1-falling-height: clamp(12rem, 100dvh - 39rem, 30rem);
			--fm1-keys-height: 7.5rem;

			padding: 0 var(--fc-space-2) var(--fc-space-2);
		}

		.side {
			padding: var(--fc-space-4) 0 0;
			border-top: 1px solid var(--fc-line);
			border-left: 0;
		}
	}
</style>
