<script lang="ts" module>
	/** The space between two staff lines. */
	const GAP = 10;
	/** One step, a line to the next space, is half a gap. */
	const STEP = GAP / 2;
	const TOP_LINE = 8;
	const STEM = 3.5 * GAP;
	/** The stem sits on the side of the notehead: right for a stem up, left for a stem down. */
	const STEM_SIDE = 5.6;
	const BEAM_GAP = 7;
	/** How far a lone sixteenth's short beam reaches toward its neighbor. */
	const STUB = 8;
	/** Room kept above and below the staff for the clef, whatever the notes are. */
	const CLEF_ROOM = 16;
	/** A treble clef drawn as one stroke, with the curl around the G line at y 30 and the top line at y 0. */
	const CLEF =
		'M13.5 31C9.5 31.5 8 26.5 11.5 25C17 23 21 29.5 17 34C12.5 39 4 36 4 28.5C4 21 12.5 16.5 15.5 9.5C17.5 4 17 -7 14 -8.5C11 -9.5 8.5 -3 9.5 4L14.5 43.5C15 49 9.5 51.5 7 48';
</script>

<script lang="ts">
	import { NOTE_NAMES_SHARP, type NoteNames, type Tuning, TUNINGS } from '@fc/theory';
	import {
		type Accidental,
		beamGroups,
		BOTTOM_LINE,
		describeStaff,
		MIDDLE_LINE,
		type StaffEvent,
		staffBar
	} from './staff';
	import type { TabBar, TabPosition, TabView } from './tab';

	type Props = {
		/** What the staff shows, read out before its notes. */
		label?: string;
		bars: readonly TabBar[];
		slots?: number;
		tuning?: Tuning;
		spelling?: NoteNames;
		current?: TabPosition;
		/** The bars on screen and the layout of the tab under the staff, so each note sits over its fret number. */
		view: TabView;
		width: number;
		left: number;
		right: number;
	};

	let {
		label = 'Treble staff, written an octave above where it sounds',
		bars,
		slots = 8,
		tuning = TUNINGS.guitar,
		spelling = NOTE_NAMES_SHARP,
		current,
		view,
		width,
		left,
		right
	}: Props = $props();

	/** Steps up from the bottom line, measured down the page from the top line. */
	const lineY = (step: number) => (BOTTOM_LINE + 8 - step) * STEP;

	const allBars = $derived(bars.map((bar) => staffBar(bar, slots, tuning, spelling)));

	type Drawn = StaffEvent & { up: boolean; tip: number; beamed: boolean };

	/** Stems and beams for each bar, worked out from every bar so the staff keeps its height while it pages. */
	const laidOut = $derived(
		allBars.map((events) => {
			const drawn: Drawn[] = events.map((event) => {
				const ys = event.notes.map((note) => lineY(note.step));
				const far = event.notes.reduce(
					(best, note) => (Math.abs(note.step - MIDDLE_LINE) > Math.abs(best - MIDDLE_LINE) ? note.step : best),
					MIDDLE_LINE
				);
				const up = far < MIDDLE_LINE;
				const middle = lineY(MIDDLE_LINE);
				const tip = up ? Math.min(Math.min(...ys) - STEM, middle) : Math.max(Math.max(...ys) + STEM, middle);
				return { ...event, up, tip, beamed: false };
			});
			const groups = beamGroups(events, slots)
				.filter((group) => group.length > 1)
				.map((group) => {
					const members = group.map((i) => drawn[i]);
					const steps = members.flatMap((event) => event.notes.map((note) => note.step));
					const far = steps.reduce(
						(best, step) => (Math.abs(step - MIDDLE_LINE) > Math.abs(best - MIDDLE_LINE) ? step : best),
						MIDDLE_LINE
					);
					const up = far < MIDDLE_LINE;
					const ends = members.map((event) =>
						up
							? Math.min(...event.notes.map((note) => lineY(note.step))) - STEM
							: Math.max(...event.notes.map((note) => lineY(note.step))) + STEM
					);
					const middle = lineY(MIDDLE_LINE);
					const tip = up ? Math.min(...ends, middle) : Math.max(...ends, middle);
					for (const event of members) Object.assign(event, { up, tip, beamed: true });
					return group;
				});
			return { drawn, groups };
		})
	);

	const extent = $derived.by(() => {
		let top = lineY(BOTTOM_LINE + 8) - CLEF_ROOM;
		let bottom = lineY(BOTTOM_LINE) + CLEF_ROOM;
		for (const { drawn } of laidOut)
			for (const event of drawn) {
				for (const note of event.notes) {
					top = Math.min(top, lineY(note.step) - 2 * STEP);
					bottom = Math.max(bottom, lineY(note.step) + 2 * STEP);
				}
				if (event.notes.length > 0 && event.value.name !== 'whole') {
					top = Math.min(top, event.tip - 2 * STEP);
					bottom = Math.max(bottom, event.tip + 2 * STEP);
				}
			}
		return { top, bottom };
	});

	/** How far everything is moved down so the highest mark is inside the drawing. */
	const shift = $derived(TOP_LINE - extent.top);
	const height = $derived(extent.bottom - extent.top + 2 * TOP_LINE);
	const inner = $derived(width - left - right);
	const barWidth = $derived(inner / view.count);
	const described = $derived(`${label}. ${describeStaff(bars, { tuning, names: spelling, slots, current })}`);

	const shownBars = $derived(
		laidOut.slice(view.first, view.first + view.count).map((laid, i) => ({ ...laid, bar: view.first + i }))
	);

	const x = (onScreen: number, at: number) => left + onScreen * barWidth + ((at + 0.5) / slots) * barWidth;
	const stemX = (event: Drawn, cx: number) => cx + (event.up ? STEM_SIDE : -STEM_SIDE);
	const isCurrent = (bar: number, event: StaffEvent) =>
		current?.bar === bar && event.notes.some((note) => note.index === current.note);

	/** Ledger lines from the staff out to a note above or below it. */
	const ledgers = (step: number): number[] => {
		const lines: number[] = [];
		for (let line = BOTTOM_LINE - 2; line >= step; line -= 2) lines.push(line);
		for (let line = BOTTOM_LINE + 10; line <= step; line += 2) lines.push(line);
		return lines;
	};

	const accidentalPath = (sign: Accidental, cx: number, cy: number): string => {
		if (sign === '♯')
			return `M${cx - 2} ${cy - 9}V${cy + 7}M${cx + 2} ${cy - 7}V${cy + 9}M${cx - 5} ${cy - 1.5}L${cx + 5} ${cy - 4.5}M${cx - 5} ${cy + 4.5}L${cx + 5} ${cy + 1.5}`;
		if (sign === '♭')
			return `M${cx - 3} ${cy - 12}V${cy + 4}C${cx + 6} ${cy - 1} ${cx + 4} ${cy - 7} ${cx - 3} ${cy - 2}`;
		return `M${cx - 3} ${cy - 10}V${cy + 4}L${cx + 3} ${cy + 2}M${cx + 3} ${cy + 10}V${cy - 4}L${cx - 3} ${cy - 2}`;
	};

	/** A flag on an unbeamed eighth or sixteenth: one curl for each beam it would have. */
	const flagPath = (event: Drawn, sx: number): string => {
		const count = event.value.name === 'sixteenth' ? 2 : 1;
		const dir = event.up ? 1 : -1;
		let d = '';
		for (let i = 0; i < count; i++) {
			const y0 = event.tip + dir * i * BEAM_GAP;
			d += `M${sx} ${y0}C${sx + 1} ${y0 + dir * 7} ${sx + 9} ${y0 + dir * 9} ${sx + 6} ${y0 + dir * 20}`;
		}
		return d;
	};

	/** The second beam of a group: across runs of sixteenths, or a short stub for a lone one. */
	const secondBeams = (events: Drawn[], group: number[], xs: number[]): [number, number][] => {
		const segments: [number, number][] = [];
		const sixteenth = group.map((i) => events[i].value.name === 'sixteenth');
		let start = -1;
		sixteenth.forEach((is, k) => {
			if (is && start < 0) start = k;
			if ((!is || k === group.length - 1) && start >= 0) {
				const end = is ? k : k - 1;
				if (end > start) segments.push([xs[start], xs[end]]);
				else segments.push(start > 0 ? [xs[start] - STUB, xs[start]] : [xs[start], xs[start] + STUB]);
				start = -1;
			}
		});
		return segments;
	};

	const restPath = (event: StaffEvent, cx: number): string => {
		const mid = lineY(MIDDLE_LINE);
		switch (event.value.name) {
			case 'whole':
				return `M${cx - 6} ${mid - GAP}h12v${STEP}h-12Z`;
			case 'half':
				return `M${cx - 6} ${mid - STEP}h12v${STEP}h-12Z`;
			case 'quarter':
				return `M${cx - 2} ${mid - 15}L${cx + 3} ${mid - 9}L${cx - 2} ${mid - 3}L${cx + 3} ${mid + 3}C${cx - 4} ${mid}  ${cx - 3} ${mid + 7} ${cx + 1} ${mid + 9}`;
			default: {
				const tails = event.value.name === 'sixteenth' ? 2 : 1;
				let d = `M${cx + 4} ${mid - 7}L${cx - 1 - tails * 2} ${mid + 8 + (tails - 1) * 9}`;
				for (let i = 0; i < tails; i++) {
					const ty = mid - 7 + i * 9;
					const tx = cx + 4 - i * 2.5;
					d += `M${tx} ${ty}C${tx - 2} ${ty + 3} ${tx - 6} ${ty + 3} ${tx - 8} ${ty + 1}`;
				}
				return d;
			}
		}
	};
