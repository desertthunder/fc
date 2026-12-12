<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Button from './Button.svelte';
	import StepGrid from './StepGrid.svelte';

	const { Story } = defineMeta({
		title: 'Music/Step grid',
		component: StepGrid,
		parameters: { a11y: { test: 'error' } }
	});

	/** A3 minor pentatonic, bottom row first. */
	const names = ['A3', 'C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'];

	/** A grid from `step:row` pairs counted from 1, as the pattern code writes them. */
	const fromCode = (steps: number, code: string): number[][] => {
		const cells: number[][] = Array.from({ length: steps }, () => []);
		for (const pair of code.split(' ').filter(Boolean)) {
			const [step, row] = pair.split(':').map(Number);
			cells[step - 1].push(row - 1);
		}
		return cells;
	};

	const lead = '1:11 1:12 4:6 6:6 7:5 8:4 10:7 12:5 13:6 15:5 16:4 16:9';
	const answer = '17:6 19:8 20:9 22:8 23:6 25:5 26:6 28:4 29:5 31:3 32:1 32:6';

	/** The `onchange` handler for a grid whose cells the story keeps. */
	const toggle = (cells: number[][]) => (step: number, row: number, on: boolean) => {
		cells[step] = on ? [...cells[step], row].sort((a, b) => a - b) : cells[step].filter((r) => r !== row);
	};

	let sixteen = $state(fromCode(16, lead));
	let thirtyTwo = $state(fromCode(32, `${lead} ${answer}`));
	let phone = $state(fromCode(8, '1:6 3:8 4:9 6:8 7:6'));
	let empty = $state(fromCode(16, ''));
	let heard = $state('nothing yet');
	const hear = (step: number, row: number) => (heard = `step ${step + 1}, ${names[row]}`);

	let playing = $state(fromCode(16, lead));
	let playhead = $state<number | null>(null);
	let timer: ReturnType<typeof setInterval> | undefined;
	const play = () => {
		if (timer) {
			clearInterval(timer);
			timer = undefined;
			playhead = null;
			return;
		}
		playhead = 0;
		timer = setInterval(() => (playhead = ((playhead ?? -1) + 1) % 16), 60_000 / 138 / 4);
	};
</script>

<Story name="16 steps" exportName="SixteenSteps">
	{#snippet template()}
		<div class="col">
			<StepGrid
				label="Lead, 16 steps"
				steps={16}
				rows={12}
				rowNames={names}
				cells={sixteen}
				cursor={{ step: 9, row: 7 }}
				onchange={toggle(sixteen)}
				onaudition={hear} />
			<p>Last heard: <output>{heard}</output></p>
		</div>
	{/snippet}
</Story>

<Story name="32 steps" exportName="ThirtyTwoSteps">
	{#snippet template()}
		<StepGrid
			label="Lead, 32 steps"
			steps={32}
			rows={12}
			rowNames={names}
			cells={thirtyTwo}
			playhead={21}
			onchange={toggle(thirtyTwo)} />
	{/snippet}
</Story>

<Story name="Playing">
	{#snippet template()}
		<div class="col">
			<StepGrid
				label="Lead, playing"
				steps={16}
				rows={12}
				rowNames={names}
				cells={playing}
				{playhead}
				onchange={toggle(playing)} />
			<div><Button onclick={play}>{playhead === null ? 'Play' : 'Stop'}</Button></div>
		</div>
	{/snippet}
</Story>

<Story name="Empty">
	{#snippet template()}
		<StepGrid label="Lead, empty" steps={16} rows={12} rowNames={names} cells={empty} onchange={toggle(empty)} />
	{/snippet}
</Story>

<Story name="Phone, 44 px cells" exportName="Phone">
	{#snippet template()}
		<StepGrid
			label="Lead, steps 1 to 8"
			steps={8}
			rows={12}
			rowNames={names}
			cells={phone}
			cellSize={44}
			playhead={3}
			onchange={toggle(phone)} />
	{/snippet}
</Story>

<style>
	.col {
		display: grid;
		gap: var(--fc-space-3);
	}

	p {
		margin: 0;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}
</style>
