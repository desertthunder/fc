<script lang="ts">
	import { Select } from '@fc/ui';
	import { ROWS_PER_BEAT, type RowsPerBeat } from '#lib/lsdj-song.js';
	import { proposeRowsPerBeat } from '#lib/propose-settings.js';
	import type { SongSteps } from '#lib/song-steps.svelte.js';
	import Card from './Card.svelte';
	import NumberField from './NumberField.svelte';

	let { song }: { song: SongSteps } = $props();

	const ROW_NAMES: Readonly<Record<RowsPerBeat, string>> = {
		2: 'An eighth note',
		3: 'A triplet eighth note',
		4: 'A sixteenth note',
		6: 'A triplet sixteenth note',
		8: 'A thirty-second note'
	};
	const CHAIN_CHOICES = [1, 2, 4, 8, 16].map((count) => ({ value: String(count), label: String(count) }));
	/** Two octaves. */
	const WIDEST_TRANSPOSE = 24;

	const fitted = $derived(song.fitted);
	const proposed = $derived(proposeRowsPerBeat(song.song, fitted.trackChannels));
	const rowChoices = $derived(
		ROWS_PER_BEAT.map((rows) => ({
			value: String(rows),
			label: rows === proposed ? `${ROW_NAMES[rows]} (picked for you)` : ROW_NAMES[rows]
		}))
	);

	/** Choosing the proposed length again lets it follow the song and its channels. */
	const pickRow = (value: string) => {
		const rowsPerBeat = ROWS_PER_BEAT.find((rows) => String(rows) === value);
		song.changeSettings({ rowsPerBeat: rowsPerBeat === proposed ? undefined : rowsPerBeat });
	};
</script>

<Card title="Rows and bars">
	<Select label="One phrase row is" items={rowChoices} bind:value={() => String(fitted.rowsPerBeat), pickRow} />
	<Select
		label="Phrases in a chain"
		items={CHAIN_CHOICES}
		bind:value={
			() => String(song.settings.phrasesPerChain), (value) => song.changeSettings({ phrasesPerChain: Number(value) })
		} />
	<div class="numbers">
		<NumberField
			label="First bar"
			value={fitted.bars.first}
			min={1}
			max={fitted.barCount}
			onchange={(firstBar: number) => song.changeSettings({ firstBar })} />
		<NumberField
			label="Last bar"
			value={fitted.bars.last}
			min={fitted.bars.first}
			max={fitted.barCount}
			onchange={(lastBar: number) => song.changeSettings({ lastBar })} />
		<NumberField
			label="Transpose"
			value={song.settings.transpose}
			min={-WIDEST_TRANSPOSE}
			max={WIDEST_TRANSPOSE}
			onchange={(transpose: number) => song.changeSettings({ transpose })} />
	</div>
	<p class="hint">Transpose counts semitones. Drums stay as they are.</p>
	<p class="hint">A change here can renumber the phrases, which clears your done marks.</p>
</Card>

<style>
	.numbers {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--fc-space-3);
	}
</style>
