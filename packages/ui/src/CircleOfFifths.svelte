<script lang="ts" module>
	/** Room outside the rim for the marks that point at the picked key and its neighbors. */
	const RIM = 18;
	/** Each ring's inner edge as a share of the outer radius: major keys, relative minors, sharps or flats. */
	const RINGS = [0.66, 0.39, 0.18];
	/** One twelfth of a turn. */
	const SLICE = Math.PI / 6;
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import {
		CIRCLE_KEYS,
		circleIndex,
		circleNeighbors,
		circleStep,
		describeCircle,
		describeCircleKey,
		describePicked,
		writtenSignature
	} from './circle-of-fifths';
	import { keyLetters } from './staff-figure';

	type Props = {
		/** What the figure shows, read out before the circle's own description. */
		label?: string;
		/** The major key picked out, as written on the circle, such as "G" or "B♭". Leave out for none. */
		picked?: string;
		/** Lets a key be picked by a tap, or with the arrow keys and Enter. Without it the circle is a still picture. */
		interactive?: boolean;
		/** The widest the circle draws, in pixels. It shrinks to fit a narrower space. */
		size?: number;
		/** Called with the major key when one is picked. */
		onpick?: (major: string) => void;
	};

	let { label, picked = $bindable(), interactive = false, size = 320, onpick }: Props = $props();

	const id = $props.id();
	const center = $derived(size / 2);
	const outer = $derived(center - RIM);
	const radii = $derived([outer, ...RINGS.map((share) => outer * share)]);
	const pickedIndex = $derived(picked === undefined ? -1 : circleIndex(picked));
	const neighbors: number[] = $derived(pickedIndex < 0 ? [] : circleNeighbors(pickedIndex));

	/** The key that has the focus, and that the arrow keys move from. */
	let cursor = $state(-1);
	const focusable = $derived(cursor >= 0 ? cursor : Math.max(pickedIndex, 0));

	let svg: SVGSVGElement | undefined = $state();
	let announcement = $state('');

	const point = (radius: number, angle: number) => ({
		x: center + radius * Math.sin(angle),
		y: center - radius * Math.cos(angle)
	});
	const xy = ({ x, y }: { x: number; y: number }) => `${x.toFixed(1)} ${y.toFixed(1)}`;

	/** A ring's piece of one slice, between two radii. */
	const wedge = (index: number, from: number, to: number) => {
		const start = (index - 0.5) * SLICE;
		const end = (index + 0.5) * SLICE;
		return (
			`M${xy(point(from, start))} A${from} ${from} 0 0 1 ${xy(point(from, end))} ` +
			`L${xy(point(to, end))} A${to} ${to} 0 0 0 ${xy(point(to, start))} Z`
		);
	};

	/** The middle of a ring at a slice, where its text sits. */
	const middle = (index: number, ring: number) => point((radii[ring] + radii[ring + 1]) / 2, index * SLICE);

	const slices = $derived(
		CIRCLE_KEYS.map((entry, index) => ({
			entry,
			index,
			picked: index === pickedIndex,
			near: neighbors.includes(index),
			whole: wedge(index, radii[0], radii[3]),
			rings: [0, 1, 2].map((ring) => wedge(index, radii[ring], radii[ring + 1])),
			major: middle(index, 0),
			minor: middle(index, 1),
			signature: middle(index, 2)
		}))
	);

	/** A narrow triangle outside the rim that points in at the picked key. */
	const pointer = $derived.by(() => {
		if (pickedIndex < 0) return '';
		const angle = pickedIndex * SLICE;
		const tip = point(outer + 2, angle);
		const back = point(outer + RIM, angle);
		const half = { x: 6 * Math.cos(angle), y: 6 * Math.sin(angle) };
		return (
			`M${xy(tip)} L${xy({ x: back.x + half.x, y: back.y + half.y })} ` +
			`L${xy({ x: back.x - half.x, y: back.y - half.y })} Z`
		);
	});

	const dots = $derived(neighbors.map((index) => point(outer + RIM / 2, index * SLICE)));

	const facts = $derived.by(() => {
		if (pickedIndex < 0) return undefined;
		const entry = CIRCLE_KEYS[pickedIndex];
		const count = Math.abs(entry.key);
		const sign = entry.key > 0 ? 'sharp' : 'flat';
		return {
			name: `${entry.major} major`,
			signature:
				count === 0
					? 'No sharps or flats'
					: `${count} ${sign}${count === 1 ? '' : 's'}: ${keyLetters(entry.key)
							.map((letter) => letter + (entry.key > 0 ? '♯' : '♭'))
							.join(' ')}`,
			minor: `${entry.minor.slice(0, -1)} minor`,
			closest: neighbors.map((index) => CIRCLE_KEYS[index].major).join(' and ')
		};
	});

	const text = $derived([label, describeCircle(pickedIndex < 0 ? undefined : pickedIndex)].filter(Boolean).join('. '));

	/**
	 * Says something in the circle's live region. A message the same as the last is still read, because a space that
	 * cannot be heard is added to every second one.
	 */
	function announce(message: string) {
		announcement = announcement === message ? `${message}\u00a0` : message;
	}

	function pick(index: number) {
		cursor = index;
		picked = CIRCLE_KEYS[index].major;
		announce(describePicked(index));
		onpick?.(picked);
	}

	async function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			pick(focusable);
			return;
		}
		const to = circleStep(focusable, event.key);
		if (to === undefined) return;
		event.preventDefault();
		cursor = to;
		await tick();
		svg?.querySelector<SVGGElement>(`[data-key="${to}"]`)?.focus();
	}
