<script lang="ts">
	import { playStrum } from '@fc/audio';
	import {
		CHORD_QUALITIES,
		type ChordQuality,
		chordShapes,
		NOTE_NAMES_SHARP,
		pitchClass,
		shapeNotes,
		TUNINGS
	} from '@fc/theory';
	import { Button, ChordDiagram, Fretboard, type KeyMark, Panel, PianoKeys, Segmented } from '@fc/ui';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { engine, loadPiano } from '#lib/audio.js';
	import ReadAbout from '#lib/components/ReadAbout.svelte';
	import {
		chordName,
		chordSearch,
		keysOf,
		keysVoicing,
		conceptsUsing,
		NECK_FRETS,
		neckDots,
		type PickedChord,
		pickedSymbol,
		readChord,
		ROOT_NAMES,
		shapeForm,
		shapePlace,
		spellChord,
		TYPE_LABELS
	} from '#lib/chord-reference.js';
	import { CONCEPTS } from '#lib/concepts/index.js';
	import { CHORD_CONCEPTS } from '#lib/lookup-concepts.js';
	import { progressionSearch } from '#lib/progression-reference.js';

	const KEYS_FROM = 48;
	const KEYS_TO = 84;

	/**
	 * The chord comes from the address, as `?root=F%23&type=m7`. It is read in the browser because this page is built
	 * ahead of time, when there is no address to read.
	 */
	let looked = $state(false);
	onMount(() => {
		looked = true;
		void loadPiano(KEYS_FROM, KEYS_TO, resolve('/'));
	});

	const chord = $derived<PickedChord>(looked ? readChord(page.url.searchParams) : { root: 0, quality: '' });
	const tones = $derived(spellChord(chord));
	const name = $derived(chordName(chord));
	const symbol = $derived(pickedSymbol(chord));
	const shapes = $derived(chordShapes('guitar', chord.root, chord.quality));
	const keys = $derived(keysOf(chord));
	const concepts = $derived(conceptsUsing(chord, CONCEPTS));

	/** The shape whose dots the fretboard marks. Picking another chord goes back to its first shape. */
	let picked = $state(0);
	let view = $state<'guitar' | 'keys'>('guitar');

	const shape = $derived(shapes[picked] ?? shapes[0]);
	const dots = $derived(neckDots(chord, shape));
	/** Note names for the fretboard: the chord's own spelling for its notes, sharps for the rest. */
	const neckNames = $derived(
		NOTE_NAMES_SHARP.map((sharp, pc) => tones.find((tone) => tone.pitchClass === pc)?.name ?? sharp)
	);
	const voicing = $derived(keysVoicing(chord));
	const keyMarks = $derived(Object.fromEntries(voicing.map((midi) => [midi, 'chord' as KeyMark])));
	const keyLabels = $derived(
		Object.fromEntries(
			voicing.map((midi) => [midi, tones.find((tone) => tone.pitchClass === pitchClass(midi))?.name ?? ''])
		)
	);

	const roles = $derived(tones.map((tone) => tone.role).join(', '));

	const show = (next: PickedChord) => {
		picked = 0;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is resolved; only the search is added
		void goto(resolve('/(app)/reference/chords') + chordSearch(next), { replace: true, reset: false });
	};

	/** The last sound started, stopped when the next one starts so strums do not pile up. */
	let sounding: ReturnType<typeof engine.bus> | undefined;

	const hear = () => {
		if (!engine.unlock()) return;
		sounding?.stop();
		sounding = engine.bus();
		// A chord with no guitar shape yet is heard as it is played on keys.
		if (view === 'keys' || !shape) {
			for (const midi of voicing) engine.tone(midi, { voice: 'keys', duration: 1.6, bus: sounding });
		} else if (shape) {
			playStrum(sounding.node, shapeNotes(TUNINGS.guitar, shape));
		}
	};

	const pickShape = (index: number) => {
		picked = index;
		hear();
	};

	const typeLabel = (quality: ChordQuality) => TYPE_LABELS[quality];

	/** The Progressions page in a key, on its first progression. */
	const progressionsIn = ({ root, scale }: { root: number; scale: 'major' | 'minor' }) =>
		resolve('/(app)/reference/progressions') + progressionSearch({ key: root, scale, progression: '1564' });
</script>

<svelte:head>
	<title>{looked ? `${symbol}: Chords: practice` : 'Chords: practice'}</title>
	<meta
		name="description"
		content="Every chord type in all twelve roots: its notes, each shape on the neck, and the keys it is in." />
</svelte:head>

