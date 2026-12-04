<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import DrumPads from './DrumPads.svelte';

	const { Story } = defineMeta({ title: 'Music/Drum pads', component: DrumPads });

	type Pad = 'L' | 'R' | 'F';

	let hits = $state<Pad[]>([]);
	const record = (pad: Pad) => {
		const next: Pad[] = [...hits, pad];
		hits = next.slice(-12);
	};
</script>

<Story name="Reports hits">
	{#snippet template()}
		<div class="box">
			<DrumPads hints={{ L: 'F', R: 'J', F: 'Space' }} onhit={record} />
			<p>Tap or click the pads. Hits: <output>{hits.join(' ') || 'none yet'}</output></p>
		</div>
	{/snippet}
</Story>

<Story name="Lit from outside">
	{#snippet template()}
		<div class="box">
			<DrumPads active={['R', 'F']} hints={{ L: 'F', R: 'J', F: 'Space' }} />
			<p>The right hand and the foot are lit, as they are on a beat where both play.</p>
		</div>
	{/snippet}
</Story>

<Story name="Hands only, phone size">
	{#snippet template()}
		<div class="phone">
			<DrumPads foot={false} />
		</div>
	{/snippet}
</Story>

<style>
	.box {
		display: grid;
		gap: var(--fc-space-3);
		width: 32rem;
		max-width: 100%;
	}

	.phone {
		width: 22.5rem;
		--fc-pad-height: 12rem;
	}

	p {
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	output {
		font-family: var(--fc-font-mono);
		color: var(--fc-fg);
	}
</style>
