<script lang="ts" module>
	import { KEY_LANES, WHITE_KEY_COUNT } from './key-lanes';

	/** The lines between the white keys. Those with no black key above them, at C and F, are brighter. */
	const LINES = Array.from({ length: WHITE_KEY_COUNT - 1 }, (_, index) => index + 1).map((position) => ({
		position,
		isBright: !KEY_LANES.some((lane) => lane.isBlack && lane.position === position)
	}));
</script>

<script lang="ts">
	import type { FallingView } from './falling-view';
	import { writePress } from './next-line';

	type Props = {
		view: FallingView;
		/** The time at the bottom edge, in seconds, on the same scale as the times of `view`. */
		time: number;
		pixelsPerSecond: number;
		/** Its height in pixels, to work out how much time it shows. */
		height?: number;
	};

	let { view, time, pixelsPerSecond, height = $bindable(0) }: Props = $props();

	/** A shorter note than this, in pixels, is hard to see. */
	const SHORTEST = 10;
	/** Space between a note and the next one on the same key, in pixels. */
	const GAP = 3;
</script>

<div
	class="falling"
	role="img"
	aria-label="Notes falling toward the keys. A yellow line marks where to press an octave button."
	bind:clientHeight={height}
	style:--whites={WHITE_KEY_COUNT}>
	{#each LINES as { position, isBright } (position)}
		<span class={['line', { bright: isBright }]} style:--position={position}></span>
	{/each}
	<div class="sheet" style:translate="0 {time * pixelsPerSecond}px">
		{#each view.notes as { id, key, start, end, isMine } (id)}
			<span
				class={['note', { mine: isMine, black: KEY_LANES[key].isBlack }]}
				style:--position={KEY_LANES[key].position}
				style:bottom="{start * pixelsPerSecond}px"
				style:height="{Math.max(SHORTEST, (end - start) * pixelsPerSecond - GAP)}px"></span>
		{/each}
		{#each view.changes as { id, start, change } (id)}
			<span class="change" style:bottom="{start * pixelsPerSecond}px"><span>{writePress(change)} here</span></span>
		{/each}
	</div>
</div>

<style>
	.falling {
		--slot: calc(100% / var(--whites));
		position: relative;
		height: var(--fm1-falling-height, 29rem);
		border-bottom: 2px solid var(--fc-edge);
		overflow: hidden;
	}

	.line {
		position: absolute;
		top: 0;
		bottom: 0;
		left: calc(var(--position) * var(--slot));
		width: 1px;
		background: var(--fc-line);
		opacity: 0.4;
	}

	.bright {
		opacity: 1;
	}

	/* Moves as one, so a note is placed only once. */
	.sheet {
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		height: 0;
	}

	.note {
		position: absolute;
		left: calc(var(--position) * var(--slot));
		width: calc(var(--slot) - 6px);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius-lg);
		translate: -50%;
	}

	.black {
		z-index: 1;
		width: calc(var(--slot) * 0.7);
	}

	.mine {
		z-index: 2;
		border-color: var(--fc-bg);
		background: var(--fc-accent);
	}

	.mine.black {
		z-index: 3;
	}

	.change {
		position: absolute;
		z-index: 4;
		right: 0;
		left: 0;
		border-top: 2px solid var(--fc-yellow);
	}

	.change span {
		position: absolute;
		right: var(--fc-space-2);
		bottom: 6px;
		padding: 0 var(--fc-space-2);
		border-radius: var(--fc-radius);
		background: var(--fc-yellow);
		color: var(--fc-on-light);
		font: 600 var(--fc-text-sm) / 1.5 var(--fc-font-ui);
	}
</style>
