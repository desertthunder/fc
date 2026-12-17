<script lang="ts">
	import type { CardCounts } from '#lib/card-progress.js';

	/** Counts leave the bar empty until the saved data is read, so it does not grow from a guess. */
	let { counts }: { counts?: CardCounts } = $props();

	const total = $derived(counts ? counts.known + counts.learning + counts.new : 0);
	/** The width of one part of the bar, as a share of the cards. */
	const share = (part: number) => (total ? `${(100 * part) / total}%` : '0%');
</script>

<span class="bar" aria-hidden="true">
	{#if counts}
		<span class="part known" style:width={share(counts.known)}></span>
		<span class="part learning" style:width={share(counts.learning)}></span>
	{/if}
</span>

<style>
	.bar {
		display: flex;
		height: 0.625rem;
		overflow: hidden;
		border-radius: var(--fc-radius);
		box-shadow: inset 0 0 0 1px var(--fc-edge);
	}

	/* A list staggers its bars by setting `--row` on each row. */
	.part {
		flex: none;
		height: 100%;
		animation: grow var(--fc-slow) var(--fc-ease) calc(var(--row, 0) * 30ms) both;
		transition: width var(--fc-base) var(--fc-ease);
	}

	.known {
		background: var(--fc-blue);
	}

	.learning {
		background: repeating-linear-gradient(135deg, var(--fc-purple) 0 3px, transparent 3px 6px);
		box-shadow: inset 0 0 0 1px var(--fc-purple);
	}

	@keyframes grow {
		from {
			width: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.part {
			transition: none;
			animation: none;
		}
	}
</style>
