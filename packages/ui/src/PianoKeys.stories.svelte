<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import PianoKeys, { type KeyMark } from './PianoKeys.svelte';

	const { Story } = defineMeta({ title: 'Music/Piano keys', component: PianoKeys });

	const states: Record<number, KeyMark> = {
		60: 'next',
		64: 'chord',
		66: 'chord',
		67: 'right',
		69: 'wrong',
		70: 'wrong',
		72: 'scale',
		73: 'scale'
	};
	const stateLabels = { 60: 'next', 64: 'chord', 67: 'right', 69: 'wrong', 72: 'scale' };

	/* A minor, one octave from A3, with its scale degrees. */
	const aMinor = [57, 59, 60, 62, 64, 65, 67, 69];
	const degrees = ['1', '2', '♭3', '4', '5', '♭6', '♭7', '1'];
	const scaleMarks = Object.fromEntries(
		aMinor.map((midi): [number, KeyMark] => [midi, midi === 60 ? 'next' : 'scale'])
	);
	const scaleLabels = Object.fromEntries(aMinor.map((midi, i) => [midi, degrees[i]]));

	/* C major pentatonic with B flat, to show a round badge on a black key. */
	const figureMarks: Record<number, KeyMark> = {
		60: 'root',
		62: 'tone',
		64: 'tone',
		67: 'tone',
		69: 'tone',
		70: 'tone',
		72: 'root'
	};
	const figureLabels = { 60: 'C', 62: 'D', 64: 'E', 67: 'G', 69: 'A', 70: 'B♭', 72: 'C' };

	let last = $state('nothing yet');
	let down = $state<number[]>([]);

	const press = (midi: number) => {
		last = `pressed ${midi}`;
		down = [...down, midi];
	};
	const release = (midi: number) => {
		last = `released ${midi}`;
		down = down.filter((note) => note !== midi);
	};
</script>

<Story name="C2 to C6">
	{#snippet template()}
		<PianoKeys />
	{/snippet}
</Story>

<Story name="Every mark">
	{#snippet template()}
		<div class="box">
			<PianoKeys from={60} to={76} marks={states} labels={stateLabels} pressed={[62, 75]} />
			<p>
				Left to right: next, pressed, chord (white and black), right, wrong (white and black), in the scale. The last
				black key is pressed.
			</p>
		</div>
	{/snippet}
</Story>

<Story name="Scale degrees">
	{#snippet template()}
		<div class="box">
			<PianoKeys label="A minor on the keyboard" from={55} to={72} marks={scaleMarks} labels={scaleLabels} />
		</div>
	{/snippet}
</Story>

<Story name="Root and tones">
	{#snippet template()}
		<div class="box">
			<PianoKeys label="C, D, E, G, A and B flat" from={60} to={72} marks={figureMarks} labels={figureLabels} />
			<p>A figure's marks: the root in a square, every other note in a circle.</p>
		</div>
	{/snippet}
</Story>

<Story name="Two hands">
	{#snippet template()}
		<div class="box">
			<PianoKeys
				label="E3 with the left hand, E4 with the right"
				from={36}
				to={84}
				marks={{ 52: 'leftHand', 64: 'rightHand', 66: 'rightHand' }}
				labels={{ 52: 'L', 64: 'R', 66: 'R' }} />
			<p>Four octaves. The left hand's key is purple with a square badge, the right hand's blue with a circle.</p>
		</div>
	{/snippet}
</Story>

<Story name="Follows notes when narrow">
	{#snippet template()}
		<div class="narrow">
			<PianoKeys
				from={36}
				to={84}
				marks={{ 76: 'rightHand', 64: 'leftHand' }}
				labels={{ 76: 'R', 64: 'L' }}
				follow={[64, 76]} />
		</div>
	{/snippet}
</Story>

<Story name="Reports presses">
	{#snippet template()}
		<div class="box">
			<PianoKeys from={60} to={72} pressed={down} onpress={press} onrelease={release} />
			<p>Click, tap, or focus a key and use the arrow keys with Enter or Space. Last: <output>{last}</output></p>
		</div>
	{/snippet}
</Story>

<Story name="Scrolls when narrow">
	{#snippet template()}
		<div class="narrow">
			<PianoKeys />
		</div>
	{/snippet}
</Story>

<Story name="Wide keys for touch">
	{#snippet template()}
		<div class="narrow touch">
			<PianoKeys from={64} to={76} marks={{ 71: 'next' }} labels={{ 71: 'B' }} />
		</div>
	{/snippet}
</Story>

<style>
	.box {
		display: grid;
		gap: var(--fc-space-3);
		width: 36rem;
		max-width: 100%;
	}

	.narrow {
		width: 22.5rem;
	}

	.touch {
		--fc-key-width: 2.75rem;
		--fc-key-height: 12rem;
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
