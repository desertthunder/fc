<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { type LatticeTriangle, NEIGHBOR_MOVES, neighbor, NOTE_NAMES_FLAT } from '@fc/theory';
	import Button from './Button.svelte';
	import Lattice from './Lattice.svelte';

	const { Story } = defineMeta({ title: 'Music/Lattice', component: Lattice });

	/** D♭ major. With B at the bottom left node, D♭ sits near the middle of the default grid. */
	const D_FLAT_MAJOR = [1, 3, 5, 6, 8, 10, 0];
	const ORIGIN = 11;

	/** D♭, A♭, E♭m, B♭m, E♭. */
	const path: LatticeTriangle[] = [
		{ q: 2, r: 3, up: true },
		{ q: 3, r: 3, up: true },
		{ q: 4, r: 2, up: false },
		{ q: 5, r: 2, up: false },
		{ q: 4, r: 3, up: true }
	];
	const neighbors = (chord: LatticeTriangle | undefined) =>
		chord ? NEIGHBOR_MOVES.map((move) => neighbor(chord, move)) : [];

	let picked: LatticeTriangle[] = $state([]);
	let lattice: { announce: (message: string) => void } | undefined = $state();

	function add(chord: LatticeTriangle) {
		if (picked.length >= 8) {
			lattice?.announce('Eight chords is the limit for now');
			return;
		}
		picked = [...picked, chord];
		lattice?.announce(`Added as chord ${picked.length}`);
	}
</script>

<Story name="A key and a path">
	{#snippet template()}
		<Lattice
			origin={ORIGIN}
			names={NOTE_NAMES_FLAT}
			key={D_FLAT_MAJOR}
			{path}
			lit={path[1]}
			suggested={neighbors(path.at(-1))} />
	{/snippet}
</Story>

<Story name="No key, nothing picked">
	{#snippet template()}
		<Lattice origin={ORIGIN} names={NOTE_NAMES_FLAT} />
	{/snippet}
</Story>

<Story name="Pick chords">
	{#snippet template()}
		<div class="col">
			<Lattice
				bind:this={lattice}
				origin={ORIGIN}
				names={NOTE_NAMES_FLAT}
				key={D_FLAT_MAJOR}
				path={picked}
				lit={picked.at(-1)}
				suggested={neighbors(picked.at(-1))}
				onpick={add} />
			<Button onclick={() => (picked = [])}>Clear the path</Button>
		</div>
	{/snippet}
</Story>

<Story name="On a phone">
	{#snippet template()}
		<div class="phone">
			<Lattice
				columns={5}
				rows={5}
				side={77}
				origin={10}
				names={NOTE_NAMES_FLAT}
				key={D_FLAT_MAJOR}
				path={[{ q: 1, r: 2, up: true }]}
				lit={{ q: 1, r: 2, up: true }}
				suggested={neighbors({ q: 1, r: 2, up: true })} />
		</div>
	{/snippet}
</Story>

<style>
	.col {
		display: grid;
		justify-items: start;
		gap: var(--fc-space-4);
	}

	.phone {
		width: 22.5rem;
	}
</style>
