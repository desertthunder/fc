<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Button from './Button.svelte';
	import type { TabBar, TabPosition, TabView } from './tab';
	import TabStrip from './TabStrip.svelte';
	import Toggle from './Toggle.svelte';

	const { Story } = defineMeta({ title: 'Music/Tab strip', component: TabStrip, parameters: { layout: 'padded' } });

	/** One finger to a fret: frets 5 to 8 on two strings a bar, down on the beat and up on the "and". */
	const spider: TabBar[] = [
		[6, 5],
		[4, 3],
		[2, 1],
		[3, 4]
	].map((pair) =>
		pair.flatMap((string, i) =>
			[5, 6, 7, 8].map((fret, j) => ({
				string,
				fret,
				at: i * 4 + j,
				stroke: j % 2 ? ('up' as const) : ('down' as const)
			}))
		)
	);

	/** An open E minor chord strummed, then picked out from the low string up. */
	const chord: TabBar[] = [
		[
			...[0, 2, 2, 0, 0, 0].map((fret, i) => ({ string: 6 - i, fret, at: 0, stroke: 'down' as const })),
			...[0, 2, 2, 0, 0, 0].map((fret, i) => ({ string: 6 - i, fret, at: i + 2 }))
		]
	];

	/** E minor at fret 12, then B minor at fret 7, as natural harmonics on the top three strings. */
	const naturals: TabBar[] = [12, 7].map((fret) =>
		[3, 2, 1, 2].map((string, i) => ({ string, fret, at: i * 2, harmonic: 'natural' as const }))
	);

	/** A C major arpeggio as artificial harmonics: each note fretted, then touched 12 frets higher. */
	const artificial: TabBar[] = [
		[
			{ string: 5, fret: 3, at: 0, harmonic: 'artificial' },
			{ string: 4, fret: 2, at: 2, harmonic: 'artificial' },
			{ string: 4, fret: 5, at: 4, harmonic: 'artificial' },
			{ string: 2, fret: 1, at: 6, harmonic: 'artificial', touch: 13 }
		]
	];

	/** A short melody with sixteenths, a dotted rhythm, a rest and accidentals, to show the staff's marks. */
	const melody: TabBar[] = [
		[
			{ string: 3, fret: 2, at: 2 },
			{ string: 3, fret: 4, at: 4 },
			{ string: 2, fret: 1, at: 6 },
			{ string: 2, fret: 3, at: 7 },
			{ string: 2, fret: 4, at: 8 },
			{ string: 2, fret: 3, at: 11 },
			{ string: 1, fret: 1, at: 12 }
		],
		[
			{ string: 1, fret: 3, at: 0 },
			{ string: 1, fret: 2, at: 8 },
			{ string: 6, fret: 0, at: 12 }
		]
	];

	let withStaff = $state(true);
	let narrowStaff = $state(false);
	let narrow: TabPosition = $state({ bar: 0, note: 5 });
	let narrowShown: TabView | undefined = $state();

	function next() {
		const note = narrow.note + 1;
		narrow =
			note < spider[narrow.bar].length ? { ...narrow, note } : { bar: (narrow.bar + 1) % spider.length, note: 0 };
	}
</script>

<Story name="One bar">
	{#snippet template()}
		<TabStrip
			label="Frets 5 to 8 on strings 6 and 5, alternate picking"
			bars={spider.slice(0, 1)}
			current={{ bar: 0, note: 5 }} />
	{/snippet}
</Story>

<Story name="Several bars">
	{#snippet template()}
		<TabStrip
			label="Frets 5 to 8 on every string, alternate picking"
			bars={spider}
			noteNames
			current={{ bar: 1, note: 2 }} />
	{/snippet}
</Story>

<Story name="Notes that sound together">
	{#snippet template()}
		<TabStrip label="E minor, strummed then picked" bars={chord} noteNames />
	{/snippet}
</Story>

<Story name="Natural harmonics">
	{#snippet template()}
		<TabStrip
			label="Harmonics at fret 12 then fret 7 on strings 3, 2 and 1"
			bars={naturals}
			noteNames
			current={{ bar: 0, note: 0 }} />
	{/snippet}
</Story>

<Story name="Artificial harmonics">
	{#snippet template()}
		<TabStrip label="C major arpeggio in artificial harmonics" bars={artificial} noteNames />
	{/snippet}
</Story>

<Story name="With the staff">
	{#snippet template()}
		<div class="stack">
			<Toggle bind:checked={withStaff}>Treble staff above the tab</Toggle>
			<TabStrip
				label="Frets 5 to 8 on every string, alternate picking"
				bars={spider}
				staff={withStaff}
				current={{ bar: 0, note: 5 }} />
		</div>
	{/snippet}
</Story>

<Story name="Staff with sixteenths and rests">
	{#snippet template()}
		<TabStrip label="A short melody on the top three strings" bars={melody} slots={16} staff noteNames />
	{/snippet}
</Story>

<Story name="Narrow screen">
	{#snippet template()}
		<div class="phone">
			<p>Bar {(narrowShown?.first ?? 0) + 1} of {spider.length}</p>
			<Toggle bind:checked={narrowStaff}>Treble staff above the tab</Toggle>
			<TabStrip
				label="Frets 5 to 8 on every string, alternate picking"
				bars={spider}
				noteNames
				staff={narrowStaff}
				current={narrow}
				bind:shown={narrowShown} />
			<Button onclick={next}>Next note</Button>
		</div>
	{/snippet}
</Story>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	.phone {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		box-sizing: border-box;
		width: 390px;
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
	}

	p {
		margin: 0;
		font-weight: 600;
	}
</style>
