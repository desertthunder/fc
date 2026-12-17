<script lang="ts">
	import { clampTempo, secondsPerBeat, TEMPO_MAX, TEMPO_MIN } from '@fc/audio';
	import type { StrumPatternName } from '@fc/drills';
	import { TUNINGS } from '@fc/theory';
	import { Button, Panel, Toggle } from '@fc/ui';
	import { onMount, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { engine } from '#lib/audio.js';
	import { chordSearch, ROOT_NAMES } from '#lib/chord-reference.js';
	import GuitarChords from '#lib/components/GuitarChords.svelte';
	import ReadAbout from '#lib/components/ReadAbout.svelte';
	import { guitarPart } from '#lib/guitar.js';
	import { PROGRESSION_CONCEPTS } from '#lib/lookup-concepts.js';
	import { type Playback, startPlayback } from '#lib/playback.js';
	import {
		keyChords,
		keyName,
		keySymbol,
		type KeyScale,
		type PickedProgression,
		PROGRESSION_ORDER,
		progressionChords,
		progressionDrill,
		progressionNumerals,
		progressionSearch,
		progressionShapes,
		readProgression,
		SHAPE_STYLES,
		type ShapeStyle
	} from '#lib/progression-reference.js';

	const BEATS_PER_BAR = 4;
	const SCALE_ITEMS: readonly { value: KeyScale; label: string }[] = [
		{ value: 'major', label: 'Major' },
		{ value: 'minor', label: 'Minor' }
	];
	/** Shorter than the patterns' own names, which say "Strum" again. */
	const STRUM_ITEMS: readonly { value: StrumPatternName; label: string }[] = [
		{ value: 'eightStep', label: 'Down, down up, up down up' },
		{ value: 'downDownUp', label: 'Down, down up' },
		{ value: 'onTheBeat', label: 'Down on the beat' }
	];
	const FIRST_BPM = 72;
	/** How far one press of the tempo buttons moves, in beats per minute. */
	const TEMPO_STEP = 4;
	/** Beats before the end of a time through at which the next one is scheduled, so the loop has no gap. */
	const LOOK_AHEAD = 2;

	/**
	 * The key and the progression come from the address, as `?key=G&scale=major&progression=1564`. They are read in
	 * the browser because this page is built ahead of time, when there is no address to read.
	 */
	let looked = $state(false);

	const picked = $derived<PickedProgression>(
		looked ? readProgression(page.url.searchParams) : readProgression(new URLSearchParams())
	);
	const keyText = $derived(`${keyName(picked)} ${picked.scale}`);
	const numerals = $derived(progressionNumerals(picked.progression, picked.scale));
	const sevenChords = $derived(keyChords(picked));

	let style = $state<ShapeStyle>('open');
	let strum = $state<StrumPatternName>('eightStep');
	let bpm = $state(FIRST_BPM);
	let metronome = $state(true);

	const drill = $derived(progressionDrill(picked, strum));
	const part = $derived(guitarPart(drill, TUNINGS.guitar, progressionShapes(progressionChords(picked), style)));
	const bars = $derived(drill.totalBeats / BEATS_PER_BAR);

	let playing = $state(false);
	/** Where the loop has got to in this time through, in beats. Negative during the count-in, `null` when stopped. */
	let beat = $state<number | null>(null);
	let countText = $state('');
	let noAudio = $state(false);
	const current = $derived(beat === null || beat < 0 ? 0 : Math.min(Math.floor(beat / BEATS_PER_BAR), bars - 1));

	/** The time through being heard, and the one scheduled to follow it. */
	let playback: Playback | null = null;
	let following: Playback | null = null;
	let frame = 0;

	const schedule = (startTime?: number) =>
		startPlayback(engine, drill, {
			bpm,
			metronome,
			guide: true,
			countIn: startTime === undefined ? BEATS_PER_BAR : 0,
			strings: part.midi,
			strums: part.strokes,
			...(startTime === undefined ? {} : { startTime })
		});

	const tick = () => {
		if (!playback) return;
		let now = playback.beat();
		if (!following && now >= drill.totalBeats - LOOK_AHEAD) {
			following = schedule(playback.startTime + drill.totalBeats * secondsPerBeat(bpm));
		}
		if (following && now >= drill.totalBeats) {
			playback = following;
			following = null;
			now = playback.beat();
		}
		beat = now;
		const position = playback.position();
		countText =
			position.phase === 'count-in'
				? `Count in ${position.count}`
				: `Bar ${Math.min(Math.floor(now / BEATS_PER_BAR), bars - 1) + 1} of ${bars}, looping`;
		frame = requestAnimationFrame(tick);
	};

	const start = () => {
		if (playing) return;
		playback = schedule();
		if (!playback) {
			noAudio = true;
			return;
		}
		noAudio = false;
		playing = true;
		tick();
	};

	const stop = () => {
		cancelAnimationFrame(frame);
		playback?.stop();
		following?.stop();
		playback = null;
		following = null;
		playing = false;
		beat = null;
	};

	/** A new key, progression, shape, strum or tempo stops the loop, so what is heard always matches the page. */
	$effect(() => {
		void [drill, part, bpm, metronome];
		untrack(stop);
	});
	onMount(() => {
		looked = true;
		return stop;
	});

	const show = (next: PickedProgression) => {
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is resolved; only the search is added
		void goto(resolve('/(app)/reference/progressions') + progressionSearch(next), { replace: true, reset: false });
	};

	const chordHref = (root: number, quality: Parameters<typeof chordSearch>[0]['quality']) =>
		resolve('/(app)/reference/chords') + chordSearch({ root, quality });
</script>

<svelte:head>
	<title>{looked ? `${numerals} in ${keyText}: Progressions: practice` : 'Progressions: practice'}</title>
	<meta
		name="description"
		content="Common chord progressions in any key, with a shape for each bar, to play along with at any tempo." />
</svelte:head>

{#snippet chips<T extends string>(
	label: string,
	items: readonly { value: T; label: string }[],
	value: T,
	pick: (value: T) => void
)}
	<div class="field" role="group" aria-label={label}>
		<span class="label" aria-hidden="true">{label}</span>
		<div class="chips">
			{#each items as item (item.value)}
				<button type="button" class="chip" aria-pressed={item.value === value} onclick={() => pick(item.value)}>
					{item.label}
				</button>
			{/each}
		</div>
	</div>
{/snippet}

<main>
	<div>
		<h1>Progressions</h1>
		<p class="lead">
			Common chord progressions in any key, with a shape for each bar. Play along at any tempo. Nothing here is graded
			or saved.
		</p>
	</div>

	<section class="pickers" aria-label="Pick a key and how to play it">
		<div class="field" role="group" aria-labelledby="key-label">
			<span class="label" id="key-label">Key</span>
			<div class="chips">
				{#each ROOT_NAMES as rootName, key (rootName)}
					<button type="button" class="chip" aria-pressed={key === picked.key} onclick={() => show({ ...picked, key })}>
						{rootName}
					</button>
				{/each}
			</div>
		</div>
		{@render chips('Major or minor', SCALE_ITEMS, picked.scale, (scale) => show({ ...picked, scale }))}
		{@render chips('Shapes', SHAPE_STYLES, style, (next) => (style = next))}
		{@render chips('Strum', STRUM_ITEMS, strum, (next) => (strum = next))}
	</section>

	<div class="body">
		<ul class="list" aria-label="Progressions">
			{#each PROGRESSION_ORDER as progression (progression)}
				{@const each = { ...picked, progression }}
				<li>
					<button type="button" aria-pressed={progression === picked.progression} onclick={() => show(each)}>
						<span class="numerals">{progressionNumerals(progression, picked.scale)}</span>
						<span class="symbols">
							{progressionChords(each)
								.map((chord) => keySymbol(chord, each))
								.join(' ')}
						</span>
					</button>
				</li>
			{/each}
		</ul>

		<div class="play">
			<div class="title" aria-live="polite">
				<h2>{numerals} in {keyText}</h2>
				<span class="aside">One chord per bar</span>
			</div>
			<ReadAbout id={PROGRESSION_CONCEPTS[picked.progression]} />

			<Panel>
				<GuitarChords {drill} {part} {current} {beat} />
			</Panel>

			<div class="transport">
				{#if playing}
					<Button variant="primary" icon="i-bi-stop-fill" onclick={stop}>Stop</Button>
				{:else}
					<Button variant="primary" icon="i-bi-play-fill" onclick={start}>Play</Button>
				{/if}
				<span class="position">{playing ? countText : 'Ready'}</span>
				<div class="tempo" role="group" aria-label="Tempo">
					<button
						type="button"
						aria-label="Slower"
						disabled={bpm <= TEMPO_MIN}
						onclick={() => (bpm = clampTempo(bpm - TEMPO_STEP))}>
						<span class="i-bi-dash" aria-hidden="true"></span>
					</button>
					<span class="bpm">{bpm} bpm</span>
					<button
						type="button"
						aria-label="Faster"
						disabled={bpm >= TEMPO_MAX}
						onclick={() => (bpm = clampTempo(bpm + TEMPO_STEP))}>
						<span class="i-bi-plus" aria-hidden="true"></span>
					</button>
				</div>
				<Toggle bind:checked={metronome}>Metronome</Toggle>
			</div>
			{#if noAudio}
				<p class="warning" role="alert">This browser has no Web Audio, so it cannot play the loop.</p>
			{/if}

			<Panel>
				<h3>The seven chords of {keyText}</h3>
				<ul class="seven">
					{#each sevenChords as { chord, numeral, symbol, inUse } (numeral)}
						<li>
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is resolved; only the search is added -->
							<a href={chordHref(chord.root, chord.quality)} class:in-use={inUse}>
								<span class="numeral">{numeral}</span>
								<span class="symbol">{symbol}</span>
								{#if inUse}<span class="visually-hidden">, in this progression</span>{/if}
							</a>
						</li>
					{/each}
				</ul>
				<p class="hint">The chords of this progression are bold, with a brighter edge. Each opens its Chords page.</p>
			</Panel>
		</div>
	</div>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-6);
		width: 100%;
		max-width: 67.5rem;
		margin: 0 auto;
		padding: 2.5rem var(--fc-space-8) var(--fc-space-16);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	.lead {
		max-width: 62ch;
		margin: var(--fc-space-2) 0 0;
		color: var(--fc-muted);
	}

	.pickers {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	.field {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	.label {
		width: 7.5rem;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.chips {
		display: flex;
		flex: 1 1 18rem;
		flex-wrap: wrap;
		gap: var(--fc-space-1);
	}

	.chip {
		min-width: 2.25rem;
		min-height: 2.25rem;
		padding: 0 0.625rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: inherit;
		font-size: var(--fc-text-sm);
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease);
	}

	.chip:hover {
		border-color: var(--fc-accent);
	}

	.chip[aria-pressed='true'] {
		border-color: var(--fc-accent);
		background: var(--fc-accent);
		color: var(--fc-bg);
		font-weight: 600;
	}

	.body {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--fc-space-6) var(--fc-space-8);
	}

	.list {
		display: flex;
		flex: 1 1 15rem;
		flex-direction: column;
		max-width: 18rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.list button {
		display: flex;
		flex-direction: column;
		gap: 1px;
		width: 100%;
		padding: var(--fc-space-2) var(--fc-space-3);
		border: 0;
		border-left: 2px solid transparent;
		background: transparent;
		color: var(--fc-fg);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease);
	}

	.list button:hover {
		background: var(--fc-raised);
	}

	.list button[aria-pressed='true'] {
		border-left-color: var(--fc-accent);
		background: var(--fc-raised);
	}

	.list button[aria-pressed='true'] .numerals {
		font-weight: 600;
	}

	.symbols {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.play {
		display: flex;
		flex: 999 1 35rem;
		flex-direction: column;
		gap: var(--fc-space-4);
		min-width: 0;
	}

	.title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	h2 {
		margin: 0;
		font: 500 1.75rem / 1.1 var(--fc-font-title);
	}

	.aside,
	.hint {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.transport {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-3) var(--fc-space-4);
	}

	.position {
		min-width: 10rem;
		font-variant-numeric: tabular-nums;
	}

	.tempo {
		display: flex;
		align-items: center;
		gap: var(--fc-space-1);
	}

	.tempo button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: var(--fc-control);
		height: var(--fc-control);
		padding: 0;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: inherit;
		cursor: pointer;
		transition: background-color var(--fc-fast) var(--fc-ease);
	}

	.tempo button:hover:not(:disabled) {
		background: var(--fc-raised);
	}

	.tempo button:disabled {
		border-color: var(--fc-line);
		color: var(--fc-muted);
		cursor: default;
	}

	.bpm {
		min-width: 4.5rem;
		font-variant-numeric: tabular-nums;
		text-align: center;
	}

	.warning {
		margin: 0;
		color: var(--fc-red);
	}

	h3 {
		margin: 0 0 var(--fc-space-3);
		font-size: var(--fc-text-md);
		font-weight: 600;
	}

	.seven {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: var(--fc-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.seven a {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		min-height: 3.25rem;
		padding: var(--fc-space-2) var(--fc-space-1);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		color: var(--fc-muted);
		text-decoration: none;
		transition: border-color var(--fc-fast) var(--fc-ease);
	}

	.seven a:hover {
		border-color: var(--fc-accent);
	}

	.seven a.in-use {
		border-color: var(--fc-edge);
		color: var(--fc-fg);
	}

	.seven a.in-use .symbol {
		font-weight: 700;
	}

	.numeral {
		font-size: var(--fc-text-xs);
		color: var(--fc-muted);
	}

	.hint {
		margin: var(--fc-space-3) 0 0;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		.chip,
		.list button,
		.tempo button,
		.seven a {
			transition: none;
		}
	}

	@media (max-width: 40rem) {
		main {
			padding-inline: var(--fc-space-4);
		}

		.label {
			width: 100%;
		}

		.list {
			max-width: none;
		}

		.seven {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>