</script>

<svg class="staff" role="img" aria-label={described} viewBox="0 0 {width} {height}">
	<g transform="translate(0 {shift})">
		{#each { length: 5 }, i (i)}
			<line class="line" x1={left} y1={i * GAP} x2={width - right} y2={i * GAP} />
		{/each}
		{#each { length: view.count + 1 }, i (i)}
			<line
				class="line"
				class:edge={i === 0 || i === view.count}
				x1={left + i * barWidth}
				y1="0"
				x2={left + i * barWidth}
				y2={4 * GAP} />
		{/each}
		<path class="clef" d={CLEF} transform="translate({left / 2 - 12} 0)" />
		<circle class="clef-dot" cx={left / 2 - 12 + 8.5} cy="46.5" r="2.6" />

		{#each shownBars as { drawn, groups, bar }, onScreen (bar)}
			{#each drawn as event, e (e)}
				{@const cx = x(onScreen, event.at)}
				{@const lit = isCurrent(bar, event)}
				{#if event.notes.length === 0}
					<path
						class="rest"
						class:solid={event.value.name === 'whole' || event.value.name === 'half'}
						d={restPath(event, cx)} />
					{#if event.value.dotted}
						<circle class="mark" cx={cx + 9} cy={lineY(MIDDLE_LINE) - STEP} r="1.8" />
					{/if}
				{:else}
					{#each event.notes as note (note.index)}
						{@const cy = lineY(note.step)}
						{#each ledgers(note.step) as line (line)}
							<line class="line" x1={cx - 10} y1={lineY(line)} x2={cx + 10} y2={lineY(line)} />
						{/each}
						{#if note.accidental}
							<path class="sign" class:lit d={accidentalPath(note.accidental, cx - 12, cy)} />
						{/if}
						{#if event.value.name === 'whole' || event.value.name === 'half'}
							<ellipse class="open" class:lit {cx} {cy} rx="5.6" ry="3.8" transform="rotate(-20 {cx} {cy})" />
						{:else}
							<ellipse class="head" class:lit {cx} {cy} rx="6" ry="4.4" transform="rotate(-20 {cx} {cy})" />
						{/if}
						{#if event.value.dotted}
							<circle
								class="head"
								class:lit
								cx={cx + 10}
								cy={note.step % 2 === BOTTOM_LINE % 2 ? cy - STEP : cy}
								r="1.8" />
						{/if}
					{/each}
					{#if event.value.name !== 'whole'}
						{@const sx = stemX(event, cx)}
						{@const ys = event.notes.map((note) => lineY(note.step))}
						<line
							class="stem"
							class:lit
							x1={sx}
							y1={event.up ? Math.max(...ys) : Math.min(...ys)}
							x2={sx}
							y2={event.tip} />
						{#if !event.beamed && (event.value.name === 'eighth' || event.value.name === 'sixteenth')}
							<path class="flag" class:lit d={flagPath(event, sx)} />
						{/if}
					{/if}
				{/if}
			{/each}
			{#each groups as group (group[0])}
				{@const first = drawn[group[0]]}
				{@const xs = group.map((i) => stemX(drawn[i], x(onScreen, drawn[i].at)))}
				{@const dir = first.up ? 1 : -1}
				<line class="beam" x1={xs[0]} y1={first.tip} x2={xs.at(-1)} y2={first.tip} />
				{#each secondBeams(drawn, group, xs) as [from, to] (from)}
					<line class="beam" x1={from} y1={first.tip + dir * BEAM_GAP} x2={to} y2={first.tip + dir * BEAM_GAP} />
				{/each}
			{/each}
		{/each}
	</g>
</svg>

<style>
	.staff {
		display: block;
		width: 100%;
		height: auto;
	}

	.line {
		stroke: var(--fc-edge);
		stroke-width: 1;
	}

	.line.edge {
		stroke-width: 1.5;
	}

	.clef {
		fill: none;
		stroke: var(--fc-muted);
		stroke-width: 2.2;
		stroke-linecap: round;
	}

	.clef-dot {
		fill: var(--fc-muted);
	}

	.head,
	.mark {
		fill: var(--fc-fg);
	}

	.open {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 1.8;
	}

	.stem,
	.flag,
	.sign {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 1.3;
	}

	.flag {
		stroke-width: 1.8;
	}

	.sign {
		stroke-width: 1.4;
	}

	.beam {
		stroke: var(--fc-fg);
		stroke-width: 4;
	}

	.rest {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 1.8;
		stroke-linejoin: round;
	}

	.rest.solid {
		fill: var(--fc-fg);
		stroke: none;
	}

	.head.lit {
		fill: var(--fc-accent);
	}

	.open.lit,
	.stem.lit,
	.flag.lit,
	.sign.lit {
		stroke: var(--fc-accent);
	}

	.stem.lit {
		stroke-width: 2;
	}
</style>
