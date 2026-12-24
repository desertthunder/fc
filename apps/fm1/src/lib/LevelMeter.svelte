<script lang="ts">
	import { METER_FLOOR, toDecibels } from './take-text';

	type Props = {
		/** The loudest sample now, from 0 to 1. */
		level: number;
		/** Whether an input is open and its sound comes in. */
		isRunning: boolean;
	};

	let { level, isRunning }: Props = $props();

	const id = $props.id();
	const decibels = $derived(isRunning ? toDecibels(level) : METER_FLOOR);
	const text = $derived.by(() => {
		if (!isRunning) return '–';
		return decibels === METER_FLOOR ? 'No sound' : `${Math.round(decibels)} dB`.replace('-', '−');
	});
</script>

<div class="level">
	<div class="words">
		<span id="{id}-label">Level</span>
		<span class="value">{text}</span>
	</div>
	<div
		class="meter"
		role="meter"
		aria-labelledby="{id}-label"
		aria-valuemin={METER_FLOOR}
		aria-valuemax={0}
		aria-valuenow={Math.round(decibels)}
		aria-valuetext={isRunning ? text : 'Off'}>
		<div class="fill" style:scale="{Math.min(1, 1 - decibels / METER_FLOOR)} 1"></div>
	</div>
</div>

<style>
	.level {
		display: grid;
		gap: 0.375rem;
	}

	.words {
		display: flex;
		justify-content: space-between;
		color: var(--fc-muted);
		font-size: var(--fc-text-xs);
	}

	.value {
		color: var(--fc-fg);
		font-variant-numeric: tabular-nums;
	}

	/* As tall as the control beside it, with the bar in its middle. */
	.meter {
		align-self: center;
		height: 0.75rem;
		margin-block: calc((var(--fc-control) - 0.75rem) / 2);
		overflow: hidden;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
	}

	.fill {
		height: 100%;
		background: var(--fc-green);
		transform-origin: left;
	}
</style>
