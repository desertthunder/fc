<script lang="ts">
	import { Button, Notice, Panel, Segmented, Select, Sheet, Slider, StepGrid, Toolbar } from '@fc/ui';
	import { onDestroy } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { BUILD_BARS, barsToDrop, dropStep } from './build';
	import {
		BAR,
		clearGrid,
		type Grid,
		isOn,
		isStepwiseScale,
		MAX_STEPS,
		MIN_STEPS,
		ROWS,
		scaleLabel,
		setCell,
		withKey,
		withSteps
	} from './grid';
	import type { Player } from './player';
	import { DENSITIES, type Density, PRESETS, presetGrid, randomGrid } from './presets';
	import {
		dropText,
		filterLabel,
		FIRST_SONG,
		pageSpan,
		progressionItems,
		progressionLabel,
		progressionName,
		RISE_FROM,
		RISE_STEP,
		rowNames,
		SCALE_ITEMS,
		statusLine,
		TEMPO_RANGE,
		TONIC_ITEMS
	} from './screen';
	import { type Layer, LAYERS, PROGRESSIONS, type Song, type Sound } from './song';

	type Props = {
		/** Plays the loop: the Web Audio player on the public site, the track's engine in Backstage. */
		player: Player;
		/** What the grid holds and how it sounds. Bind it to keep it. */
		song?: Song;
	};

	let { player, song = $bindable(FIRST_SONG) }: Props = $props();

	const phone = new MediaQuery('(max-width: 40rem)');

	let playing = $state(false);
	/** The step sounding now, counted from 0 at Play, or null when stopped. */
	let step = $state<number | null>(null);
	/** The step an armed Build starts on. */
	let build = $state<number | null>(null);
	let noSound = $state(false);
	/** Set once anything has been lit, loaded or played, which ends the first visit. */
	let started = $state(false);
	let density = $state<Density | ''>('');
	let cursor = $state({ step: 0, row: 0 });
	let phoneCursor = $state({ step: 0, row: 0 });
	let view = $state<'8' | '16'>('8');
	let page = $state(0);
	let soundOpen = $state(false);
	/** Read out by screen readers: Build and drop, and anything else that changes without a press. */
	let message = $state('');

	const canBuild = $derived('build' in player);
	const grid = $derived(song.grid);
	const names = $derived(rowNames(grid));
	const firstVisit = $derived(!started && grid.cells.every((rows) => rows.length === 0));
	const loopStep = $derived(step === null ? null : step % grid.steps);
	const size = $derived(view === '8' ? 8 : 16);
	const span = $derived(pageSpan(grid.steps, size, page));
	const progression = $derived(progressionName(song));
	const builtBars = $derived(
		build === null || step === null || step < build ? 0 : BUILD_BARS - barsToDrop(build, step) + 1
	);

	const change = (next: Song) => {
		song = next;
		if (playing) player.update(next);
	};
	const setGrid = (next: Grid) => change({ ...song, grid: next });
	const setSound = (next: Partial<Sound>) => change({ ...song, sound: { ...song.sound, ...next } });

	$effect(() =>
		player.onStep((at) => {
			step = at;
			if (build !== null && at >= dropStep(build)) {
				build = null;
				message = 'Dropped';
				setSound({ layers: { ...song.sound.layers, kick: true, bass: true } });
			} else if (build !== null && at % BAR === 0) {
				message = `Build, ${dropText(build, at)}`;
			}
			const { filter, layers } = song.sound;
			if (layers.rise && build === null) {
				const risen = Math.min(100, filter + RISE_STEP);
				setSound({ filter: risen, layers: risen >= 100 ? { ...layers, rise: false } : layers });
			}
		})
	);

	onDestroy(() => player.stop());

	const play = async () => {
		try {
			await player.play(song);
			playing = true;
			noSound = false;
			started = true;
		} catch {
			playing = false;
			noSound = true;
		}
	};

	const stop = () => {
		player.stop();
		playing = false;
		step = null;
		build = null;
	};

	const toggleBuild = async () => {
		if (!player.build) return;
		if (build !== null) {
			build = player.build(false);
			message = 'Build called off';
			return;
		}
		if (!playing) await play();
		if (!playing) return;
		build = player.build(true);
		if (build !== null) message = `Build armed, ${dropText(build, step ?? 0)}`;
	};

	const startFrom = (next: string) => {
		const chosen = DENSITIES.find((item) => item === next) ?? 'balanced';
		density = chosen;
		started = true;
		change({ grid: presetGrid(chosen, grid.key), sound: { ...song.sound, echo: PRESETS[chosen].echo } });
	};

	const random = () => {
		started = true;
		setGrid(randomGrid(grid.key, grid.steps, density || 'balanced'));
	};

	const light = (at: number, row: number, on: boolean) => {
		started = true;
		setGrid(setCell(grid, at, row, on));
		if (on && !playing) player.preview(song, row);
	};

	const toggleLayer = (layer: Layer) => {
		const on = !song.sound.layers[layer];
		const layers = { ...song.sound.layers, [layer]: on };
		setSound(layer === 'rise' && on ? { layers, filter: Math.min(song.sound.filter, RISE_FROM) } : { layers });
	};

	const setTonic = (value: string) => setGrid(withKey(grid, { ...grid.key, tonic: Number(value) }));
	const setScale = (value: string) => {
		if (isStepwiseScale(value)) setGrid(withKey(grid, { ...grid.key, scale: value }));
	};
	const setProgression = (value: string) => {
		if (Object.hasOwn(PROGRESSIONS, value)) setSound({ progression: PROGRESSIONS[value as keyof typeof PROGRESSIONS] });
	};
	const setSteps = (count: number) => {
		setGrid(withSteps(grid, count));
		page = Math.min(page, pageSpan(count, size, page).page);
	};

	const pageLabel = $derived(
		span.pages === 1 && span.to - span.from === grid.steps
			? `All ${grid.steps} steps`
			: `Steps ${span.from + 1} to ${span.to} of ${grid.steps}`
	);
	const keyLabel = $derived(`${TONIC_ITEMS[grid.key.tonic].label} ${scaleLabel(grid.key.scale).toLowerCase()}`);