<main>
	<div>
		<h1>Chords</h1>
		<p class="lead">Every chord type in all twelve roots, in each shape on the neck. Pick a root and a type.</p>
	</div>

	<section class="pickers" aria-label="Pick a chord">
		<div class="field" role="group" aria-labelledby="root-label">
			<span class="label" id="root-label">Root</span>
			<div class="chips">
				{#each ROOT_NAMES as rootName, root (rootName)}
					<button
						type="button"
						class="chip"
						aria-pressed={root === chord.root}
						onclick={() => show({ root, quality: chord.quality })}>
						{rootName}
					</button>
				{/each}
			</div>
		</div>
		<div class="field" role="group" aria-labelledby="type-label">
			<span class="label" id="type-label">Type</span>
			<div class="chips">
				{#each CHORD_QUALITIES as quality (quality)}
					<button
						type="button"
						class="chip"
						aria-pressed={quality === chord.quality}
						onclick={() => show({ root: chord.root, quality })}>
						{typeLabel(quality)}
					</button>
				{/each}
			</div>
		</div>
		<Segmented
			label="Show on"
			items={[
				{ value: 'guitar', label: 'Guitar' },
				{ value: 'keys', label: 'Keys' }
			]}
			bind:value={view} />
	</section>

	<section class="title" aria-live="polite">
		<h2>{name}</h2>
		<span class="notes">{tones.map((tone) => tone.name).join(' ')}</span>
		<span class="roles">{roles.charAt(0).toUpperCase() + roles.slice(1)}</span>
		<Button onclick={hear}>Hear it</Button>
	</section>
	<ReadAbout id={CHORD_CONCEPTS[chord.quality]} />

	{#if view === 'guitar'}
		<Panel>
			{#if shapes.length === 0}
				<p class="none">No guitar shape yet.</p>
			{:else}
				<div class="shapes" role="group" aria-label="Shapes of {name}">
					{#each shapes as each, index (index)}
						<button type="button" class="shape" aria-pressed={index === picked} onclick={() => pickShape(index)}>
							<span class="place">{shapePlace(each)}</span>
							<ChordDiagram label="{name}, {shapeForm(each)}" {...each} />
							<span class="form">{shapeForm(each)}</span>
						</button>
					{/each}
				</div>
				<p class="hint">
					{shapes.length === 1 ? 'One shape' : `${shapes.length} shapes`} of {name}, lowest on the neck first. Pick a
					shape to hear it and see its notes on the neck.
				</p>
			{/if}
		</Panel>

		<Panel>
			<div class="neck">
				<Fretboard
					label="Every {tones.map((tone) => tone.name).join(', ')} on the neck up to fret {NECK_FRETS}"
					to={NECK_FRETS}
					{dots}
					names={neckNames} />
			</div>
			<ul class="legend">
				<li><span class="swatch root" aria-hidden="true"></span>Root: {tones[0].name}</li>
				{#if shape}
					<li>
						<span class="swatch tone" aria-hidden="true"></span>Chord note in the picked shape
					</li>
				{/if}
				<li><span class="swatch quiet" aria-hidden="true"></span>Chord note elsewhere</li>
			</ul>
		</Panel>
	{:else}
		<Panel>
			<PianoKeys
				label="{name} on piano keys"
				from={KEYS_FROM}
				to={KEYS_TO}
				marks={keyMarks}
				labels={keyLabels}
				onpress={(midi: number) => engine.unlock() && engine.tone(midi, { voice: 'keys' })} />
		</Panel>
	{/if}

	<section class="links">
		<div>
			<h3>{symbol} is</h3>
			{#if keys.length > 0}
				<ul>
					{#each keys as found (found.key)}
						<li>
							{found.numeral} in
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is resolved; only the search is added -->
							<a href={progressionsIn(found)}>{found.key}</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p>Not built on a degree of any major or natural minor key.</p>
			{/if}
		</div>
		<div>
			<h3>Concepts that use it</h3>
			{#if concepts.length > 0}
				<ul>
					{#each concepts as concept (concept.id)}
						<li><a href={resolve('/(app)/concepts/[id]', { id: concept.id })}>{concept.title}</a></li>
					{/each}
				</ul>
			{:else}
				<p>No drill plays it yet.</p>
			{/if}
		</div>
	</section>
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
		gap: var(--fc-space-3);
	}

	.field {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	.label {
		width: 5.5rem;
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

	.pickers :global(.seg) {
		max-width: 16rem;
	}

	.title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--fc-space-2) var(--fc-space-4);
		padding-top: var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
	}

	h2 {
		margin: 0;
		font: 500 1.75rem / 1.1 var(--fc-font-title);
	}

	.notes,
	.roles {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.roles {
		flex: 1 1 auto;
	}

	.shapes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-3) var(--fc-space-6);
	}

	.shape {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--fc-space-1);
		padding: var(--fc-space-2) var(--fc-space-3);
		border: 2px solid transparent;
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: inherit;
		cursor: pointer;
		transition: border-color var(--fc-fast) var(--fc-ease);
	}

	.shape:hover {
		border-color: var(--fc-line);
	}

	.shape[aria-pressed='true'] {
		border-color: var(--fc-accent);
	}

	.place {
		font-weight: 600;
	}

	.form {
		font-size: var(--fc-text-xs);
		color: var(--fc-muted);
	}

	.none {
		margin: 0;
		color: var(--fc-muted);
	}

	.hint {
		margin: var(--fc-space-3) 0 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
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

	.swatch.tone {
		background: var(--fc-blue-light);
	}

	.swatch.quiet {
		border: 1px solid var(--fc-edge);
		background: var(--fc-raised);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-6) var(--fc-space-16);
	}

	.links > div {
		flex: 1 1 18rem;
	}

	h3 {
		margin: 0 0 var(--fc-space-2);
		font-size: var(--fc-text-md);
		font-weight: 600;
	}

	.links ul {
		margin: 0;
		padding-left: 1.125rem;
		line-height: 1.8;
	}

	.links p {
		margin: 0;
		color: var(--fc-muted);
	}

	a {
		color: var(--fc-accent);
	}

	@media (prefers-reduced-motion: reduce) {
		.chip,
		.shape {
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
	}
</style>
