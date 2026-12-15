<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Button from './Button.svelte';
	import type { TabBar, TabPosition, TabView } from './tab';
	import TabStrip from './TabStrip.svelte';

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

<Story name="Narrow screen">
	{#snippet template()}
		<div class="phone">
			<p>Bar {(narrowShown?.first ?? 0) + 1} of {spider.length}</p>
			<TabStrip
				label="Frets 5 to 8 on every string, alternate picking"
				bars={spider}
				noteNames
				current={narrow}
				bind:shown={narrowShown} />
			<Button onclick={next}>Next note</Button>
		</div>
	{/snippet}
</Story>

<style>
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
