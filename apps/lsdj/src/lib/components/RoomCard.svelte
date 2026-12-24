<script lang="ts">
	import { describeFit } from '#lib/describe-fit.js';
	import type { LsdjSong } from '#lib/lsdj-song.js';
	import Card from './Card.svelte';

	let { fitted }: { fitted: LsdjSong } = $props();

	const counts = $derived(fitted.counts);
	const rows = $derived<{ name: string; count: number; limit?: number }[]>([
		{ name: 'Phrases', ...counts.phrases },
		{ name: 'Chains', ...counts.chains },
		{ name: 'Song rows', count: counts.songRows },
		{ name: 'Instruments', count: fitted.instruments.length }
	]);
</script>

<Card title="Room in LSDj">
	<table>
		<tbody>
			{#each rows as { name, count, limit } (name)}
				{@const over = limit === undefined ? 0 : count - limit}
				<tr class:over={over > 0}>
					<th scope="row">{name}</th>
					<td class="count">{count}</td>
					<td class="limit">
						{#if limit !== undefined}of {limit}{/if}{#if over > 0}, {over} too many{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
	<p aria-live="polite">{describeFit(counts)}</p>
</Card>

<style>
	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		padding: 0.375rem 0;
		font-weight: 400;
		text-align: left;
	}

	th,
	.count {
		white-space: nowrap;
	}

	.count {
		font-family: var(--fc-font-mono);
		font-weight: 500;
		text-align: right;
	}

	.limit {
		padding-left: var(--fc-space-3);
		color: var(--fc-muted);
	}

	.over .count,
	.over .limit {
		color: var(--fc-red);
	}
</style>
