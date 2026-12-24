<script lang="ts">
	type Props = {
		/** The loudest sample in each bar, from 0 to 1. */
		peaks: readonly number[];
		/** How many bars there is room for. A shorter waveform starts at the left. */
		count?: number;
		tone?: 'live' | 'saved';
	};

	let { peaks, count = peaks.length, tone = 'saved' }: Props = $props();

	/** A straight scale leaves quiet playing nearly flat. */
	const height = (peak: number) => Math.sqrt(Math.min(1, peak)) * 100;
</script>

<div class="wave {tone}" aria-hidden="true">
	{#each { length: count }, index (index)}
		<span style:height={index < peaks.length ? `${height(peaks[index])}%` : '0'}></span>
	{/each}
</div>

<style>
	.wave {
		display: flex;
		align-items: center;
		gap: 1px;
		min-width: 0;
		height: 2.5rem;
		color: var(--fc-edge);
	}

	.live {
		color: var(--fc-blue-light);
	}

	span {
		flex: 1;
		min-width: 1px;
		min-height: 2px;
		border-radius: var(--fc-radius-sm);
		background: currentcolor;
	}
</style>
