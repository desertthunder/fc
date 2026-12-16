<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Staff from './Staff.svelte';

	const { Story } = defineMeta({ title: 'Music/Staff', component: Staff });

	const cMajor = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'].map((pitch) => ({
		pitches: [pitch],
		name: pitch[0]
	}));
	const bassNotes = ['G2', 'B2', 'D3', 'F3', 'A3', 'C4', 'E2'].map((pitch) => ({ pitches: [pitch], name: pitch[0] }));
	const aroundMiddleC = [
		{ pitches: ['A3'], name: 'A' },
		{ pitches: ['B3'], name: 'B' },
		{ pitches: ['C4'], name: 'Middle C' },
		{ pitches: ['D4'], name: 'D' },
		{ pitches: ['E4'], name: 'E' },
		{ pitches: ['C3', 'G3', 'C4', 'E4'], name: 'C major' }
	];
	const signatures = [1, 2, 3, 4, 5, 6, 7];
</script>

<Story name="Treble clef">
	{#snippet template()}
		<Staff label="The C major scale from middle C" chords={cMajor} />
	{/snippet}
</Story>

<Story name="Bass clef">
	{#snippet template()}
		<Staff label="The lines of the bass clef, then middle C and low E" clef="bass" chords={bassNotes} />
	{/snippet}
</Story>

<Story name="Grand staff">
	{#snippet template()}
		<Staff label="Notes around middle C, then a C major chord across both hands" clef="grand" chords={aroundMiddleC} />
	{/snippet}
</Story>

<Story name="Key signatures">
	{#snippet template()}
		<div style="display: grid; gap: 1rem;">
			{#each signatures as count (count)}
				<div style="display: flex; flex-wrap: wrap; gap: 1rem;">
					<Staff clef="grand" key={count} />
					<Staff clef="grand" key={-count} />
				</div>
			{/each}
		</div>
	{/snippet}
</Story>

<Story name="Accidentals against the key">
	{#snippet template()}
		<Staff
			label="D major, with a natural on C and a sharp on G"
			key={2}
			chords={[
				{ pitches: ['D4'], name: 'D' },
				{ pitches: ['F♯4'], name: 'F♯' },
				{ pitches: ['C5'], name: 'C' },
				{ pitches: ['G♯4'], name: 'G♯' },
				{ pitches: ['B♭3', 'C4', 'E♭4'], name: 'Cluster' }
			]} />
	{/snippet}
</Story>
