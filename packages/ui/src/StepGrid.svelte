<script lang="ts">
	import { tick } from 'svelte';
	import { clampCell, describeCell, type GridCell, moveCursor } from './step-grid';

	type Props = {
		/** Names the grid for screen readers. */
		label: string;
		/** Steps across, one column each. */
		steps: number;
		/** Rows up the side. Row 0 is drawn at the bottom. */
		rows: number;
		/** `cells[step]` holds the rows that are on at that step. */
		cells: readonly (readonly number[])[];
		/** The note each row plays, such as "A4", shown beside its number and announced. */
		rowNames?: readonly string[];
		/** The cell that the arrow keys move and Space toggles. */
		cursor?: GridCell;
		/** The step being played now, or null when stopped. */
		playhead?: number | null;
		/** Steps in a beat. The first step of each beat is shaded. */
		beat?: number;
		/** Width and height of a cell in pixels: 24 or more, 44 for touch. */
		cellSize?: number;
		/** Space between cells in pixels. Defaults to an eighth of a cell. */
		gap?: number;
		/** Steps before the first column, when the grid shows one page of a longer loop. Numbers and announcements count on from it. */
		first?: number;
		/**
		 * `side` puts row numbers and names in a column of their own. `inside` writes each name in the
		 * first column's cells and lets the columns share the width, for a phone.
		 */
		labels?: 'side' | 'inside';
		/** A cell was switched on or off, by a tap, a drag or Space. */
		onchange?: (step: number, row: number, on: boolean) => void;
		/** Enter was pressed on a cell, to hear it. */
		onaudition?: (step: number, row: number) => void;
	};

	let {
		label,
		steps,
		rows,
		cells,
		rowNames = [],
		cursor = $bindable({ step: 0, row: 0 }),
		playhead = null,
		beat = 4,
		cellSize = 24,
		gap,
		first = 0,
		labels = 'side',
		onchange,
		onaudition
	}: Props = $props();

	let grid: HTMLDivElement | undefined = $state();
	let announcement = $state('');
	/** What a drag paints, set by the cell it started on: true to switch cells on. */
	let paint: boolean | null = null;

	const size = $derived({ steps, rows });
	const here = $derived(clampCell(cursor, size));
	const lit = $derived(new Set(cells.flatMap((on, step) => on.map((row) => step * rows + row))));
	const isOn = (step: number, row: number) => lit.has(step * rows + row);
	/** Rows from the top of the screen down. */
	const rowOrder = $derived(Array.from({ length: rows }, (_, i) => rows - 1 - i));
	const stepOrder = $derived(Array.from({ length: steps }, (_, i) => i));

	const button = (cell: GridCell) =>
		grid?.querySelector<HTMLButtonElement>(`button[data-step="${cell.step}"][data-row="${cell.row}"]`);
	const counted = (cell: GridCell) => ({ step: cell.step + first, row: cell.row });
	const announce = (cell: GridCell, on: boolean) =>
		(announcement = describeCell(counted(cell), rowNames[cell.row], on));

	const set = (cell: GridCell, on: boolean) => {
		if (isOn(cell.step, cell.row) !== on) onchange?.(cell.step, cell.row, on);
	};

	const cellAt = (element: Element | null): GridCell | null => {
		const target = element?.closest<HTMLElement>('button[data-step]');
		if (!target || !grid?.contains(target)) return null;
		return { step: Number(target.dataset.step), row: Number(target.dataset.row) };
	};

	const onpointerdown = (event: PointerEvent) => {
		const cell = event.button === 0 ? cellAt(event.target as Element) : null;
		if (!cell) return;
		paint = !isOn(cell.step, cell.row);
		cursor = cell;
		set(cell, paint);
		announce(cell, paint);
		grid?.setPointerCapture(event.pointerId);
	};

	/** Touch moves report the cell under the finger, since a captured pointer stays on the grid. */
	const onpointermove = (event: PointerEvent) => {
		if (paint === null) return;
		const cell = cellAt(document.elementFromPoint(event.clientX, event.clientY));
		if (cell) set(cell, paint);
	};

	const endPaint = () => (paint = null);

	/** A click with no pointer behind it comes from a screen reader, which activates the cell. */
	const onclick = (event: MouseEvent) => {
		const cell = event.detail === 0 ? cellAt(event.target as Element) : null;
		if (!cell) return;
		const on = !isOn(cell.step, cell.row);
		cursor = cell;
		set(cell, on);
		announce(cell, on);
	};

	const onkeydown = async (event: KeyboardEvent) => {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const next = moveCursor(here, event.key, size);
		if (next) {
			event.preventDefault();
			cursor = next;
			await tick();
			button(next)?.focus();
			announce(next, isOn(next.step, next.row));
		} else if (event.key === ' ') {
			event.preventDefault();
			const on = !isOn(here.step, here.row);
			set(here, on);
			announce(here, on);
		} else if (event.key === 'Enter') {
			event.preventDefault();
			onaudition?.(here.step, here.row);
		}
	};
</script>

