<script lang="ts" module>
	/** The smallest side that keeps the circle inside each triangle 44 px across, the touch target on a phone. */
	const MIN_SIDE = 77;
	const ARROWS: Readonly<Record<string, Arrow>> = {
		ArrowUp: 'up',
		ArrowDown: 'down',
		ArrowLeft: 'left',
		ArrowRight: 'right'
	};
</script>

<script lang="ts">
	import {
		KEY_NAMES,
		latticePitchClass,
		type LatticeTriangle,
		latticeTriad,
		type NoteNames,
		triangleNodes
	} from '@fc/theory';
	import { tick } from 'svelte';
	import {
		type Arrow,
		arrowTarget,
		gridNodes,
		gridTriangles,
		moveAnnouncement,
		NO_CHORD_THAT_WAY,
		nodePosition,
		sameTriangle,
		spokenChord,
		triangleInGrid,
		triangleKey,
		writtenChord
	} from './lattice';

	type Props = {
		/** Names the lattice for screen readers. */
		label?: string;
		/** Nodes in each even row. Odd rows, set half a step right, hold one fewer. */
		columns?: number;
		rows?: number;
		/** Pitch class of the bottom left node. */
		origin?: number;
		/** How each pitch class is spelled. */
		names?: NoteNames;
		/** Distance between two nodes in pixels. Never drawn below 77, so every triangle stays a 44 px target. */
		side?: number;
		/** Pitch classes of the key. Notes and chords outside it are drawn quieter. Leave out for no key. */
		key?: readonly number[];
		/** The chords picked so far, in order. Each is numbered on the lattice. */
		path?: readonly LatticeTriangle[];
		/** The chord sounding now. Its triangle is filled and its notes ringed. */
		lit?: LatticeTriangle | null;
		/** Chords to try next, drawn dashed. */
		suggested?: readonly LatticeTriangle[];
		/** The chord that has the focus, and that arrow keys move from. */
		cursor?: LatticeTriangle | null;
		/** Called when a chord is tapped, or Enter or Space is pressed on it. */
		onpick?: (triangle: LatticeTriangle) => void;
		/** Called when an arrow key moves the cursor to a neighbor. */
		onmove?: (triangle: LatticeTriangle) => void;
	};

	let {
		label = 'Tonnetz lattice',
		columns = 10,
		rows = 6,
		origin = 0,
		names = KEY_NAMES,
		side = 86,
		key,
		path = [],
		lit = null,
		suggested = [],
		cursor = $bindable(null),
		onpick,
		onmove
	}: Props = $props();

	const id = $props.id();
	const grid = $derived({ columns, rows });
	const step = $derived(Math.max(MIN_SIDE, side));
	const radius = $derived(Math.round(step * 0.21));
	const pad = $derived(radius + 6);
	const width = $derived((columns - 1) * step + pad * 2);
	const height = $derived(((rows - 1) * step * Math.sqrt(3)) / 2 + pad * 2);
	const inKey = (pc: number) => !key || key.includes(pc);
	const at = (point: { q: number; r: number }) => {
		const { x, y } = nodePosition(grid, point);
		return { x: pad + x * step, y: pad + y * step };
	};

	const nodes = $derived(
		gridNodes(grid).map((point) => {
			const pc = latticePitchClass(point, origin);
			return { ...at(point), key: `${point.q},${point.r}`, name: names[pc], inKey: inKey(pc) };
		})
	);

	const litNodes = $derived(lit ? new Set(triangleNodes(lit).map(({ q, r }) => `${q},${r}`)) : new Set<string>());

	const edges = $derived(
		gridNodes(grid).flatMap((point) =>
			[
				{ q: point.q + 1, r: point.r },
				{ q: point.q, r: point.r + 1 },
				{ q: point.q - 1, r: point.r + 1 }
			]
				.filter((other) => nodes.some((node) => node.key === `${other.q},${other.r}`))
				.map((other) => ({ from: at(point), to: at(other) }))
		)
	);

	const triangles = $derived(
		gridTriangles(grid).map((triangle) => {
			const triad = latticeTriad(triangle, origin);
			const corners = triangleNodes(triangle).map(at);
			const centre = {
				x: corners.reduce((sum, corner) => sum + corner.x, 0) / 3,
				y: corners.reduce((sum, corner) => sum + corner.y, 0) / 3
			};
			const steps = path.flatMap((chord, index) => (sameTriangle(chord, triangle) ? [index + 1] : []));
			const state = {
				inKey: !!key && triad.pitchClasses.every(inKey),
				outOfKey: !triad.pitchClasses.every(inKey),
				lit: sameTriangle(lit, triangle),
				suggested: suggested.some((chord) => sameTriangle(chord, triangle))
			};
			return {
				triangle,
				key: triangleKey(triangle),
				points: corners.map(({ x, y }) => `${x},${y}`).join(' '),
				centre,
				written: writtenChord(triad, names),
				spoken: spokenChord(triad, names),
				steps,
				state,
				description: [
					state.inKey && 'In the key',
					state.outOfKey && key && 'Outside the key',
					steps.length > 0 && `Chord ${listSteps(steps)} of the path`,
					state.lit && 'Playing now',
					state.suggested && 'Suggested next'
				]
					.filter(Boolean)
					.join('. ')
			};
		})
	);

	/** Where the focus goes when the lattice is tabbed into and nothing has the cursor. */
	const home = $derived(
		[path.at(-1), lit, ...suggested].find((chord) => chord && triangleInGrid(grid, chord)) ??
			triangles[Math.floor(triangles.length / 2)]?.triangle ??
			null
	);
	const focusable = $derived(cursor && triangleInGrid(grid, cursor) ? cursor : home);

	let svg: SVGSVGElement | undefined = $state();
	let announcement = $state('');

	function listSteps(steps: number[]) {
		return steps.length === 1 ? `${steps[0]}` : `${steps.slice(0, -1).join(', ')} and ${steps.at(-1)}`;
	}

	/**
	 * Says something in the lattice's live region. A message the same as the last is still read, because a space
	 * that cannot be heard is added to every second one.
	 */
	export function announce(message: string) {
		announcement = announcement === message ? `${message}\u00a0` : message;
	}

	async function move(arrow: Arrow) {
		const from = focusable;
		if (!from) return;
		const to = arrowTarget(grid, from, arrow);
		if (!to) {
			announce(NO_CHORD_THAT_WAY);
			return;
		}
		cursor = to;
		announce(moveAnnouncement(from, to, names, origin));
		onmove?.(to);
		await tick();
		svg?.querySelector<SVGGElement>(`[data-chord="${triangleKey(to)}"]`)?.focus();
	}

	function onkeydown(event: KeyboardEvent) {
		const arrow = ARROWS[event.key];
		if (arrow) {
			event.preventDefault();
			void move(arrow);
		} else if ((event.key === 'Enter' || event.key === ' ') && focusable) {
			event.preventDefault();
			onpick?.(focusable);
		}
	}

	function pick(triangle: LatticeTriangle) {
		cursor = triangle;
		onpick?.(triangle);
	}
