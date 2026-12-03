<script lang="ts">
	import { Slider } from 'bits-ui';

	type Props = {
		label: string;
		value?: number;
		min?: number;
		max?: number;
		step?: number;
		disabled?: boolean;
		/** How the value is written next to the label. */
		format?: (value: number) => string;
	};

	let {
		label,
		value = $bindable(0),
		min = 0,
		max = 100,
		step = 1,
		disabled = false,
		format = String
	}: Props = $props();
</script>

<div class="sld" class:disabled>
	<div class="head">
		<span>{label}</span>
		<output>{format(value)}</output>
	</div>
	<Slider.Root type="single" bind:value {min} {max} {step} {disabled} class="fc-slider">
		{#snippet children({ thumbItems })}
			<span class="fc-slider-track"><Slider.Range class="fc-slider-range" /></span>
			{#each thumbItems as { index } (index)}
				<Slider.Thumb {index} class="fc-slider-thumb" aria-label={label} />
			{/each}
		{/snippet}
	</Slider.Root>
</div>

<style>
	.sld {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--fc-space-1);
	}

	.head {
		display: flex;
		justify-content: space-between;
		font-size: var(--fc-text-xs);
		color: var(--fc-muted);
	}

	output {
		font-family: var(--fc-font-mono);
		color: var(--fc-fg);
	}

	.disabled {
		opacity: 0.4;
	}

	:global(.fc-slider) {
		position: relative;
		display: flex;
		align-items: center;
		width: 100%;
		height: 1.25rem;
		touch-action: none;
		user-select: none;
		cursor: pointer;
	}

	:global(.fc-slider[data-disabled]) {
		cursor: not-allowed;
	}

	:global(.fc-slider-track) {
		position: relative;
		flex: 1;
		height: 4px;
		border-radius: var(--fc-radius-sm);
		background: var(--fc-line);
	}

	:global(.fc-slider-range) {
		position: absolute;
		height: 100%;
		border-radius: var(--fc-radius-sm);
		background: var(--fc-accent);
	}

	:global(.fc-slider-thumb) {
		display: block;
		width: 8px;
		height: 16px;
		border-radius: var(--fc-radius-sm);
		background: var(--fc-fg);
		transition: scale var(--fc-fast) var(--fc-ease);
	}

	:global(.fc-slider-thumb:hover),
	:global(.fc-slider-thumb[data-active]) {
		scale: 1.25;
	}

	:global(.fc-slider-thumb:focus-visible) {
		outline: 2px solid var(--fc-accent);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.fc-slider-thumb) {
			transition: none;
		}
	}
</style>
