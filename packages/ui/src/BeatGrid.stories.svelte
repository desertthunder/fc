<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import BeatGrid, { type BeatStep } from './BeatGrid.svelte';

	const { Story } = defineMeta({ title: 'Music/Beat grid', component: BeatGrid });

	/** Build a bar from strings, one character per step: hands, then accents (`>`), then grace notes (`f`, `d`). */
	const bar = (hands: string, accents = '', grace = ''): BeatStep[] =>
		[...hands].map((hand, i) => ({
			hit: hand !== '.',
			hand: hand === 'R' || hand === 'L' ? hand : undefined,
			accent: accents[i] === '>',
			grace: grace[i] === 'f' ? 'flam' : grace[i] === 'd' ? 'drag' : undefined
		}));

	const paradiddle = bar('RLRRLRLLRLRRLRLL', '>...>...>...>...');
	const doubleParadiddle = bar('RLRLRRLRLRLL', '>.....>.....');
	const flamTap = bar('RRLLRRLLRRLLRRLL', '>.>.>.>.>.>.>.>.', 'f.f.f.f.f.f.f.f.');
	const dragTap = bar('R.L.L.R.R.L.L.R.', '..>...>...>...>.', 'd...d...d...d...');
	const tresillo = bar('x..x..x.x..x..x.');
	const sixEight = bar('xxxxxx', '>..>..');
	const sevenEight = bar('xxxxxxx', '>.>.>..');
	const timings = { 0: '+6', 1: '−9', 2: '+4', 3: '+11', 4: '−3', 5: '+19', 6: 'now' };
</script>

<Story name="Single paradiddle, mid take">
	{#snippet template()}
		<div class="box">
			<BeatGrid label="Single paradiddle" steps={paradiddle} current={6} foot={[0, 4, 8, 12]} notes={timings} />
		</div>
	{/snippet}
</Story>

<Story name="Triplets">
	{#snippet template()}
		<div class="box">
			<BeatGrid label="Double paradiddle" steps={doubleParadiddle} current={3} foot={[0, 6]} />
		</div>
	{/snippet}
</Story>

<Story name="Grouped eighth-note bars">
	{#snippet template()}
		<div class="box">
			<BeatGrid label="6/8" steps={sixEight} beats={6} groups={[3, 3]} foot={[0, 3]} />
			<BeatGrid label="7/8" steps={sevenEight} beats={7} groups={[2, 2, 3]} foot={[0, 2, 4]} />
		</div>
	{/snippet}
</Story>

<Story name="Flams">
	{#snippet template()}
		<div class="box">
			<BeatGrid label="Flam tap" steps={flamTap} foot={[0, 4, 8, 12]} />
		</div>
	{/snippet}
</Story>

<Story name="Drags and rests">
	{#snippet template()}
		<div class="box">
			<BeatGrid label="Single drag tap" steps={dragTap} current={1} foot={[0, 4, 8, 12]} />
		</div>
	{/snippet}
</Story>

<Story name="A pattern with no sticking">
	{#snippet template()}
		<div class="box">
			<BeatGrid label="Tresillo" steps={tresillo} current={3} foot={[0, 8]} />
		</div>
	{/snippet}
</Story>

<Story name="On a phone, two rows">
	{#snippet template()}
		<div class="phone">
			<BeatGrid
				label="Single paradiddle, first half"
				steps={paradiddle.slice(0, 8)}
				beats={2}
				current={6}
				foot={[0, 4]} />
			<BeatGrid
				label="Single paradiddle, second half"
				steps={paradiddle.slice(8)}
				beats={2}
				firstBeat={3}
				foot={[0, 4]} />
		</div>
	{/snippet}
</Story>

<style>
	.box {
		width: 44rem;
		max-width: 100%;
	}

	.phone {
		display: grid;
		gap: var(--fc-space-3);
		width: 22.5rem;
	}
</style>