</script>

<div class="circle-of-fifths">
	<svg
		bind:this={svg}
		role={interactive ? 'group' : 'img'}
		aria-label={interactive ? (label ?? 'Circle of fifths') : text}
		aria-describedby={interactive ? `${id}-help` : undefined}
		viewBox="0 0 {size} {size}"
		width={size}
		height={size}>
		{#each slices as slice (slice.index)}
			{#if interactive}
				<g
					class="slice"
					class:picked={slice.picked}
					class:near={slice.near}
					data-key={slice.index}
					role="button"
					tabindex={slice.index === focusable ? 0 : -1}
					aria-pressed={slice.picked}
					aria-label={describeCircleKey(slice.entry)}
					onclick={() => pick(slice.index)}
					{onkeydown}
					onfocus={() => (cursor = slice.index)}>
					{@render drawn(slice)}
				</g>
			{:else}
				<g class="slice" class:picked={slice.picked} class:near={slice.near} aria-hidden="true">
					{@render drawn(slice)}
				</g>
			{/if}
		{/each}
		{#if pickedIndex >= 0}
			<path class="outline" d={slices[pickedIndex].whole} aria-hidden="true" />
			<path class="pointer" d={pointer} aria-hidden="true" />
		{/if}
		{#each dots as dot, i (i)}
			<circle class="dot" cx={dot.x} cy={dot.y} r="4" aria-hidden="true" />
		{/each}
	</svg>
	{#if facts}
		<div class="facts" aria-hidden={!interactive}>
			<p class="name"><span class="pointer-key" aria-hidden="true"></span>{facts.name}</p>
			<p>{facts.signature}</p>
			<p>Relative minor: {facts.minor}</p>
			<p><span class="dot-key" aria-hidden="true"></span>Closest keys: {facts.closest}</p>
		</div>
	{/if}
	{#if interactive}
		<p id="{id}-help" class="hidden">Arrow keys move around the circle. Enter picks a key.</p>
		<p class="hidden" role="status">{announcement}</p>
	{/if}
</div>

{#snippet drawn(slice: (typeof slices)[number])}
	<path class="ring major" d={slice.rings[0]} />
	<path class="ring minor" d={slice.rings[1]} />
	<path class="ring signature" d={slice.rings[2]} />
	<path class="focus" d={slice.whole} />
	<text class="major" x={slice.major.x} y={slice.major.y}>{slice.entry.major}</text>
	<text class="minor" x={slice.minor.x} y={slice.minor.y}>{slice.entry.minor}</text>
	<text class="signature" x={slice.signature.x} y={slice.signature.y}>{writtenSignature(slice.entry.key)}</text>
{/snippet}

<style>
	.circle-of-fifths {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-4) var(--fc-space-8);
		font-family: var(--fc-font-ui);
	}

	svg {
		display: block;
		flex: 0 1 auto;
		max-width: 100%;
		height: auto;
	}

	.ring {
		fill: var(--fc-bg);
		stroke: var(--fc-edge);
		transition: fill var(--fc-fast) var(--fc-ease);
	}

	.ring.signature {
		stroke: var(--fc-line);
	}

	.near .ring.major {
		fill: var(--fc-raised);
	}

	.picked .ring.major {
		fill: var(--fc-purple);
	}

	.picked .ring.minor {
		fill: var(--fc-raised);
	}

	.focus {
		fill: none;
		stroke: none;
	}

	[role='button'] {
		cursor: pointer;
		outline: none;
	}

	[role='button']:hover:not(.picked) .ring.major {
		fill: color-mix(in srgb, var(--fc-accent) 16%, var(--fc-bg));
	}

	[role='button']:focus-visible .focus {
		stroke: var(--fc-accent);
		stroke-width: 3;
	}

	.outline {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 2.5;
		pointer-events: none;
	}

	.pointer {
		fill: var(--fc-fg);
	}

	.dot {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 2;
	}

	text {
		text-anchor: middle;
		dominant-baseline: central;
		pointer-events: none;
	}

	text.major {
		fill: var(--fc-fg);
		font-size: 17px;
		font-weight: 500;
	}

	.picked text.major {
		fill: var(--fc-bg);
		font-weight: 700;
	}

	text.minor {
		fill: var(--fc-muted);
		font-size: 13px;
	}

	.picked text.minor {
		fill: var(--fc-fg);
	}

	text.signature {
		fill: var(--fc-muted);
		font-size: 11px;
	}

	.facts {
		flex: 1 1 10rem;
		font-size: var(--fc-text-sm);
		line-height: 1.6;
		color: var(--fc-muted);
	}

	.facts p {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		margin: 0;
	}

	.facts .name {
		color: var(--fc-fg);
		font-size: var(--fc-text-lg);
		font-weight: 600;
	}

	.pointer-key {
		width: 0;
		height: 0;
		border-top: 0.375rem solid transparent;
		border-bottom: 0.375rem solid transparent;
		border-left: 0.625rem solid var(--fc-fg);
	}

	.dot-key {
		width: 0.5rem;
		height: 0.5rem;
		border: 2px solid var(--fc-fg);
		border-radius: 50%;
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
		.ring {
			transition: none;
		}
	}
</style>
