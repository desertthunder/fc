<script lang="ts" module>
	/** How many frets a diagram shows unless the shape needs more. */
	const ROWS = 4;
	const ROW = 22;
	const TOP = 28;
	const SIDE = 14;
	/** Room on the left for the fret number, when the diagram does not start at the nut. */
	const FRET_LABEL = 18;
	const DOT = 7.5;
	const ORDINALS = ['', 'first', 'second', 'third', 'fourth'];
</script>

<script lang="ts">
	type Props = {
		/** The chord's name, read out before the shape. */
		label: string;
		/**
		 * The fret for each string, from the string nearest the player's face to the one nearest the floor: low E
		 * first on a guitar. 0 is an open string and `null` a string that is not played.
		 */
		frets: readonly (number | null)[];
		/** The finger on each string, 1 for the index finger to 4 for the little finger. 0 or missing shows a plain dot. */
		fingers?: readonly number[];
		/** One finger laid across the strings from `from` to `to`. */
		barre?: { fret: number; from: number; to: number };
		/** The fret at the top of the diagram. 1 draws the nut. */
		base?: number;
		/** Drawn in the muted colour, for a chord that is coming up rather than being played. */
		quiet?: boolean;
	};

	let { label, frets, fingers = [], barre, base = 1, quiet = false }: Props = $props();

	const strings = $derived(frets.length);
	/** Six strings sit closer together than four, so both diagrams come out a similar width. */
	const gap = $derived(strings > 4 ? 16 : 20);
	const highest = $derived(Math.max(0, ...frets.map((fret) => fret ?? 0)));
	const rows = $derived(Math.max(ROWS, highest - base + 1));
	const left = $derived(SIDE + (base > 1 ? FRET_LABEL : 0));
	const width = $derived(left + (strings - 1) * gap + SIDE);
	const height = $derived(TOP + rows * ROW + 8);
	const x = (string: number) => left + string * gap;
	const y = (fret: number) => TOP + (fret - base + 0.5) * ROW;
	const underBarre = (string: number, fret: number | null) =>
		barre !== undefined && fret === barre.fret && string >= barre.from && string <= barre.to;

	const described = $derived(
		`${label}. ` +
			frets
				.map((fret, string) => {
					const finger = fingers[string] ? `, ${ORDINALS[fingers[string]] ?? ''} finger` : '';
					return `String ${strings - string}: ${fret === null ? 'not played' : fret === 0 ? 'open' : `fret ${fret}${finger}`}`;
				})
				.join('. ') +
			(barre ? `. Barre at fret ${barre.fret}` : '')
	);
</script>

<svg
	class="chord"
	class:quiet
	role="img"
	aria-label={described}
	viewBox="0 0 {width} {height}"
	style:--natural="{width}px">
	{#each { length: rows + 1 }, row (row)}
		<line
			class={row === 0 && base === 1 ? 'nut' : 'fret'}
			x1={x(0)}
			y1={TOP + row * ROW}
			x2={x(strings - 1)}
			y2={TOP + row * ROW} />
	{/each}
	{#each frets as fret, string (string)}
		<line class="string" x1={x(string)} y1={TOP} x2={x(string)} y2={TOP + rows * ROW} />
		{#if fret === null}
			<text class="unplayed" x={x(string)} y={TOP - 9}>×</text>
		{:else if fret === 0}
			<circle class="open" cx={x(string)} cy={TOP - 13} r="4" />
		{/if}
	{/each}
	{#if base > 1}<text class="position" x={left - 10} y={TOP + ROW / 2 + 4}>{base}fr</text>{/if}
	{#if barre}
		<rect
			class="dot"
			x={x(barre.from) - DOT}
			y={y(barre.fret) - DOT}
			width={(barre.to - barre.from) * gap + DOT * 2}
			height={DOT * 2}
			rx={DOT} />
		<text class="finger" x={x(barre.from)} y={y(barre.fret) + 3.5}>1</text>
	{/if}
	{#each frets as fret, string (string)}
		{#if fret && !underBarre(string, fret)}
			<circle class="dot" cx={x(string)} cy={y(fret)} r={DOT} />
			{#if fingers[string]}<text class="finger" x={x(string)} y={y(fret) + 3.5}>{fingers[string]}</text>{/if}
		{/if}
	{/each}
</svg>

<style>
	.chord {
		--ink: var(--fc-fg);
		display: block;
		flex-shrink: 0;
		/* Its natural size, times a scale: set `--fc-chord-scale` to draw it larger or smaller. */
		width: calc(var(--natural) * var(--fc-chord-scale, 1));
		height: auto;
		font-family: var(--fc-font-mono);
	}

	.quiet {
		--ink: var(--fc-muted);
	}

	.fret,
	.string {
		stroke: var(--fc-edge);
		stroke-width: 1.2;
	}

	.nut {
		stroke: var(--ink);
		stroke-width: 4;
	}

	.open {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.3;
	}

	.dot {
		fill: var(--ink);
	}

	text {
		text-anchor: middle;
	}

	.finger {
		fill: var(--fc-bg);
		font-size: 9.5px;
		font-weight: 600;
	}

	.unplayed {
		fill: var(--fc-muted);
		font-size: 11px;
	}

	.position {
		fill: var(--fc-muted);
		font-size: 10px;
		text-anchor: end;
	}
</style>
