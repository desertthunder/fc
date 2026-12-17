<script lang="ts">
	import { type ScaleName, SCALES } from '@fc/theory';
	import { Button, Fretboard, type KeyMark, Panel, PianoKeys } from '@fc/ui';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { engine, loadPiano } from '#lib/audio.js';
	import ChipRadios from '#lib/components/ChipRadios.svelte';
	import ReadAbout from '#lib/components/ReadAbout.svelte';
	import { type ExamplePlayback, planExample, startExample } from '#lib/examples.js';
	import { SCALE_CONCEPTS } from '#lib/lookup-concepts.js';
	import {
		describeScale,
		keyNotes,
		KEYS_FROM,
		KEYS_TO,
		neckEnd,
		type PickedScale,
		positionsOf,
		readScale,
		ROOT_NAMES,
		SCALE_LIST,
		scaleDots,
		scaleSearch,
		scaleTitle,
		spellScale,
		upAndDown
	} from '#lib/scale-reference.js';

	/**
	 * The scale comes from the address, as `?root=D&scale=dorian`. It is read in the browser because this page is built
	 * ahead of time, when there is no address to read.
	 */
	let looked = $state(false);
	onMount(() => {
		looked = true;
		void loadPiano(KEYS_FROM, KEYS_TO, resolve('/'));
		return () => playing?.stop();
	});

	const picked = $derived<PickedScale>(looked ? readScale(page.url.searchParams) : { root: 0, scale: 'major' });
	const title = $derived(scaleTitle(picked));
	const notes = $derived(spellScale(picked));
	const aka = $derived(SCALES[picked.scale].aka ?? []);
	const keys = $derived(keyNotes(picked));
	const keyMarks = $derived(
		Object.fromEntries(keys.map(({ midi, note }): [number, KeyMark] => [midi, note.interval === 0 ? 'root' : 'tone']))
	);
	const keyLabels = $derived(Object.fromEntries(keys.map(({ midi, note }) => [midi, note.name])));
	const positions = $derived(positionsOf(picked));
	const to = $derived(neckEnd(positions));

	/** The position the neck picks out, 1 to 5, or 0 for the whole neck. A new scale goes back to the whole neck. */
	let position = $state(0);
	const dots = $derived(scaleDots(picked, to, positions[position - 1]));
	/** Note names for the fretboard: the scale's own spelling for its notes, the key's for the rest. */
	const neckNames = $derived(ROOT_NAMES.map((name, pc) => notes.find((note) => note.pitchClass === pc)?.name ?? name));

	const show = (next: PickedScale) => {
		position = 0;
		stop();
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is resolved; only the search is added
		void goto(resolve('/(app)/reference/scales') + scaleSearch(next), { replace: true, reset: false });
	};

	let playing = $state<ExamplePlayback | null>(null);

	const stop = () => {
		playing?.stop();
		playing = null;
	};

	const play = () => {
		stop();
		const playback = startExample(engine, planExample(upAndDown(picked), 'keys'));
		if (!playback) return;
		playing = playback;
		void playback.done.then(() => {
			if (playing === playback) playing = null;
		});
	};

	const rootGroups = [{ options: ROOT_NAMES.map((name, root) => ({ value: root, label: name })) }];
	const scaleGroups = SCALE_LIST.map(({ name, scales }) => ({
		heading: name,
		options: scales.map((scale) => ({ value: scale, label: SCALES[scale].name }))
	}));
	const positionGroups = [{ options: ['All', '1', '2', '3', '4', '5'].map((label, value) => ({ value, label })) }];

	const spoken = $derived(
		notes.map((note) => `${note.name}, ${note.interval === 0 ? 'the root' : note.degree}`).join('; ')
	);
</script>

<svelte:head>
	<title>{looked ? `${title}: Scales: practice` : 'Scales: practice'}</title>
	<meta
		name="description"
		content="31 scales from any root: their notes and degrees, on keys and on the guitar neck, played up and down." />
</svelte:head>