</script>

<div class="lattice">
	<svg
		bind:this={svg}
		role="group"
		aria-label={label}
		aria-describedby="{id}-help"
		viewBox="0 0 {width} {height}"
		{width}
		{height}>
		<g class="edges" aria-hidden="true">
			{#each edges as { from, to }, index (index)}
				<line x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
			{/each}
		</g>
		{#each triangles as chord (chord.key)}
			<g
				class="chord"
				class:in-key={chord.state.inKey}
				class:out-of-key={chord.state.outOfKey}
				class:in-path={chord.steps.length > 0}
				class:lit={chord.state.lit}
				class:suggested={chord.state.suggested}
				data-chord={chord.key}
				role="button"
				tabindex={sameTriangle(chord.triangle, focusable) ? 0 : -1}
				aria-label={chord.spoken}
				onclick={() => pick(chord.triangle)}
				{onkeydown}
				onfocus={() => (cursor = chord.triangle)}>
				{#if chord.description}<desc>{chord.description}</desc>{/if}
				<polygon class="shape" points={chord.points} />
				<text class="name" x={chord.centre.x} y={chord.centre.y} aria-hidden="true">{chord.written}</text>
				{#if chord.steps.length > 0}
					<text class="steps" x={chord.centre.x} y={chord.centre.y + (chord.triangle.up ? -16 : 16)} aria-hidden="true">
						{chord.steps.join(' ')}
					</text>
				{/if}
			</g>
		{/each}
		<g class="nodes" aria-hidden="true">
			{#each nodes as node (node.key)}
				<g class="node" class:quiet={!node.inKey} class:sounding={litNodes.has(node.key)}>
					{#if litNodes.has(node.key)}<circle class="ring" cx={node.x} cy={node.y} r={radius + 4} />{/if}
					<circle cx={node.x} cy={node.y} r={radius} />
					<text x={node.x} y={node.y}>{node.name}</text>
				</g>
			{/each}
		</g>
	</svg>
	<p id="{id}-help" class="hidden">Arrow keys move to a neighboring chord. Enter adds it.</p>
	<p class="hidden" role="status">{announcement}</p>
</div>

<style>
	.lattice {
		max-width: 100%;
		overflow: auto;
		font-family: var(--fc-font-ui);
	}

	svg {
		display: block;
	}

	.edges line {
		stroke: var(--fc-edge);
	}

	.chord {
		cursor: pointer;
		outline: none;
	}

	.shape {
		fill: transparent;
		stroke: none;
		transition:
			fill var(--fc-fast) var(--fc-ease),
			stroke var(--fc-fast) var(--fc-ease);
	}

	.in-key .shape {
		fill: var(--fc-raised);
	}

	.chord:hover .shape {
		fill: color-mix(in srgb, var(--fc-accent) 10%, transparent);
	}

	.in-path .shape {
		fill: color-mix(in srgb, var(--fc-accent) 16%, transparent);
		stroke: var(--fc-accent);
		stroke-width: 1.5;
	}

	.suggested .shape {
		stroke: var(--fc-purple);
		stroke-width: 2;
		stroke-dasharray: 5 4;
	}

	.lit .shape {
		fill: color-mix(in srgb, var(--fc-accent) 45%, transparent);
		stroke: var(--fc-accent);
		stroke-width: 2;
		stroke-dasharray: none;
	}

	.chord:focus-visible .shape {
		stroke: var(--fc-fg);
		stroke-width: 3;
		stroke-dasharray: none;
	}

	text {
		text-anchor: middle;
		dominant-baseline: central;
		pointer-events: none;
	}

	.name {
		fill: var(--fc-fg);
		font-size: var(--fc-text-sm);
		font-weight: 500;
	}

	.out-of-key .name {
		fill: var(--fc-muted);
		font-weight: 400;
	}

	.suggested .name {
		fill: var(--fc-purple);
		font-weight: 600;
	}

	.lit .name {
		font-weight: 600;
		fill: var(--fc-fg);
	}

	.steps {
		fill: var(--fc-fg);
		font-family: var(--fc-font-mono);
		font-size: var(--fc-text-xs);
	}

	.nodes {
		pointer-events: none;
	}

	.node circle {
		fill: var(--fc-bg);
		stroke: var(--fc-edge);
	}

	.node text {
		fill: var(--fc-fg);
		font-size: var(--fc-text-sm);
		font-weight: 600;
	}

	.node.quiet circle {
		stroke: var(--fc-line);
	}

	.node.quiet text {
		fill: var(--fc-muted);
		font-weight: 400;
	}

	.node .ring {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 1.5;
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

	@media (prefers-reduced-motion: reduce) {
		.shape {
			transition: none;
		}
	}
</style>
