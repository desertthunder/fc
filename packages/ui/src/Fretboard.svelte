<script lang="ts" module>
	/** Room for the string names. */
	const NAMES = 28;
	/** The open strings' column, left of the nut. */
	const OPEN = 36;
	/** Room after the last fret wire. */
	const END = 12;
	const TOP = 20;
	/** Room under the strings for the fret numbers. */
	const NUMBERS = 34;
	const BOTTOM = 18;
	const DOT = 11;
	/** The ring a next-note dot carries around its fill. */
	const RING = 15;
	/** The height of an added note's triangle. */
	const TRIANGLE = 26;
	/** Half the width of a harmonic's diamond. */
	const DIAMOND = 12;
	/** The height of one row of brackets under the fret numbers. Brackets take two rows in turn. */
	const SPAN_ROW = 30;
	/** How far a bracket's ends rise toward the board. */
	const SPAN_TICK = 6;
	/** Room between a bracket's end and the edge of the fret's cell it ends on. */
	const SPAN_INSET = 5;
</script>

<script lang="ts">
	import { NOTE_NAMES_SHARP, type NoteNames, pitchClass, TUNINGS } from '@fc/theory';
	import { tick } from 'svelte';
	import {
		clampPlace,
		describeBoard,
		type FretDot,
		type FretHarmonic,
		type FretPlace,
		type FretSpan,
		harmonicOnBoard,
		harmonicWire,
		harmonicWords,
		markerCount,
		moveCursor,
		onBoard,
		ROLE_COLORS,
		spokenPlace
	} from './fretboard';

	type Props = {
		/** Names the board for screen readers. */
		label?: string;
		/**
		 * MIDI note of each open string, lowest-numbered first in the tuning's order: low E first on a guitar. Any
		 * count of strings.
		 */
		strings?: readonly number[];
		/** The lowest fret drawn. 0 draws the open strings and the nut. */
		from?: number;
		/** The highest fret drawn. */
		to?: number;
		dots?: readonly FretDot[];
		/** Harmonics, drawn as diamonds on the fret wire. A screen reader hears one on the place of the fret it names. */
		harmonics?: readonly FretHarmonic[];
		/** How each pitch class is spelled, in the string names and in what a screen reader hears. */
		names?: NoteNames;
		/**
		 * Brackets under the board, each over a stretch of frets with a name, such as the five forms of a chord. They
		 * take two rows in turn, so list them in order up the neck.
		 */
		spans?: readonly FretSpan[];
		/** Strings drawn faint, by their index in `strings`, so the ones left stand out. */
		dim?: readonly number[];
		/** Mirrors the board for a left-handed player: the nut on the right. The highest string stays on top. */
		leftHanded?: boolean;
		/** Writes the fret numbers under the strings. */
		numbers?: boolean;
		/** Width of one fret in pixels, before the board is scaled to fit its container. */
		fretWidth?: number;
		/** Distance between two strings in pixels. */
		stringGap?: number;
		/** The place that has the focus, and that arrow keys move from. */
		cursor?: FretPlace | null;
		/** Called when a place is tapped, or Enter or Space is pressed on it. */
		onpick?: (place: FretPlace) => void;
	};

	let {
		label = 'Fretboard',
		strings = TUNINGS.guitar.strings,
		from = 0,
		to = 12,
		dots = [],
		harmonics = [],
		spans = [],
		names = NOTE_NAMES_SHARP,
		dim = [],
		leftHanded = false,
		numbers = true,
		fretWidth = 60,
		stringGap = 30,
		cursor = $bindable(null),
		onpick
	}: Props = $props();

	const id = $props.id();
	const range = $derived({ from, to });
	/** The first fret that has a cell between two wires. Fret 0 has its own column left of the nut. */
	const first = $derived(Math.max(from, 1));
	const cells = $derived(Math.max(0, to - first + 1));
	/** The first fret wire: the nut, or the wire below `from`. */
	const start = $derived(NAMES + (from === 0 ? OPEN : 8));
	/** Room after the last wire, wide enough for a harmonic's diamond on it. */
	const end = $derived(harmonics.length > 0 ? DIAMOND + 4 : END);
	const width = $derived(start + cells * fretWidth + end);
	const bottom = $derived(TOP + (strings.length - 1) * stringGap);
	/** The brackets that reach the board, cut to the frets it draws. */
	const shownSpans = $derived(
		spans
			.map((span) => ({ ...span, from: Math.max(span.from, from), to: Math.min(span.to, to) }))
			.filter((span) => span.from <= span.to)
	);
	const spanTop = $derived(bottom + (numbers ? NUMBERS : BOTTOM));
	const height = $derived(spanTop + (shownSpans.length === 0 ? 0 : shownSpans.length > 1 ? 2 : 1) * SPAN_ROW);

	/** Mirrors an x for a left-handed board. */
	const flip = (x: number) => (leftHanded ? width - x : x);
	const x = (fret: number) => flip(fret === 0 ? NAMES + OPEN / 2 : start + (fret - first + 0.5) * fretWidth);
	const y = (string: number) => TOP + (strings.length - 1 - string) * stringGap;
	const cellWidth = (fret: number) => (fret === 0 ? OPEN : fretWidth);

	const wires = $derived(Array.from({ length: cells + 1 }, (_, index) => first - 1 + index));
	const markers = $derived(
		wires
			.slice(1)
			.flatMap((fret) =>
				markerCount(fret) === 2
					? [0.3, 0.7].map((at) => ({ fret, y: TOP + (bottom - TOP) * at }))
					: markerCount(fret) === 1
						? [{ fret, y: (TOP + bottom) / 2 }]
						: []
			)
	);
	/** Strings from the top of the board down: the highest string first. */
	const rows = $derived(strings.map((_, string) => strings.length - 1 - string));
	const frets = $derived(Array.from({ length: to - from + 1 }, (_, index) => from + index));

	const dotAt = $derived(new Map(dots.filter((dot) => onBoard(strings, range, dot)).map((dot) => [key(dot), dot])));
	const harmonicAt = $derived(
		new Map(
			harmonics
				.filter((harmonic) => harmonicOnBoard(strings, range, harmonic))
				.map((harmonic) => [key({ string: harmonic.string, fret: harmonic.touch }), harmonic])
		)
	);
	const description = $derived(describeBoard(strings, range, dots, names, harmonics, shownSpans));
	/** The x of a fret wire, or of a point between wires for a node just behind one. */
	const wireX = (position: number) => flip(start + (position - first + 1) * fretWidth);

	/** Where the focus goes when the board is tabbed into and nothing has the cursor: the next note first. */
	const home = $derived.by(() => {
		const marked = [...dotAt.values()];
		const touched = [...harmonicAt.values()].map((harmonic) => ({
			string: harmonic.string,
			fret: harmonic.touch,
			next: harmonic.next
		}));
		return (
			marked.find((dot) => dot.role === 'next') ??
			touched.find((harmonic) => harmonic.next) ??
			(['root', 'tone', 'added', 'scale', 'quiet'] as const)
				.map((role) => marked.find((dot) => dot.role === role))
				.find(Boolean) ??
			touched[0] ?? { string: strings.length - 1, fret: from }
		);
	});
	const focusable = $derived(cursor ? clampPlace(strings, range, cursor) : clampPlace(strings, range, home));

	let svg: SVGSVGElement | undefined = $state();

	/** A bracket's ends, left to right as drawn, and the height of its bar. */
	function bracket(span: FretSpan, index: number) {
		const [a, b] = [
			x(span.from) - (cellWidth(span.from) / 2 - SPAN_INSET) * (leftHanded ? -1 : 1),
			x(span.to) + (cellWidth(span.to) / 2 - SPAN_INSET) * (leftHanded ? -1 : 1)
		];
		return { left: Math.min(a, b), right: Math.max(a, b), y: spanTop + (index % 2) * SPAN_ROW + SPAN_TICK };
	}

	/**
	 * A triangle pointing up around a place. It sits a little high, so the label in the middle of the place has the
	 * wide part of the triangle around it.
	 */
	function triangle(cx: number, cy: number) {
		const half = TRIANGLE / Math.sqrt(3);
		const [top, base] = [cy - TRIANGLE * 0.6, cy + TRIANGLE * 0.4];
		return `M${cx} ${top} L${cx + half} ${base} L${cx - half} ${base} Z`;
	}

	function key({ string, fret }: FretPlace) {
		return `${string}-${fret}`;
	}

	function textSize(text: string) {
		return text.length > 3 ? 8 : text.length > 2 ? 9.5 : 12;
	}

	async function onkeydown(event: KeyboardEvent) {
		if ((event.key === 'Enter' || event.key === ' ') && onpick) {
			event.preventDefault();
			onpick(focusable);
			return;
		}
		const next = moveCursor(strings, range, focusable, event.key, leftHanded);
		if (!next) return;
		event.preventDefault();
		cursor = next;
		await tick();
		svg?.querySelector<SVGGElement>(`[data-place="${key(next)}"]`)?.focus();
	}

	function pick(place: FretPlace) {
		cursor = place;
		onpick?.(place);
	}
