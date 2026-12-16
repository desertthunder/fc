<script lang="ts" module>
	/** Room on the left for the string names. */
	const LEFT = 28;
	const RIGHT = 6;
	/** The stroke marks and finger letters sit in a row above the top line, from here down to `MARK_BOTTOM`. */
	const MARK_TOP = 8;
	const MARK_BOTTOM = 18;
	const TOP = 32;
	/** A row on top for "P.M.", added when a note is palm muted. */
	const PALM_ROW = 14;
	/** A row under it for where an artificial harmonic is touched, or "P.H." over a pinch harmonic. */
	const TOUCH_ROW = 14;
	/** The baseline of the text in the top row. */
	const ROW_TEXT = 11;
	/** Room over the top line for an arc, a bend or a vibrato on string 1. */
	const HEADROOM = 20;
	const STRING_GAP = 18;
	/** The width a strip is drawn at before it has been measured, such as in a prerendered page. */
	const UNMEASURED = 720;
</script>

<script lang="ts">
	import { NOTE_NAMES_SHARP, type NoteNames, type Tuning, TUNINGS } from '@fc/theory';
	import {
		describeTab,
		slurTarget,
		harmonicTouch,
		stringNames,
		type Stroke,
		type TabBar,
		type TabPosition,
		type TabView,
		tabNoteName,
		tabView
	} from './tab';
	import TrebleStaff from './TrebleStaff.svelte';

	type Props = {
		/** What the strip shows, read out before its notes, such as "Frets 5 to 8 on strings 6 and 5". */
		label: string;
		bars: readonly TabBar[];
		/** How many slots each bar is split into: 8 for eighth notes in 4/4, 16 for sixteenths. */
		slots?: number;
		tuning?: Tuning;
		/** Write the name of each note under its fret number. Notes that sound together are named only in the text description. */
		noteNames?: boolean;
		/** How the note names are spelled. */
		spelling?: NoteNames;
		/** The note being played now. The strip shows the bars around it when not every bar fits. */
		current?: TabPosition;
		/** The bars on screen, for a heading such as "Bar 2 of 4". Read it with `bind:shown`. */
		shown?: TabView;
		/** Draw the same notes on a treble staff above the tab, each note over its fret number. */
		staff?: boolean;
	};

	let {
		label,
		bars,
		slots = 8,
		tuning = TUNINGS.guitar,
		noteNames = false,
		spelling = NOTE_NAMES_SHARP,
		current,
		shown = $bindable(),
		staff = false
	}: Props = $props();

	let measured = $state(0);
	const width = $derived(measured || UNMEASURED);
	const inner = $derived(width - LEFT - RIGHT);
	const view = $derived(tabView(inner, bars.length, slots, current?.bar));
	const barWidth = $derived(inner / view.count);
	const lines = $derived(stringNames(tuning, spelling));
	const palmRow = $derived(bars.some((bar) => bar.some((note) => note.palmMute)) ? PALM_ROW : 0);
	const touchRow = $derived(
		bars.some((bar) => bar.some((note) => note.harmonic === 'artificial' || note.harmonic === 'pinch')) ? TOUCH_ROW : 0
	);
	const markTop = $derived(MARK_TOP + palmRow + touchRow);
	const markBottom = $derived(MARK_BOTTOM + palmRow + touchRow);
	const top = $derived(
		TOP +
			palmRow +
			touchRow +
			(bars.some((bar) => bar.some((note) => note.string === 1 && (note.slur || note.bend || note.vibrato)))
				? HEADROOM
				: 0)
	);
	const bottom = $derived(top + (lines.length - 1) * STRING_GAP);
	const height = $derived(bottom + (noteNames ? 38 : 20));
	const described = $derived(
		`${label}. ${describeTab(bars, { tuning, names: noteNames ? spelling : false, current })}`
	);

	$effect(() => {
		shown = view;
	});

	const shownBars = $derived(
		bars.slice(view.first, view.first + view.count).map((notes, i) => ({ notes, bar: view.first + i }))
	);

	const y = (string: number) => top + (string - 1) * STRING_GAP;
	const x = (barOnScreen: number, at: number) => LEFT + barOnScreen * barWidth + ((at + 0.5) / slots) * barWidth;
	const isCurrent = (bar: number, note: number) => current?.bar === bar && current.note === note;

	/** One stroke mark for each slot that has one, lit when a note on that slot is current. */
	const strokes = (bar: number, notes: TabBar) => {
		const marked = notes.filter(
			(note, index) => note.stroke && notes.findIndex((other) => other.at === note.at && other.stroke) === index
		);
		const litAt = current?.bar === bar ? notes[current.note]?.at : undefined;
		return marked.map(({ at, stroke }) => ({ at, stroke: stroke as Stroke, lit: at === litAt }));
	};

	/** The finger letters of each slot that has any, lowest string first, lit when a note on that slot is current. */
	const plucks = (bar: number, notes: TabBar) => {
		const litAt = current?.bar === bar ? notes[current.note]?.at : undefined;
		const slots = [...new Set(notes.filter((note) => note.pluck).map((note) => note.at))];
		return slots.map((at) => ({
			at,
			letters: notes
				.filter((note) => note.at === at && note.pluck)
				.sort((a, b) => b.string - a.string)
				.map((note) => note.pluck)
				.join(''),
			lit: at === litAt
		}));
	};

	/** Half the width of the cut-out behind a fret number. */
	const halfBox = (fret: number) => (fret > 9 ? 11 : 8);

	/** Where a slur ends: at the note it leads to, or at the right edge of the strip when that note is off screen. */
	const slurEnd = (bar: number, index: number) => {
		const target = slurTarget(bars, { bar, note: index });
		const onScreen = target ? target.bar - view.first : -1;
		if (!target || onScreen >= view.count) return { x: width - RIGHT, fret: undefined };
		const note = bars[target.bar][target.note];
		return { x: x(onScreen, note.at), fret: note.fret };
	};

	/** Runs of palm-muted slots in a bar, as the first and last slot of each run. */
	const palmRuns = (notes: TabBar) => {
		const muted = [...new Set(notes.filter((note) => note.palmMute).map((note) => note.at))].sort((a, b) => a - b);
		const open = new Set(notes.filter((note) => !note.palmMute).map((note) => note.at));
		const runs: { from: number; to: number }[] = [];
		for (const at of muted) {
			const last = runs.at(-1);
			const between = last ? [...open].some((other) => other > last.to && other < at) : true;
			if (last && !between) last.to = at;
			else runs.push({ from: at, to: at });
		}
		return runs;
	};
