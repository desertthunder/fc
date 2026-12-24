<script lang="ts">
	import { type BarRange, CHANNELS, type LsdjSong, toHex } from '#lib/lsdj-song.js';
	import type { SongPlayer } from '#lib/song-player.svelte.js';
	import Card from './Card.svelte';
	import PlayButton from './PlayButton.svelte';

	/** `onopen` gets the id of the step that enters a chain in the Song screen. */
	type Props = { fitted: LsdjSong; player: SongPlayer; onopen: (stepId: string) => void };
	let { fitted, player, onopen }: Props = $props();

	const channels = $derived(CHANNELS.filter((channel) => fitted.songRows[0]?.[channel] !== undefined));

	const barText = ({ first, last }: BarRange) => (first === last ? String(first) : `${first} to ${last}`);
</script>

<Card title="The whole song">
	{#if fitted.songRows.length === 0}
		<p>There are no song rows yet. Give a track a channel.</p>
	{:else}
		<div><PlayButton {player} {fitted}>Play the song</PlayButton></div>
		<p class="hint">Each number is a chain. Press one to go to its step.</p>
		<table>
			<thead>
				<tr>
					<th scope="col">Row</th>
					{#each channels as channel (channel)}<th scope="col">{channel}</th>{/each}
					<th scope="col">Bars</th>
				</tr>
			</thead>
			<tbody>
				{#each fitted.songRows as songRow, row (row)}
					{@const bars = fitted.songRowBars[row]}
					<tr>
						<th scope="row" class="number">{toHex(row)}</th>
						{#each channels as channel (channel)}
							{@const chain = songRow[channel]}
							<td>
								{#if chain !== undefined}
									<button
										type="button"
										aria-label="Chain {toHex(chain)}, go to song row {toHex(row)} on {channel}"
										onclick={() => onopen(`song-${channel}-${row}`)}>
										{toHex(chain)}
									</button>
								{/if}
							</td>
						{/each}
						<td class="bars">{bars ? barText(bars) : ''}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</Card>

<style>
	table {
		justify-self: start;
		border-collapse: collapse;
	}

	th,
	td {
		padding: 0.25rem clamp(0.375rem, 2.5vw, 1.25rem) 0.25rem 0;
		font-weight: 400;
		text-align: left;
	}

	th {
		color: var(--fc-muted);
	}

	thead th {
		font-size: var(--fc-text-sm);
	}

	.bars {
		padding-right: 0;
		white-space: nowrap;
	}

	.number,
	button {
		font: 500 var(--fc-text-sm) var(--fc-font-mono);
	}

	button {
		min-width: 2.5rem;
		height: var(--fc-control);
		padding: 0;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		color: var(--fc-fg);
		cursor: pointer;
	}

	button:hover {
		border-color: var(--fc-accent);
	}
</style>