</script>

{#snippet keyControls()}
	<div class="fields">
		<div class="key">
			<Select label="Key" items={TONIC_ITEMS} bind:value={() => String(grid.key.tonic), setTonic} />
			<Select label="Scale" items={SCALE_ITEMS} bind:value={() => grid.key.scale, setScale} />
		</div>
		<Select
			label="Progression"
			items={progressionItems(grid)}
			placeholder={progressionLabel(grid, song.sound.progression)}
			bind:value={() => progression ?? '', setProgression} />
	</div>
{/snippet}

{#snippet layerControls()}
	<div class="layers" role="group" aria-label="Layers">
		{#each LAYERS as layer (layer)}
			{@const on = song.sound.layers[layer]}
			<Button icon={on ? 'i-bi-circle-fill' : 'i-bi-circle'} aria-pressed={on} onclick={() => toggleLayer(layer)}>
				{layer}
			</Button>
		{/each}
	</div>
{/snippet}

{#snippet shapeControls()}
	<div class="shape">
		<Slider
			label="Filter"
			min={0}
			max={100}
			step={0.5}
			format={filterLabel}
			bind:value={() => song.sound.filter, (filter) => setSound({ filter })} />
		<Slider label="Echo" min={0} max={100} bind:value={() => song.sound.echo, (echo) => setSound({ echo })} />
		<Slider
			label="Tempo"
			min={TEMPO_RANGE.min}
			max={TEMPO_RANGE.max}
			bind:value={() => song.sound.bpm, (bpm) => setSound({ bpm })} />
	</div>
{/snippet}

{#snippet transport()}
	<div class="transport-wrap">
		<div class="transport">
			{#if playing}
				<Button variant="primary" icon="i-bi-stop-fill" onclick={stop}>Stop</Button>
			{:else}
				<Button variant="primary" icon="i-bi-play-fill" onclick={play}>Play</Button>
			{/if}
			<Button icon="i-bi-shuffle" onclick={random}>Random</Button>
			<Button icon="i-bi-eraser" onclick={() => setGrid(clearGrid(grid))}>Clear</Button>
			{#if canBuild}
				<span class="build" class:armed={build !== null}>
					<Button icon="i-bi-graph-up-arrow" aria-pressed={build !== null} onclick={toggleBuild}>
						{build === null || step === null ? 'Build' : `Build · ${dropText(build, step)}`}
					</Button>
				</span>
			{/if}
		</div>
		{#if build !== null}
			<div class="meter" aria-hidden="true">
				{#each { length: BUILD_BARS }, bar (bar)}
					<span class:done={bar < builtBars}></span>
				{/each}
			</div>
		{/if}
	</div>
{/snippet}

{#snippet notices()}
	{#if noSound}
		<Notice tone="warning" title="No sound is coming out">
			<p>On an iPhone, flip the ringer switch on. On a computer, check that this tab is not muted.</p>
			{#snippet actions()}
				<Button variant="primary" onclick={play}>Try again</Button>
			{/snippet}
		</Notice>
	{:else if firstVisit}
		<Notice>
			<p>Tap a cell to start. Sound starts on your first tap, so nothing plays before you ask.</p>
			{#snippet actions()}
				<Button variant="primary" onclick={() => startFrom('balanced')}>Start from balanced</Button>
				<Button onclick={random}>Random</Button>
			{/snippet}
		</Notice>
	{/if}
{/snippet}

{#snippet startFromControl()}
	<Segmented
		label="Start from"
		items={DENSITIES.map((value) => ({ value, label: value }))}
		value={density}
		touch={phone.current}
		onpick={startFrom} />
{/snippet}

<section class="stepwise" class:phone={phone.current} aria-label="Stepwise">
	<p class="status">{statusLine(song, step, build)}</p>
	<p class="hidden" role="status">{message}</p>

	{#if phone.current}
		<div class="pager">
			<span class="arrow">
				<Button aria-label="Earlier steps" disabled={span.page === 0} onclick={() => (page = span.page - 1)}>‹</Button>
			</span>
			<span class="where">{pageLabel}</span>
			<span class="arrow">
				<Button aria-label="Later steps" disabled={span.page >= span.pages - 1} onclick={() => (page = span.page + 1)}>
					›
				</Button>
			</span>
			<Segmented
				label="Steps shown"
				hideLabel
				touch
				items={[
					{ value: '8', label: '8' },
					{ value: '16', label: '16' }
				]}
				bind:value={
					() => view,
					(next) => {
						view = next === '16' ? '16' : '8';
						page = Math.floor(span.from / (next === '16' ? 16 : 8));
					}
				} />
		</div>

		{#if view === '8'}
			<StepGrid
				label="Melody, steps {span.from + 1} to {span.to}"
				steps={span.to - span.from}
				rows={ROWS}
				cells={grid.cells.slice(span.from, span.to)}
				rowNames={names}
				first={span.from}
				labels="inside"
				cellSize={44}
				gap={2}
				bind:cursor={phoneCursor}
				playhead={loopStep !== null && loopStep >= span.from && loopStep < span.to ? loopStep - span.from : null}
				onchange={(at: number, row: number, on: boolean) => light(span.from + at, row, on)}
				onaudition={(_: number, row: number) => player.preview(song, row)} />
		{:else}
			<div class="halves">
				{#each { length: Math.ceil((span.to - span.from) / 8) }, half (half)}
					{@const from = span.from + half * 8}
					<Button
						onclick={() => {
							view = '8';
							page = from / 8;
						}}>
						Steps {from + 1} to {Math.min(span.to, from + 8)}<span class="edit">Edit ›</span>
					</Button>
				{/each}
			</div>
			<div
				class="overview"
				role="img"
				aria-label="Steps {span.from + 1} to {span.to} at a glance. Open a half to edit it."
				style:--steps={span.to - span.from}>
				{#each { length: ROWS }, index (index)}
					{@const row = ROWS - 1 - index}
					{#each { length: span.to - span.from }, column (column)}
						{@const at = span.from + column}
						<span class="dot" class:beat={at % 4 === 0} class:on={isOn(grid, at, row)} class:now={at === loopStep}
						></span>
					{/each}
				{/each}
			</div>
		{/if}

		{@render transport()}
		{@render startFromControl()}
		{@render notices()}

		<div class="toolbar">
			<Toolbar label="Sound">
				<button type="button" class="summary" onclick={() => (soundOpen = true)}>
					<span class="muted">{keyLabel} ›</span>
					<span>{progressionLabel(grid, song.sound.progression)}</span>
				</button>
				<button type="button" onclick={() => (soundOpen = true)}>
					<span class="i-bi-sliders" aria-hidden="true"></span>Sound
				</button>
			</Toolbar>
		</div>

		<Sheet bind:open={soundOpen} title="Sound">
			<div class="sheet">
				{@render keyControls()}
				<p class="caption">Layers</p>
				{@render layerControls()}
				<p class="caption">Shape</p>
				{@render shapeControls()}
				<Button variant="primary" onclick={() => (soundOpen = false)}>Done</Button>
			</div>
		</Sheet>
	{:else}
		<div class="desk">
			<div class="main">
				<StepGrid
					label="Melody"
					steps={grid.steps}
					rows={ROWS}
					cells={grid.cells}
					rowNames={names}
					cellSize={grid.steps > BAR ? 24 : 40}
					bind:cursor
					playhead={loopStep}
					onchange={light}
					onaudition={(_: number, row: number) => player.preview(song, row)} />
				<div class="controls">
					{@render transport()}
					<div class="right">
						{@render startFromControl()}
						<div class="steps" role="group" aria-label="Steps">
							<span class="caption">Steps</span>
							<Button
								aria-label="Fewer steps"
								disabled={grid.steps <= MIN_STEPS}
								onclick={() => setSteps(grid.steps - 1)}>
								−
							</Button>
							<output aria-live="polite">{grid.steps}</output>
							<Button
								aria-label="More steps"
								disabled={grid.steps >= MAX_STEPS}
								onclick={() => setSteps(grid.steps + 1)}>
								+
							</Button>
						</div>
					</div>
				</div>
				{@render notices()}
			</div>
			<div class="side">
				<Panel title="Sound">{@render keyControls()}</Panel>
				<Panel title="Layers">{@render layerControls()}</Panel>
				<Panel title="Shape">{@render shapeControls()}</Panel>
			</div>
		</div>
	{/if}
</section>

<style>
	.stepwise {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		color: var(--fc-fg);
		font: var(--fc-text-sm) / 1.4 var(--fc-font-ui);
	}

	.status {
		margin: 0;
		color: var(--fc-muted);
		font-variant-numeric: tabular-nums;
	}

	.desk {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 20rem;
		gap: var(--fc-space-6);
		align-items: start;
	}

	.main,
	.side {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		min-width: 0;
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--fc-space-3);
	}

	.right {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-4);
	}

	.transport-wrap {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
	}

	.transport {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
	}

	/* Build keeps the purple of its moment: outlined while waiting, filled once armed. */
	.build :global(.btn) {
		border-color: var(--fc-purple);
		color: var(--fc-purple);
	}

	.build.armed :global(.btn) {
		background: var(--fc-purple);
		color: var(--fc-bg);
		font-weight: 600;
	}

	.meter {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--fc-space-1);
		max-width: 24rem;
	}

	.meter span {
		height: 0.5rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
	}

	.meter .done {
		border-color: var(--fc-purple);
		background: var(--fc-purple);
	}

	.steps {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
	}

	.steps output {
		min-width: 2ch;
		text-align: center;
		font-variant-numeric: tabular-nums;
	}

	.caption {
		margin: 0;
		color: var(--fc-muted);
		font-size: var(--fc-text-xs);
	}

	.key {
		display: grid;
		grid-template-columns: 5rem minmax(0, 1fr);
		gap: var(--fc-space-2);
	}

	.layers {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
	}

	.layers :global(.btn[aria-pressed='false']) {
		color: var(--fc-muted);
	}

	.layers :global(.btn[aria-pressed='true']) {
		border-color: var(--fc-fg);
		background: var(--fc-raised);
	}

	.fields,
	.shape,
	.sheet {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	/* Phone: every control 44 px tall, except the paging arrows. The Sound sheet sits outside the screen. */
	.phone :global(.btn),
	.phone :global(.fc-select-trigger),
	.phone :global(.fc-slider),
	.sheet :global(.btn),
	.sheet :global(.fc-select-trigger),
	.sheet :global(.fc-slider) {
		height: 2.75rem;
	}

	.phone .transport {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
	}

	.phone .transport > :global(*),
	.phone .build :global(.btn) {
		width: 100%;
		min-width: 0;
	}

	.pager {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
	}

	.pager .arrow :global(.btn) {
		width: 2rem;
		height: 2rem;
		padding: 0;
	}

	.where {
		flex: 1;
		white-space: nowrap;
	}

	.pager :global(.seg) {
		flex: 0 0 6.5rem;
	}

	.halves {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--fc-space-2);
	}

	.halves :global(.btn) {
		justify-content: space-between;
		width: 100%;
	}

	.edit {
		color: var(--fc-muted);
		font-size: var(--fc-text-xs);
	}

	.overview {
		display: grid;
		grid-template-columns: repeat(var(--steps), 21px);
		gap: 2px;
	}

	.dot {
		width: 21px;
		height: 21px;
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
	}

	.dot.beat {
		background: var(--fc-line);
	}

	.dot.on {
		background: var(--fc-accent);
	}

	.dot.now {
		outline: 1px solid var(--fc-fg);
	}

	.toolbar {
		position: sticky;
		bottom: 0;
		margin: auto calc(-1 * var(--fc-space-3)) 0;
	}

	.toolbar .summary {
		align-items: flex-start;
		text-align: left;
	}

	.muted {
		color: var(--fc-muted);
		font-size: var(--fc-text-xs);
		font-weight: 400;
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