</script>

<svg
	bind:this={svg}
	class="fretboard"
	class:pickable={!!onpick}
	role="grid"
	aria-label={label}
	aria-describedby="{id}-dots {id}-help"
	viewBox="0 0 {width} {height}"
	style:--natural="{width}px">
	<g aria-hidden="true">
		<rect
			class="board"
			x={Math.min(flip(start), flip(start + cells * fretWidth))}
			y={TOP}
			width={cells * fretWidth}
			height={bottom - TOP} />
		{#each markers as marker (`${marker.fret}-${marker.y}`)}
			<circle class="marker" cx={x(marker.fret)} cy={marker.y} r="4" />
		{/each}
		{#each wires as fret (fret)}
			<line
				class={fret === 0 ? 'nut' : 'wire'}
				x1={flip(start + (fret - first + 1) * fretWidth)}
				y1={TOP}
				x2={flip(start + (fret - first + 1) * fretWidth)}
				y2={bottom} />
		{/each}
		{#each rows as string (string)}
			<line
				class="string"
				class:dim={dim.includes(string)}
				x1={flip(from === 0 ? NAMES + 4 : start)}
				y1={y(string)}
				x2={flip(width - end)}
				y2={y(string)}
				style:stroke-width={1 + strings.filter((other) => other > strings[string]).length * 0.3} />
			<text class="name" x={flip(NAMES / 2 - 2)} y={y(string)}>{names[pitchClass(strings[string])]}</text>
		{/each}
		{#if numbers}
			{#each frets.filter((fret) => fret > 0) as fret (fret)}
				<text class="number" x={x(fret)} y={bottom + NUMBERS - 10}>{fret}</text>
			{/each}
		{/if}
		{#each shownSpans as span, index (index)}
			{@const { left, right, y: barY } = bracket(span, index)}
			<path class="bracket" d="M{left} {barY - SPAN_TICK} V{barY} H{right} V{barY - SPAN_TICK}" />
			<text class="span-label" x={(left + right) / 2} y={barY + 12}>{span.label}</text>
		{/each}
	</g>
	{#each rows as string (string)}
		<g role="row">
			{#each frets as fret (fret)}
				{@const place = { string, fret }}
				{@const dot = dotAt.get(key(place))}
				{@const text = dot?.label ?? ''}
				{@const harmonic = harmonicAt.get(key(place))}
				<g
					class="place"
					role="gridcell"
					data-place={key(place)}
					tabindex={focusable.string === string && focusable.fret === fret ? 0 : -1}
					aria-label={spokenPlace(strings, place, names, dot) +
						(harmonic ? `, ${harmonicWords(strings, harmonic, names)}` : '')}
					onclick={() => pick(place)}
					{onkeydown}
					onfocus={() => (cursor = place)}>
					<rect
						class="hit"
						x={x(fret) - cellWidth(fret) / 2}
						y={y(string) - stringGap / 2}
						width={cellWidth(fret)}
						height={stringGap} />
					{#if dot}
						<g
							class="dot {dot.role}"
							aria-hidden="true"
							style:--fill="var(--fc-{ROLE_COLORS[dot.role].fill})"
							style:--ink="var(--fc-{ROLE_COLORS[dot.role].ink})">
							{#if dot.role === 'root'}
								<rect class="fill" x={x(fret) - DOT} y={y(string) - DOT} width={DOT * 2} height={DOT * 2} rx="3" />
							{:else if dot.role === 'added'}
								<path class="fill" d={triangle(x(fret), y(string))} />
							{:else}
								{#if dot.role === 'next'}<circle class="ring" cx={x(fret)} cy={y(string)} r={RING} />{/if}
								<circle class="fill" cx={x(fret)} cy={y(string)} r={DOT} />
							{/if}
							{#if text}
								<text class="label" x={x(fret)} y={y(string)} style:font-size="{textSize(text)}px">{text}</text>
							{/if}
						</g>
					{/if}
					{#if harmonic}
						{@const hx = wireX(harmonicWire(harmonic))}
						{@const hy = y(string)}
						{@const said = harmonic.label ?? ''}
						<g class="harmonic" class:next={harmonic.next} aria-hidden="true">
							<path
								class="diamond"
								d="M{hx} {hy - DIAMOND} L{hx + DIAMOND} {hy} L{hx} {hy + DIAMOND} L{hx - DIAMOND} {hy} Z" />
							{#if said}
								<text class="label" x={hx} y={hy} style:font-size="{Math.min(11, textSize(said))}px">{said}</text>
							{/if}
						</g>
					{/if}
					<circle class="focus" cx={x(fret)} cy={y(string)} r={RING + 3} />
				</g>
			{/each}
		</g>
	{/each}
</svg>
<p id="{id}-dots" class="hidden">{description}</p>
<p id="{id}-help" class="hidden">
	Arrow keys move between strings and frets.{onpick ? ' Enter picks the place.' : ''}
</p>

<style>
	.fretboard {
		display: block;
		width: var(--natural);
		max-width: 100%;
		height: auto;
		font-family: var(--fc-font-ui);
		user-select: none;
	}

	.board {
		fill: var(--fc-raised);
	}

	.marker {
		fill: var(--fc-line);
	}

	.wire {
		stroke: var(--fc-edge);
		stroke-width: 1;
	}

	.nut {
		stroke: var(--fc-fg);
		stroke-width: 4;
	}

	.string {
		stroke: var(--fc-muted);
	}

	text {
		text-anchor: middle;
		dominant-baseline: central;
		pointer-events: none;
	}

	.string.dim {
		opacity: 0.3;
	}

	.bracket {
		fill: none;
		stroke: var(--fc-muted);
		stroke-width: 1.5;
	}

	.span-label {
		fill: var(--fc-fg);
		font-size: 13px;
	}

	.name,
	.number {
		fill: var(--fc-muted);
		font-size: 12px;
	}

	.place {
		outline: none;
	}

	.pickable .place {
		cursor: pointer;
	}

	.hit {
		fill: transparent;
	}

	.fill {
		fill: var(--fill);
	}

	.label {
		fill: var(--ink);
		font-weight: 600;
	}

	.next .ring {
		fill: none;
		stroke: var(--fc-blue);
		stroke-width: 1.5;
	}

	.scale .fill {
		stroke: var(--fc-purple);
		stroke-width: 1.5;
	}

	.quiet .fill {
		stroke: var(--fc-edge);
	}

	.quiet .label {
		font-weight: 400;
	}

	.diamond {
		fill: var(--fc-bg);
		stroke: var(--fc-cyan);
		stroke-width: 1.5;
	}

	.harmonic .label {
		fill: var(--fc-fg);
	}

	.harmonic.next .diamond {
		fill: var(--fc-cyan);
	}

	.harmonic.next .label {
		fill: var(--fc-bg);
	}

	.focus {
		fill: none;
		stroke: none;
	}

	.place:focus-visible .focus {
		stroke: var(--fc-fg);
		stroke-width: 2;
	}

	.pickable .place:hover .hit {
		fill: color-mix(in srgb, var(--fc-accent) 12%, transparent);
	}

	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
