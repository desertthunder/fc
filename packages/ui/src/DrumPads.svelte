<script lang="ts" module>
	/** Left hand, right hand or foot. */
	export type Pad = 'L' | 'R' | 'F';

	const NAMES: Record<Pad, string> = { L: 'Left hand', R: 'Right hand', F: 'Foot' };
	const TEXT: Record<Pad, string> = { L: 'L', R: 'R', F: 'Foot' };
</script>

<script lang="ts">
	type Props = {
		/** Names the group for screen readers. */
		label?: string;
		/** Pads lit from outside, for example flashing along with a drill. */
		active?: readonly Pad[];
		/** Show the foot pad. Defaults to true. */
		foot?: boolean;
		/** Text for the key that plays each pad, shown on it. Leave out to show none. */
		hints?: Partial<Record<Pad, string>>;
		/** Called when a pad is tapped or clicked. */
		onhit?: (pad: Pad) => void;
	};

	let { label = 'Practice pads', active = [], foot = true, hints = {}, onhit }: Props = $props();

	/** How long a pad stays lit after a tap, in milliseconds. */
	const FLASH = 120;
	let tapped = $state<Pad[]>([]);

	const hit = (pad: Pad) => {
		onhit?.(pad);
		tapped = [...tapped, pad];
		// Each tap lights the pad for a moment, then takes away exactly one entry, so fast taps overlap cleanly.
		setTimeout(() => {
			const first = tapped.indexOf(pad);
			tapped = tapped.filter((_, i) => i !== first);
		}, FLASH);
	};
	const lit = (pad: Pad) => active.includes(pad) || tapped.includes(pad);
</script>

{#snippet button(pad: Pad)}
	<button
		type="button"
		class={['pad', pad === 'L' ? 'left' : pad === 'R' ? 'right' : 'foot']}
		class:lit={lit(pad)}
		aria-label={NAMES[pad]}
		onpointerdown={() => hit(pad)}
		onkeydown={(event) => {
			if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
				event.preventDefault();
				hit(pad);
			}
		}}>
		<span class="name">{TEXT[pad]}</span>
		{#if hints[pad]}<span class="hint">{hints[pad]}</span>{/if}
	</button>
{/snippet}

<div class="pads" role="group" aria-label={label}>
	<div class="hands">
		{@render button('L')}
		{@render button('R')}
	</div>
	{#if foot}{@render button('F')}{/if}
</div>

<style>
	.pads {
		display: grid;
		gap: var(--fc-space-3);
	}

	.hands {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--fc-space-3);
	}

	.pad {
		--tone: var(--fc-blue);
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		height: var(--fc-pad-height, 9.5rem);
		padding: 0;
		border: 1px solid var(--tone);
		border-radius: var(--fc-radius-lg);
		background: var(--fc-bg);
		color: var(--fc-fg);
		font: inherit;
		cursor: pointer;
		/* No double-tap zoom and no delay, so fast taps all register. */
		touch-action: manipulation;
		user-select: none;
		-webkit-user-select: none;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			color var(--fc-fast) var(--fc-ease),
			scale 80ms var(--fc-ease);
	}

	.left {
		--tone: var(--fc-purple);
	}

	.right {
		--tone: var(--fc-cyan);
	}

	.foot {
		height: var(--fc-pad-foot-height, 3.25rem);
	}

	.name {
		padding-top: 0.14em;
		font-size: var(--fc-text-xl);
		font-weight: 500;
		line-height: 1;
	}

	@supports (text-box: trim-both cap alphabetic) {
		.name {
			padding-top: 0;
			text-box: trim-both cap alphabetic;
		}
	}

	.foot .name {
		font-size: var(--fc-text-lg);
	}

	/* The key hint sits in the corner, so the pad's letter stays in the middle. */
	.hint {
		position: absolute;
		right: var(--fc-space-3);
		bottom: var(--fc-space-3);
		font: var(--fc-text-xs) / 1 var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.lit {
		background: var(--tone);
		color: var(--fc-bg);
	}

	.lit .hint {
		color: var(--fc-bg);
	}

	/* A hit pad gives a little, then springs back as the light fades. */
	.lit {
		scale: 0.985;
	}

	.pad:focus-visible {
		outline: 2px solid var(--fc-accent);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		.pad {
			transition: none;
		}

		.lit {
			scale: none;
		}
	}
</style>
