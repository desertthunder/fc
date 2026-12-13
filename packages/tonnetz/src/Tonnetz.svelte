<script lang="ts" module>
	import { KEY_NAMES } from '@fc/theory';
	import type { Key } from './progression';

	const KEYS = KEY_NAMES.flatMap((name, tonic) =>
		(['major', 'minor'] as const).map((scale) => ({ value: `${tonic}-${scale}`, label: `${name} ${scale}` }))
	);

	const MOVE_NAMES = { parallel: 'parallel', relative: 'relative', leadingTone: 'leading tone' } as const;

	const keyFrom = (value: string): Key => {
		const [tonic, scale] = value.split('-');
		return { tonic: Number(tonic), scale: scale === 'minor' ? 'minor' : 'major' };
	};
</script>

<script lang="ts">
	import { TEMPO_MAX, TEMPO_MIN } from '@fc/audio';
	import {
		latticeTriad,
		type LatticeTriangle,
		NEIGHBOR_MOVES,
		neighbor,
		triangleNodes,
		latticePitchClass
	} from '@fc/theory';
	import { Button, Lattice, Panel, sameTriangle, Select, Slider, spokenChord, Toggle, writtenChord } from '@fc/ui';
	import { onMount } from 'svelte';
	import { highlight } from './highlight';
	import { addChord, MAX_CHORDS, type Path, removeChord, voicePath } from './path';
	import { NoSoundError, type Player } from './player';
	import {
		type Backing,
		keyName,
		keyNames,
		keyPitchClasses,
		outsideKey,
		type Progression,
		progressionCode,
		STEPS_PER_BAR
	} from './progression';

	type Props = {
		player: Player;
		/** The key the screen opens in. Defaults to C major. */
		initialKey?: Key;
		/** Pitch class at the lattice's bottom left node. Defaults to the first key's tonic, which also puts it mid-lattice. */
		origin?: number;
	};

	let { player, initialKey = { tonic: 0, scale: 'major' }, origin: start }: Props = $props();

	/** Fixed once the screen opens, so a key change lights other chords but never moves the ones in the path. */
	// svelte-ignore state_referenced_locally
	const origin = start ?? initialKey.tonic;

	// svelte-ignore state_referenced_locally
	let keyValue = $state(`${initialKey.tonic}-${initialKey.scale}`);
	let path: Path = $state([]);
	let bpm = $state(100);
	let backing: Backing = $state({ drums: true, arp: true, pad: true });
	let step: number | null = $state(null);
	let playing = $state(false);
	let noSound = $state(false);
	let full = $state(false);
	let cursor: LatticeTriangle | null = $state(null);
	let width = $state(0);
	let lattice: { announce(message: string): void } | undefined = $state();

	const key = $derived(keyFrom(keyValue));
	const names = $derived(keyNames(key));
	const scale = $derived(keyPitchClasses(key));
	const progression: Progression = $derived({ path, origin, bpm, backing });
	const code = $derived(progressionCode(progression, key));
	const chords = $derived(path.map((triangle) => latticeTriad(triangle, origin)));
	const bar = $derived(step === null || path.length === 0 ? null : Math.floor(step / STEPS_PER_BAR) % path.length);
	const last = $derived(path.at(-1));
	const outside = $derived(last ? outsideKey(last, key, origin) : []);
	const side = $derived(width < 560 ? 77 : 86);
	const columns = $derived(Math.min(10, Math.max(4, Math.floor((width - 48) / side) + 1)));

	const neighbors = $derived(
		last
			? NEIGHBOR_MOVES.map((move) => {
					const triangle = neighbor(last, move);
					const kept = triangleNodes(triangle)
						.filter((node) => triangleNodes(last).some((other) => other.q === node.q && other.r === node.r))
						.map((node) => names[latticePitchClass(node, origin)]);
					const index = path.findIndex((chord) => sameTriangle(chord, triangle));
					return {
						move,
						triangle,
						name: writtenChord(latticeTriad(triangle, origin), names),
						note: index === -1 ? `keeps ${kept.join(' and ')}` : `already chord ${index + 1}`
					};
				})
			: []
	);

	onMount(() => {
		const stopListening = player.onStep((next) => (step = next));
		return () => {
			stopListening();
			player.stop();
		};
	});

	$effect(() => {
		const next = progression;
		if (player.playing) player.update(next);
	});

	async function play() {
		try {
			await player.play(progression);
			noSound = false;
			playing = true;
		} catch (error) {
			if (!(error instanceof NoSoundError)) throw error;
			noSound = true;
			playing = false;
		}
	}

	function stop() {
		player.stop();
		playing = false;
		step = null;
	}

	function chordName(triangle: LatticeTriangle) {
		return writtenChord(latticeTriad(triangle, origin), names);
	}

	function add(triangle: LatticeTriangle) {
		if (path.length >= MAX_CHORDS) {
			full = true;
			player.preview(voicePath([triangle], origin)[0]);
			lattice?.announce('Eight chords is the limit for now. Tap a chord in the row to remove it.');
			return;
		}
		path = addChord(path, triangle);
		const missing = outsideKey(triangle, key, origin).map((pc) => names[pc]);
		lattice?.announce(
			`Added as chord ${path.length}` +
				(missing.length > 0 ? `. ${chordName(triangle)} is outside the key: ${missing.join(', ')}` : '')
		);
		if (!player.playing) void play();
	}

	function remove(index: number) {
		const removed = path[index];
		path = removeChord(path, index);
		full = false;
		lattice?.announce(`Removed chord ${index + 1}, ${spokenChord(latticeTriad(removed, origin), names)}`);
		if (path.length === 0) stop();
	}
