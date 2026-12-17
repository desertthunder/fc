<script lang="ts" module>
	/** Room for one note or rest. A tied pair takes twice as much. */
	const WIDTH = 30;
	const HEIGHT = 50;
	const HEAD_Y = 38;
	const STEM = 30;
	/** Where a rest sits, standing in for the middle line of a staff. */
	const MID = 25;
</script>

<script lang="ts">
	import type { NoteValueName, RhythmValue } from '#lib/concepts/content.js';

	type Props = { value: RhythmValue };

	let { value }: Props = $props();

	const shown = $derived(value.tiedTo ? [value, value.tiedTo] : [value]);
	const hollow = (name: NoteValueName) => name === 'whole' || name === 'half';
	const tails = (name: NoteValueName) => (name === 'sixteenth' ? 2 : name === 'eighth' ? 1 : 0);

	/** Flags on the right of an up stem, one curl for each beam the note would have. */
	const flagPath = (name: NoteValueName, sx: number) => {
		let d = '';
		for (let i = 0; i < tails(name); i++) {
			const y0 = HEAD_Y - STEM + i * 7;
			d += `M${sx} ${y0}C${sx + 1} ${y0 + 7} ${sx + 9} ${y0 + 9} ${sx + 6} ${y0 + 20}`;
		}
		return d;
	};

	/** Whole and half rests are blocks on a short line, the whole hanging under it and the half sitting on it. */
	const restPath = (name: NoteValueName, cx: number) => {
		switch (name) {
			case 'whole':
			case 'half':
				return `M${cx - 6} ${MID - 5}h12v5h-12Z`;
			case 'quarter':
				return `M${cx - 2} ${MID - 15}L${cx + 3} ${MID - 9}L${cx - 2} ${MID - 3}L${cx + 3} ${MID + 3}C${cx - 4} ${MID} ${cx - 3} ${MID + 7} ${cx + 1} ${MID + 9}`;
			default: {
				const count = tails(name);
				let d = `M${cx + 4} ${MID - 7}L${cx - 1 - count * 2} ${MID + 8 + (count - 1) * 9}`;
				for (let i = 0; i < count; i++) {
					const ty = MID - 7 + i * 9;
					const tx = cx + 4 - i * 2.5;
					d += `M${tx} ${ty}C${tx - 2} ${ty + 3} ${tx - 6} ${ty + 3} ${tx - 8} ${ty + 1}`;
				}
				return d;
			}
		}
	};
</script>

<svg
	class="symbol"
	viewBox="0 0 {WIDTH * shown.length} {HEIGHT}"
	width={WIDTH * shown.length}
	height={HEIGHT}
	aria-hidden="true">
	{#each shown as one, i (i)}
		{@const cx = WIDTH * i + WIDTH / 2 - 3}
		{#if value.rest}
			{#if one.value === 'whole' || one.value === 'half'}
				<line
					class="line"
					x1={cx - 10}
					x2={cx + 10}
					y1={one.value === 'whole' ? MID - 5 : MID}
					y2={one.value === 'whole' ? MID - 5 : MID} />
				<path class="solid" d={restPath(one.value, cx)} />
			{:else}
				<path class="stroke" d={restPath(one.value, cx)} />
			{/if}
			{#if one.dotted}<circle class="solid" cx={cx + 9} cy={MID - 3} r="1.8" />{/if}
		{:else}
			<ellipse
				class={hollow(one.value) ? 'hollow' : 'solid'}
				{cx}
				cy={HEAD_Y}
				rx="5.5"
				ry="3.9"
				transform="rotate(-20 {cx} {HEAD_Y})" />
			{#if one.value !== 'whole'}
				<line class="stem" x1={cx + 5} x2={cx + 5} y1={HEAD_Y - 1} y2={HEAD_Y - STEM} />
				{#if tails(one.value) > 0}<path class="stroke" d={flagPath(one.value, cx + 5)} />{/if}
			{/if}
			{#if one.dotted}<circle class="solid" cx={cx + 10} cy={HEAD_Y - 1} r="1.8" />{/if}
		{/if}
	{/each}
	{#if value.tiedTo && !value.rest}
		{@const from = WIDTH / 2 - 3}
		{@const to = WIDTH * 1.5 - 3}
		<path class="tie" d="M{from + 2} {HEAD_Y + 6}Q{(from + to) / 2} {HEAD_Y + 12} {to - 2} {HEAD_Y + 6}" />
	{/if}
</svg>

<style>
	.symbol {
		display: block;
		overflow: visible;
		color: var(--fc-fg);
	}

	.solid {
		fill: currentColor;
	}

	.hollow {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
	}

	.stem,
	.line,
	.stroke,
	.tie {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.stroke {
		stroke-width: 1.8;
	}

	.line {
		color: var(--fc-muted);
	}
</style>
