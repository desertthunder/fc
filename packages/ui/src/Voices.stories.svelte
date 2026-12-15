<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { playClap, playGuitar, playHat, playKick, playPad, playStrum } from '@fc/audio';
	import Button from './Button.svelte';
	import Slider from './Slider.svelte';

	const { Story } = defineMeta({ title: 'Music/Voices' });

	let level = $state(100);
	let context: AudioContext | null = null;

	/** Browsers only start audio from a click, so the context is made on the first one. */
	const output = () => {
		context ??= new AudioContext();
		void context.resume();
		return context.destination;
	};

	const hit = () => ({ level: level / 100 });
	const pad = () => {
		const out = output();
		// C minor: C3, E flat 3, G3.
		for (const midi of [48, 51, 55]) playPad(out, midi, { ...hit(), duration: 1.5 });
	};

	/** E major in open position, low string first. */
	const E_MAJOR = [40, 47, 52, 56, 59, 64];
	const strum = (direction: 'down' | 'up', muted = false) =>
		playStrum(output(), E_MAJOR, { ...hit(), direction, muted, duration: muted ? undefined : 2 });

	/** One bar at 120 bpm: kick on the beats, clap on 2 and 4, hat on every eighth. */
	const bar = () => {
		const out = output();
		const start = context!.currentTime + 0.05;
		const eighth = 0.25;
		for (let step = 0; step < 8; step++) {
			const time = start + step * eighth;
			if (step % 2 === 0) playKick(out, { time, ...hit() });
			if (step % 4 === 2) playClap(out, { time, ...hit() });
			playHat(out, { time, level: (level / 100) * (step % 2 ? 0.6 : 1) });
		}
		for (const midi of [48, 51, 55]) playPad(out, midi, { time: start, duration: 1.4, level: (level / 100) * 0.6 });
	};
</script>

<Story name="Each voice">
	{#snippet template()}
		<div class="box">
			<div class="row">
				<Button onclick={pad}>Pad chord</Button>
				<Button onclick={() => playKick(output(), hit())}>Kick</Button>
				<Button onclick={() => playClap(output(), hit())}>Clap</Button>
				<Button onclick={() => playHat(output(), hit())}>Hat</Button>
				<Button variant="primary" icon="i-bi-play-fill" onclick={bar}>Play a bar</Button>
			</div>
			<div class="row">
				<Button onclick={() => playGuitar(output(), 45, hit())}>Guitar A2</Button>
				<Button onclick={() => playGuitar(output(), 88, hit())}>Guitar fret 24</Button>
				<Button onclick={() => playGuitar(output(), 76, { ...hit(), harmonic: true })}>Harmonic at fret 12</Button>
				<Button onclick={() => strum('down')}>Down strum</Button>
				<Button onclick={() => strum('up')}>Up strum</Button>
				<Button onclick={() => strum('down', true)}>Muted strum</Button>
			</div>
			<Slider label="Level" bind:value={level} format={(value) => `${value}%`} />
			<p>Synthesized with Web Audio, with no samples. 100% is the loudest each voice plays without clipping.</p>
		</div>
	{/snippet}
</Story>

<style>
	.box {
		display: grid;
		gap: var(--fc-space-4);
		width: 32rem;
		max-width: 100%;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
	}

	p {
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}
</style>