</script>

<div class="screen">
	<div class="tonnetz">
		<div class="toolbar">
			<div class="key"><Select label="Key" items={KEYS} bind:value={keyValue} /></div>
		</div>

		<div class="transport">
			{#if path.length > 0}
				<span class="status" aria-live="polite">
					{bar === null
						? `${path.length} ${path.length === 1 ? 'chord' : 'chords'}`
						: `bar ${bar + 1} of ${path.length}`}
					· {bpm} bpm
				</span>
				{#if playing}
					<Button icon="i-bi-stop-fill" onclick={stop}>Stop</Button>
				{:else}
					<Button variant="primary" icon="i-bi-play-fill" onclick={play}>Play</Button>
				{/if}
			{/if}
		</div>

		<div class="main">
			<div class="lattice" bind:clientWidth={width}>
				{#if width > 0}
					<Lattice
						bind:this={lattice}
						bind:cursor
						label="Tonnetz lattice in {keyName(key)}"
						{columns}
						rows={6}
						{side}
						{origin}
						{names}
						key={scale}
						{path}
						lit={bar === null ? null : path[bar]}
						suggested={neighbors.map(({ triangle }) => triangle)}
						onpick={add} />
				{/if}
			</div>

			{#if noSound}
				<div class="notice" role="alert">
					<p class="notice-title"><span class="i-bi-volume-mute" aria-hidden="true"></span> No sound is coming out</p>
					<p>On an iPhone, flip the ringer switch on. On a computer, check that this tab is not muted.</p>
					<Button variant="primary" onclick={play}>Try again</Button>
				</div>
			{/if}

			{#if path.length === 0}
				<p class="first">
					Tap any triangle to start.<br />Its chord plays at once and becomes chord 1 of the loop.
				</p>
			{:else}
				<div class="row">
					<ol class="path" aria-label="Chords in the loop. Choose one to remove it.">
						{#each chords as triad, index (index)}
							<li>
								<Button
									aria-current={bar === index ? 'true' : undefined}
									aria-label="Chord {index + 1}, {spokenChord(triad, names)}. Remove"
									onclick={() => remove(index)}>
									<span class="number">{index + 1}</span>
									{writtenChord(triad, names)}
								</Button>
							</li>
						{/each}
					</ol>
					{#if outside.length > 0}
						<p class="outside">
							<span class="i-bi-exclamation-triangle" aria-hidden="true"></span>
							{chordName(last!)} is outside the key: {outside.map((pc) => names[pc]).join(', ')}
						</p>
						<Button onclick={() => remove(path.length - 1)}>Undo</Button>
					{/if}
				</div>
			{/if}

			{#if full}
				<div class="notice" role="status">
					<p class="notice-title">
						<span class="i-bi-exclamation-triangle" aria-hidden="true"></span> Eight chords is the limit for now
					</p>
					<p>Tap a chord in the row to remove it, then add another. Triangles still play when tapped.</p>
				</div>
			{/if}
		</div>

		<div class="code">
			<Panel title="Strudel code">
				<p class="muted">Each chord moved to the inversion nearest the last, so the loop stays in one register.</p>
				<pre><code
						>{#each highlight(code) as token, index (index)}{#if token.kind === 'plain'}{token.text}{:else}<span
									class={token.kind}>{token.text}</span
								>{/if}{/each}</code></pre>
			</Panel>
		</div>

		<aside class="side">
			{#if last}
				<Panel title="Next moves from {chordName(last)}">
					<p class="muted">Dashed on the lattice. Each keeps two notes.</p>
					<ul class="moves">
						{#each neighbors as { move, triangle, name, note } (move)}
							<li>
								<Button onclick={() => add(triangle)}>
									<span><strong>{name}</strong> · {MOVE_NAMES[move]}</span>
									<span class="muted">{note}</span>
								</Button>
							</li>
						{/each}
					</ul>
				</Panel>
			{/if}

			<Panel title="Backing">
				<div class="toggles">
					<Toggle bind:checked={backing.drums}>drums</Toggle>
					<Toggle bind:checked={backing.arp}>arp</Toggle>
					<Toggle bind:checked={backing.pad}>pad</Toggle>
				</div>
				<Slider label="tempo" bind:value={bpm} min={TEMPO_MIN} max={TEMPO_MAX} />
			</Panel>

			<Panel title="How to read it">
				<p>
					<strong>Three directions.</strong> Right is a fifth up. Up and to the right is a major third up. Down and to the
					right is a minor third up.
				</p>
				<p>
					<strong>Why neighbors are smooth.</strong> Triangles that share a side share two notes, so only one note moves.
				</p>
				<p>
					<strong>The three moves.</strong> Parallel swaps major and minor. Relative and leading tone each move one corner.
				</p>
			</Panel>
		</aside>

		<p class="keys muted">Arrows move to a neighbor · Enter adds it · Tap a chord in the row to remove it</p>
	</div>
</div>

<style>
	.screen {
		container-type: inline-size;
	}

	.tonnetz {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 22rem;
		grid-template-rows: auto auto 1fr auto;
		grid-template-areas: 'toolbar transport' 'main side' 'code side' 'keys keys';
		align-items: start;
		gap: var(--fc-space-4);
		color: var(--fc-fg);
		font: var(--fc-text-sm) / 1.4 var(--fc-font-ui);
	}

	.toolbar {
		grid-area: toolbar;
	}

	.transport {
		grid-area: transport;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: var(--fc-space-3);
	}

	.key {
		width: 10rem;
	}

	.status {
		color: var(--fc-muted);
		font-variant-numeric: tabular-nums;
	}

	.main,
	.side {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
		min-width: 0;
	}

	.main {
		grid-area: main;
	}

	.side {
		grid-area: side;
	}

	.lattice {
		overflow: hidden;
	}

	p {
		margin: 0;
	}

	.muted {
		color: var(--fc-muted);
		font-size: var(--fc-text-xs);
	}

	.first {
		color: var(--fc-muted);
		text-align: center;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2);
	}

	.path,
	.moves {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.path :global(.btn) {
		min-width: 4rem;
		height: var(--fc-control-touch);
	}

	.path :global(.btn[aria-current]) {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
	}

	.number {
		color: var(--fc-muted);
		font-size: var(--fc-text-xs);
	}

	.outside {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		margin-left: auto;
		padding: var(--fc-space-1) var(--fc-space-2);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
	}

	.moves {
		flex-direction: column;
	}

	.moves :global(.btn) {
		justify-content: space-between;
		width: 100%;
		height: var(--fc-control-touch);
		border-style: dashed;
		border-color: var(--fc-purple);
	}

	.toggles {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-4);
		margin-bottom: var(--fc-space-3);
	}

	.side p + p {
		margin-top: var(--fc-space-2);
	}

	.notice {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--fc-space-2);
		padding: var(--fc-space-3);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
	}

	.notice-title {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		font-weight: 600;
	}

	.code {
		grid-area: code;
	}

	pre {
		margin: var(--fc-space-2) 0 0;
		padding: var(--fc-space-2);
		overflow-x: auto;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		background: var(--fc-bg);
		font: var(--fc-text-xs) / 1.5 var(--fc-font-mono);
		white-space: pre-wrap;
		word-break: break-word;
	}

	.keys {
		grid-area: keys;
	}

	.comment {
		color: var(--fc-muted);
	}

	.string {
		color: var(--fc-green);
	}

	.note {
		color: var(--fc-cyan);
	}

	.number {
		color: var(--fc-pink);
	}

	.call {
		color: var(--fc-blue);
	}

	@container (width < 52rem) {
		.tonnetz {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: none;
			grid-template-areas: 'toolbar' 'main' 'side' 'code' 'transport';
		}

		.transport {
			position: sticky;
			bottom: 0;
			z-index: 1;
			justify-content: space-between;
			padding: var(--fc-space-2) 0;
			background: var(--fc-bg);
		}

		.keys {
			display: none;
		}
	}
</style>