</script>

<div class="tab" bind:clientWidth={measured}>
	{#if staff}
		<TrebleStaff {bars} {slots} {tuning} {spelling} {current} {view} {width} left={LEFT} right={RIGHT} />
	{/if}
	<svg role="img" aria-label={described} viewBox="0 0 {width} {height}">
		{#each lines as name, i (i)}
			<line class="string" x1={LEFT} y1={y(i + 1)} x2={width - RIGHT} y2={y(i + 1)} />
			<text class="string-name" x={LEFT / 2 - 2} y={y(i + 1) + 4}>{name}</text>
		{/each}
		{#each { length: view.count + 1 }, i (i)}
			<line
				class="barline"
				class:edge={i === 0 || i === view.count}
				x1={LEFT + i * barWidth}
				y1={top}
				x2={LEFT + i * barWidth}
				y2={bottom} />
		{/each}
		{#each shownBars as { notes, bar }, onScreen (bar)}
			{#each strokes(bar, notes) as { at, stroke, lit } (at)}
				{@const cx = x(onScreen, at)}
				<path
					class="stroke"
					class:lit
					d={stroke === 'down'
						? `M${cx - 5} ${markBottom} V${markTop} H${cx + 5} V${markBottom}`
						: `M${cx - 5} ${markTop} L${cx} ${markBottom} L${cx + 5} ${markTop}`} />
			{/each}
			{#each plucks(bar, notes) as { at, letters, lit } (at)}
				<text class="pluck" class:lit x={x(onScreen, at)} y={markBottom}>{letters}</text>
			{/each}
			{#each palmRuns(notes) as { from, to } (from)}
				{@const start = x(onScreen, from)}
				{@const end = x(onScreen, to)}
				<text class="mark-text" x={start} y={ROW_TEXT}>P.M.</text>
				{#if end - start > 20}
					<line class="palm" x1={start + 15} y1="7" x2={end + 4} y2="7" />
				{/if}
			{/each}
			{#each notes as note, index (index)}
				{@const cx = x(onScreen, note.at)}
				{@const ny = y(note.string)}
				{#if note.slur}
					{@const end = slurEnd(bar, index)}
					{#if note.slur === 'slide'}
						{@const rise = end.fret === undefined || end.fret > note.fret ? -4 : 4}
						<line
							class="mark"
							x1={cx + halfBox(note.fret) + 1}
							y1={ny - rise}
							x2={Math.max(end.x - halfBox(end.fret ?? 0) - 1, cx + halfBox(note.fret) + 5)}
							y2={ny + rise} />
					{:else}
						{@const mid = (cx + end.x) / 2}
						<path class="mark" d="M{cx + 3} {ny - 10} Q{mid} {ny - 22} {end.x - 3} {ny - 10}" />
						<text class="mark-text" x={mid} y={ny - 19}>{note.slur === 'hammer' ? 'h' : 'p'}</text>
					{/if}
				{/if}
				{#if note.bend}
					{@const bx = cx + halfBox(note.fret) + 6}
					<path class="mark" d="M{cx + halfBox(note.fret)} {ny} Q{bx} {ny} {bx} {ny - 14}" />
					<path class="arrow" d="M{bx - 3.5} {ny - 13} L{bx} {ny - 19} L{bx + 3.5} {ny - 13} Z" />
					<text class="mark-text" x={bx} y={ny - 22}>{note.bend === 'full' ? 'full' : '½'}</text>
				{/if}
				{#if note.vibrato}
					{@const vx = note.bend ? cx + halfBox(note.fret) + 12 : cx - 8}
					<path class="mark" d="M{vx} {ny - 12} q2 -3.5 4 0 t4 0 t4 0 t4 0" />
				{/if}
			{/each}
			{#each notes as note, index (index)}
				{@const cx = x(onScreen, note.at)}
				{@const lit = isCurrent(bar, index)}
				{@const wide = note.fret > 9}
				{#if note.harmonic}
					{@const half = wide ? 15 : 13}
					{@const cy = y(note.string)}
					<path
						class="behind diamond"
						class:lit
						d="M{cx} {cy - 11} L{cx + half} {cy} L{cx} {cy + 11} L{cx - half} {cy} Z" />
					{#if note.harmonic === 'artificial'}
						<text class="touch" class:lit x={cx} y={ROW_TEXT + palmRow}>touch {harmonicTouch(note).touch}</text>
					{:else if note.harmonic === 'pinch'}
						<text class="touch" class:lit x={cx} y={ROW_TEXT + palmRow}>P.H.</text>
					{/if}
				{:else}
					<rect
						class="behind"
						class:lit
						x={cx - (wide ? 11 : 8)}
						y={y(note.string) - 8.5}
						width={wide ? 22 : 16}
						height="17"
						rx="2" />
				{/if}
				<text class="fret" class:lit x={cx} y={y(note.string) + 4.5}>{note.fret}</text>
				{#if lit}
					<path class="pointer" d="M{cx} {bottom + 5} L{cx + 5} {bottom + 12} L{cx - 5} {bottom + 12} Z" />
				{/if}
				{#if noteNames && notes.filter((other) => other.at === note.at).length === 1}
					<text class="name" class:lit x={cx} y={bottom + 30}>{tabNoteName(note, tuning, spelling)}</text>
				{/if}
			{/each}
		{/each}
	</svg>
</div>

<style>
	.tab {
		/* The fret numbers are cut out of the lines in this color: set it to the background the strip sits on. */
		--surface: var(--fc-tab-surface, var(--fc-bg));
		min-width: 0;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.string,
	.barline {
		stroke: var(--fc-edge);
		stroke-width: 1;
	}

	.barline.edge {
		stroke-width: 1.5;
	}

	text {
		text-anchor: middle;
	}

	.string-name {
		fill: var(--fc-muted);
		font: 11px var(--fc-font-mono);
	}

	.behind {
		fill: var(--surface);
	}

	.behind.lit {
		fill: var(--fc-accent);
	}

	.diamond {
		stroke: var(--fc-cyan);
		stroke-width: 1.3;
	}

	.touch {
		fill: var(--fc-muted);
		font: 10px var(--fc-font-ui);
	}

	.touch.lit {
		fill: var(--fc-fg);
	}

	.fret {
		fill: var(--fc-fg);
		font: 600 13px var(--fc-font-mono);
	}

	.fret.lit {
		fill: var(--fc-bg);
	}

	.stroke {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 1.6;
	}

	.stroke.lit {
		stroke: var(--fc-accent);
		stroke-width: 2.2;
	}

	.pluck {
		fill: var(--fc-fg);
		font: italic 13px var(--fc-font-ui);
	}

	.pluck.lit {
		fill: var(--fc-accent);
		font-weight: 600;
	}

	.mark {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 1.3;
	}

	.palm {
		stroke: var(--fc-fg);
		stroke-width: 1.2;
		stroke-dasharray: 3 3;
	}

	.arrow {
		fill: var(--fc-fg);
	}

	.mark-text {
		fill: var(--fc-fg);
		font: 11px var(--fc-font-ui);
	}

	.pointer {
		fill: var(--fc-accent);
	}

	.name {
		fill: var(--fc-muted);
		font: 12px var(--fc-font-ui);
	}

	.name.lit {
		fill: var(--fc-fg);
		font-weight: 600;
	}
</style>