<div
	class="wrap"
	class:inside={labels === 'inside'}
	style:--cell="{Math.max(24, cellSize)}px"
	style:--grid-gap={gap === undefined ? undefined : `${gap}px`}
	style:--steps={steps}
	style:--rows={rows}>
	<div
		bind:this={grid}
		class="grid"
		role="grid"
		aria-label={label}
		aria-rowcount={rows + 1}
		aria-colcount={steps + 1}
		tabindex="-1"
		{onkeydown}
		{onpointerdown}
		{onpointermove}
		onpointerup={endPaint}
		onpointercancel={endPaint}
		{onclick}>
		<div class="row" role="row" aria-rowindex={1}>
			<span class="corner" role="columnheader" aria-colindex={1} style:grid-area="1 / 1">
				<span class="hidden">Row</span>
			</span>
			{#each stepOrder as step (step)}
				<span
					class="number"
					class:beat={(first + step) % beat === 0}
					class:now={step === playhead}
					role="columnheader"
					aria-colindex={step + 2}
					style:grid-area="1 / {step + 2}">
					{first + step + 1}
				</span>
			{/each}
		</div>
		{#each rowOrder as row, index (row)}
			<div class="row" role="row" aria-rowindex={index + 2}>
				<span class="name" role="rowheader" aria-colindex={1} style:grid-area="{index + 2} / 1">
					<span class="count">{row + 1}</span>
					{#if rowNames[row]}<span class="note">{rowNames[row]}</span>{/if}
				</span>
				{#each stepOrder as step (step)}
					{@const on = isOn(step, row)}
					{@const current = step === here.step && row === here.row}
					<span role="gridcell" aria-colindex={step + 2}>
						<button
							type="button"
							class="cell"
							class:beat={(first + step) % beat === 0}
							class:on
							class:current
							class:hit={on && step === playhead}
							data-step={step}
							data-row={row}
							style:grid-area="{index + 2} / {step + 2}"
							tabindex={current ? 0 : -1}
							aria-pressed={on}
							aria-label={describeCell(counted({ step, row }), rowNames[row], on).replace(/, (on|off)$/, '')}>
							{#if labels === 'inside' && step === 0 && rowNames[row]}<span class="inside-name" aria-hidden="true">
									{rowNames[row]}
								</span>{/if}
						</button>
					</span>
				{/each}
			</div>
		{/each}
		{#if playhead !== null && playhead >= 0 && playhead < steps}
			<span class="band" aria-hidden="true" style:grid-column={playhead + 2}></span>
		{/if}
	</div>
	<p class="hidden" role="status">{announcement}</p>
</div>

<style>
	.wrap {
		--gap: var(--grid-gap, calc(var(--cell) / 8));
		display: inline-block;
		max-width: 100%;
		overflow-x: auto;
	}

	.grid {
		position: relative;
		display: grid;
		grid-template-columns: max-content repeat(var(--steps), var(--cell));
		grid-template-rows: auto repeat(var(--rows), var(--cell));
		gap: var(--gap);
		font-family: var(--fc-font-mono);
		font-size: var(--fc-text-xs);
		font-variant-numeric: tabular-nums;
		line-height: 1;
		outline: none;
		touch-action: none;
		user-select: none;
	}

	.row,
	[role='gridcell'] {
		display: contents;
	}

	.number,
	.name {
		display: flex;
		align-items: center;
		color: var(--fc-muted);
		white-space: nowrap;
	}

	.number {
		justify-content: center;
		min-height: 1.25rem;
		border-radius: var(--fc-radius);
	}

	.number.beat {
		color: var(--fc-fg);
	}

	/* The step being played, marked in the numbers too, so the playhead shows without the band. */
	.number.now {
		background: var(--fc-fg);
		color: var(--fc-bg);
		font-weight: 600;
	}

	.name {
		justify-content: space-between;
		gap: var(--fc-space-2);
		padding-right: var(--fc-space-1);
	}

	.note {
		color: var(--fc-fg);
	}

	.cell {
		position: relative;
		display: block;
		width: var(--cell);
		height: var(--cell);
		margin: 0;
		padding: 0;
		box-sizing: border-box;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		cursor: pointer;
		transition: background-color var(--fc-fast) var(--fc-ease);
	}

	.cell.beat {
		background: var(--fc-line);
	}

	.cell.on {
		border-color: var(--fc-accent);
		background: var(--fc-accent);
	}

	.cell:focus-visible,
	.grid:focus-within .cell.current {
		outline: 2px solid var(--fc-fg);
		outline-offset: 1px;
		position: relative;
		z-index: 1;
	}

	.cell.hit {
		animation: hit var(--fc-base) var(--fc-ease);
	}

	@keyframes hit {
		from {
			scale: 0.8;
		}
	}

	/* A band down the playing column. It sits over the cells and lets every touch through. */
	.band {
		grid-row: 2 / -1;
		margin: calc(var(--gap) / -2);
		border-radius: var(--fc-radius);
		background: var(--fc-fg);
		opacity: 0.16;
		pointer-events: none;
	}

	/* Names move into the cells, and the side column keeps them for screen readers only. */
	.inside .corner,
	.inside .name {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.inside {
		display: block;
		overflow: visible;
	}

	/* Columns share the width, down to 24 px on a narrow screen, while rows keep their height. */
	.inside .grid {
		width: calc(100% + var(--gap));
		margin-left: calc(-1 * var(--gap));
		grid-template-columns: 0 repeat(var(--steps), minmax(24px, 1fr));
	}

	.inside .cell {
		width: 100%;
	}

	.inside-name {
		position: absolute;
		top: 50%;
		left: 0.375rem;
		transform: translateY(-50%);
		color: var(--fc-fg);
		font-size: var(--fc-text-xs);
		pointer-events: none;
	}

	.cell.on .inside-name {
		color: var(--fc-bg);
	}

	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* Nothing sweeps or pulses. The playing step still shows in the numbers. */
	@media (prefers-reduced-motion: reduce) {
		.band {
			display: none;
		}

		.cell {
			transition: none;
		}

		.cell.hit {
			animation: none;
		}
	}
</style>
