<script lang="ts">
	import { RINGS } from './rings';

	type Props = {
		/** Index of the ring to light up, innermost first. The others dim. */
		active?: number | null;
		/** Turn each ring slowly, every one at its own speed. */
		spin?: boolean;
		/** Draw the rings in on load, innermost first. */
		intro?: boolean;
		/** Accessible name. Leave empty when the mark is decoration. */
		label?: string;
	};

	let { active = null, spin = false, intro = false, label = '' }: Props = $props();

	/** Seconds per turn. No two share a factor, so the rings never line up the same way twice. */
	const periods = [97, 131, 173, 211, 263, 331];
</script>

<svg
	class="mark"
	class:spin
	class:intro
	class:lit={active !== null}
	viewBox="0 0 800 800"
	role={label ? 'img' : undefined}
	aria-label={label || undefined}
	aria-hidden={label ? undefined : true}>
	{#each RINGS as ring, i (ring.radius)}
		<g
			class="ring"
			class:on={active === i}
			stroke={ring.color}
			style:--i={i}
			style:--period="{periods[i]}s"
			style:--direction={i % 2 ? 'reverse' : 'normal'}>
			{#each ring.arcs as d, j (d)}
				<path {d} pathLength="1" style:--j={j} />
			{/each}
		</g>
	{/each}
	<text class="lambda" x="400" y="400">λ</text>
</svg>

<style>
	.mark {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.ring {
		fill: none;
		stroke-width: 16;
		stroke-linecap: round;
		transform-origin: 400px 400px;
		transition:
			opacity var(--fc-base, 260ms) var(--fc-ease, ease-out),
			stroke-width var(--fc-base, 260ms) var(--fc-ease, ease-out);
	}

	.lit .ring:not(.on) {
		opacity: 0.22;
	}

	.lit .ring.on {
		stroke-width: 22;
	}

	.lambda {
		font-family: var(--fc-font-title, ui-monospace, monospace);
		font-size: 250px;
		font-weight: 500;
		fill: var(--fc-fg, #f2f4f8);
		text-anchor: middle;
		dominant-baseline: central;
	}

	@media (prefers-reduced-motion: no-preference) {
		.spin .ring {
			animation: turn var(--period) linear infinite var(--direction);
		}

		.intro path {
			stroke-dasharray: 1;
			animation: draw var(--fc-slow, 700ms) var(--fc-ease, ease-out) both;
			animation-delay: calc(var(--i) * 110ms + var(--j) * 45ms);
		}

		.intro .lambda {
			animation: appear var(--fc-slow, 700ms) var(--fc-ease, ease-out) 500ms both;
		}
	}

	@keyframes turn {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
			opacity: 0;
		}
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}
</style>
