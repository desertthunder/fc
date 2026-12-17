<script module lang="ts">
	import {
		CHORD_QUALITIES,
		chordShape,
		chordShapes,
		chordSymbol,
		diatonicChord,
		noteNames,
		romanNumeral,
		SCALES,
		type StringedInstrument
	} from '@fc/theory';
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import ChordDiagram from './ChordDiagram.svelte';

	const { Story } = defineMeta({ title: 'Music/Chord diagram', component: ChordDiagram });

	const SHARPS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
	const ROOTS = SHARPS.map((_, root) => root);
	const INSTRUMENTS: StringedInstrument[] = ['guitar', 'ukulele'];

	/** The seven chords of C major, as a chord drill runs through them. */
	const inKey = (sevenths: boolean) =>
		SCALES.major.intervals.map((_, degree) => {
			const chord = diatonicChord(0, 'major', degree, sevenths);
			return {
				chord,
				name: chordSymbol(chord, noteNames(0, SCALES.major.intervals)),
				roman: romanNumeral(chord, 'major')
			};
		});
</script>

<Story name="Open chord">
	{#snippet template()}
		<ChordDiagram label="C major" {...chordShape('guitar', 0, '')} />
	{/snippet}
</Story>

<Story name="Barre chord">
	{#snippet template()}
		<ChordDiagram label="F major" {...chordShape('guitar', 5, '')} />
	{/snippet}
</Story>

<Story name="Higher up the neck">
	{#snippet template()}
		<ChordDiagram label="C sharp minor" {...chordShape('guitar', 1, 'm')} />
	{/snippet}
</Story>

<Story name="Ukulele">
	{#snippet template()}
		<ChordDiagram label="G major" {...chordShape('ukulele', 7, '')} />
	{/snippet}
</Story>

<Story name="Sizes and a chord to come">
	{#snippet template()}
		<div class="row">
			<div style:--fc-chord-scale="0.62"><ChordDiagram label="A minor" {...chordShape('guitar', 9, 'm')} /></div>
			<ChordDiagram label="A minor" {...chordShape('guitar', 9, 'm')} />
			<div style:--fc-chord-scale="1.9"><ChordDiagram label="A minor" {...chordShape('guitar', 9, 'm')} /></div>
			<ChordDiagram label="A minor, coming up" {...chordShape('guitar', 9, 'm')} quiet />
		</div>
	{/snippet}
</Story>

<Story name="The chords of a key">
	{#snippet template()}
		{#each INSTRUMENTS as instrument (instrument)}
			{#each [false, true] as sevenths (sevenths)}
				<p class="heading">{instrument}, C major{sevenths ? ' with sevenths' : ''}</p>
				<div class="row">
					{#each inKey(sevenths) as { chord, name, roman } (roman)}
						<figure>
							<figcaption>{name} <span>{roman}</span></figcaption>
							<ChordDiagram label={name} {...chordShape(instrument, chord.root, chord.quality)} />
						</figure>
					{/each}
				</div>
			{/each}
		{/each}
	{/snippet}
</Story>

<Story name="Every shape up the neck">
	{#snippet template()}
		{#each CHORD_QUALITIES as quality (quality)}
			<p class="heading">{quality ? chordSymbol({ root: 0, quality }, SHARPS) : 'C major'}</p>
			<div class="row">
				{#each chordShapes('guitar', 0, quality) as shape, index (index)}
					<figure>
						<figcaption>{shape.form ? `${shape.form} form` : `Shape ${index + 1}`}</figcaption>
						<ChordDiagram label={chordSymbol({ root: 0, quality }, SHARPS)} {...shape} />
					</figure>
				{/each}
			</div>
		{/each}
	{/snippet}
</Story>

<Story name="Every chord">
	{#snippet template()}
		{#each INSTRUMENTS as instrument (instrument)}
			{#each CHORD_QUALITIES as quality (quality)}
				<p class="heading">{instrument}, {quality || 'major'}</p>
				<div class="row">
					{#each ROOTS as root (root)}
						<figure>
							<figcaption>{chordSymbol({ root, quality }, SHARPS)}</figcaption>
							{#each chordShapes(instrument, root, quality).slice(0, 1) as shape (shape)}
								<ChordDiagram
									label={chordSymbol({ root, quality }, SHARPS)}
									{...instrument === 'guitar' ? chordShape(instrument, root, quality) : shape} />
							{/each}
						</figure>
					{/each}
				</div>
			{/each}
		{/each}
	{/snippet}
</Story>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--fc-space-4);
	}

	.heading {
		margin: var(--fc-space-6) 0 var(--fc-space-2);
		font: var(--fc-text-sm) var(--fc-font-mono);
		color: var(--fc-muted);
		text-transform: capitalize;
	}

	figure {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--fc-space-1);
		margin: 0;
	}

	figcaption {
		font-weight: 500;
	}

	figcaption span {
		font: var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
	}
</style>