<main>
	<div>
		<h1>Scales</h1>
		<p class="lead">31 scales from any root, on keys and on the guitar neck.</p>
	</div>

	<section class="pickers" aria-label="Pick a scale">
		<ChipRadios
			label="Root"
			groups={rootGroups}
			value={picked.root}
			onpick={(root: number) => show({ root, scale: picked.scale })} />
		<ChipRadios
			label="Scale"
			groups={scaleGroups}
			value={picked.scale}
			onpick={(scale: ScaleName) => show({ root: picked.root, scale })} />
	</section>

	<section class="title" aria-live="polite">
		<div class="name">
			<h2>{title}</h2>
			{#if aka.length > 0}<p class="aka">Also called {aka.join(', ')}</p>{/if}
			<p class="about">{describeScale(picked)}</p>
			<ReadAbout id={SCALE_CONCEPTS[picked.scale]} />
		</div>
		<ol class="notes" aria-label="Notes: {spoken}">
			{#each notes as note (note.interval)}
				<li class:root={note.interval === 0} aria-hidden="true">
					<span class="note">{note.name}</span>
					<span class="degree">{note.degree}</span>
				</li>
			{/each}
		</ol>
		{#if playing}
			<Button icon="i-bi-stop-fill" onclick={stop}>Stop</Button>
		{:else}
			<Button icon="i-bi-play-fill" onclick={play}>Play up and down</Button>
		{/if}
	</section>

	<Panel>
		<h3>On keys</h3>
		<div class="keys">
			<PianoKeys
				label="{title} on piano keys, from {notes[0].name} up an octave"
				from={KEYS_FROM}
				to={KEYS_TO}
				marks={keyMarks}
				labels={keyLabels}
				onpress={(midi: number) => engine.unlock() && engine.tone(midi, { voice: 'keys' })} />
		</div>
	</Panel>

	<Panel>
		<div class="guitar-head">
			<h3>On guitar</h3>
			{#if positions.length > 0}
				<ChipRadios
					label="Position"
					groups={positionGroups}
					value={position}
					onpick={(next: number) => (position = next)} />
			{/if}
		</div>
		<div class="neck">
			<Fretboard
				label={position === 0
					? `${title} on the neck up to fret ${to}`
					: `${title} on the neck, with position ${position} at frets ${positions[position - 1].lowest} to ${positions[position - 1].highest} picked out`}
				{to}
				{dots}
				names={neckNames} />
		</div>
		<ul class="legend">
			<li><span class="swatch root" aria-hidden="true"></span>Root: {notes[0].name}</li>
			<li><span class="swatch scale" aria-hidden="true"></span>In the scale</li>
			{#if position > 0}<li><span class="swatch quiet" aria-hidden="true"></span>Outside the position</li>{/if}
		</ul>
	</Panel>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-6);
		/* Its own width, not its content's: the neck below scrolls inside it rather than widening the page. */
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
		gap: var(--fc-space-4);
	}

	.title {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-3) var(--fc-space-6);
		padding-top: var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
	}

	.name {
		flex: 1 1 18rem;
	}

	h2 {
		margin: 0;
		font: 500 1.75rem / 1.1 var(--fc-font-title);
	}

	.aka,
	.about {
		margin: var(--fc-space-1) 0 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.notes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.notes li {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 2.75rem;
		padding: 0.375rem 0.25rem;
		border: 1px solid var(--fc-line);
		border-radius: 1.5rem;
	}

	/* The root is a square with a purple edge, the other notes rounded, so it differs in shape as well as color. */
	.notes li.root {
		border: 2px solid var(--fc-purple);
		border-radius: 2px;
	}

	.note {
		font-weight: 600;
	}

	.degree {
		font-size: var(--fc-text-xs);
		color: var(--fc-muted);
	}

	h3 {
		margin: 0 0 var(--fc-space-3);
		font-size: var(--fc-text-md);
		font-weight: 600;
	}

	.guitar-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--fc-space-2) var(--fc-space-6);
		margin-bottom: var(--fc-space-3);
	}

	.guitar-head h3 {
		flex-grow: 1;
		margin: 0;
	}

	/* Two octaves of keys stay readable on a phone by scrolling sideways rather than shrinking. */
	.keys {
		overflow-x: auto;
	}

	.keys :global(.piano) {
		min-width: 30rem;
	}

	/* Fifteen frets stay readable on a phone by scrolling sideways rather than shrinking. */
	.neck {
		overflow-x: auto;
	}

	.neck :global(svg) {
		min-width: 40rem;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2) var(--fc-space-6);
		margin: var(--fc-space-2) 0 0;
		padding: 0;
		list-style: none;
		font-size: var(--fc-text-sm);
	}

	.legend li {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
	}

	.swatch {
		width: 0.875rem;
		height: 0.875rem;
		border-radius: 50%;
	}

	.swatch.root {
		border-radius: 2px;
		background: var(--fc-purple);
	}

	.swatch.scale {
		border: 1px solid var(--fc-fg);
		background: var(--fc-bg);
	}

	.swatch.quiet {
		border: 1px solid var(--fc-edge);
		background: var(--fc-raised);
	}

	@media (max-width: 40rem) {
		main {
			padding-inline: var(--fc-space-4);
		}
	}
</style>
