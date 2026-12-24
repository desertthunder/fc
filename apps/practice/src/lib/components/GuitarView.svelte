<!--
	@component
	What to play on a guitar: the tab, with the fretboard under it following the current note. A scale drill shows
	its whole position on the fretboard. A chord drill shows chord diagrams and the strumming in place of the tab,
	and the chord being played on the fretboard. A drill in another tuning names it above both.
-->
<script lang="ts">
	import type { Drill } from '@fc/drills';
	import type { Snippet } from 'svelte';
	import { type Tuning, TUNINGS } from '@fc/theory';
	import { Button, Fretboard, TabStrip, type TabView } from '@fc/ui';
	import {
		boardDots,
		boardHarmonics,
		boardRange,
		type GuitarPart,
		guitarTab,
		handText,
		openStrings,
		positionName,
		retuneText
	} from '../guitar';
	import { practice } from '../practice.svelte';
	import GuitarChords from './GuitarChords.svelte';

	type Props = {
		drill: Drill;
		part: GuitarPart;
		/** Defaults to standard tuning. */
		tuning?: Tuning;
		/** The index of the event being played, or of the first one while stopped. */
		current: number;
		/** Where the take has got to, in beats, or `null` when stopped. */
		beat: number | null;
		/** The title of the drill, read before the tab and the fretboard. */
		title: string;
		/** Open the tuner. */
		ontune: () => void;
		/** Shown between the tab and the fretboard: the transport, in reach of both. */
		children?: Snippet;
	};

	let { drill, part, tuning = TUNINGS.guitar, current, beat, title, ontune, children }: Props = $props();

	/** The picking-hand fingers, by the letters tab writes over fingerpicked notes. */
	const FINGERS = [
		['p', 'Thumb'],
		['i', 'Index'],
		['m', 'Middle'],
		['a', 'Ring']
	] as const;

	/** Below this width the fretboard shows only the frets around the hand. */
	const NARROW = 560;
	const retune = $derived(retuneText(tuning, drill.names));

	const settings = $derived(practice.data.settings.guitar);
	const single = $derived(drill.settings.type === 'tab' || drill.settings.type === 'scale');
	const tab = $derived(guitarTab(drill, part, { strokes: settings.strokes }));
	const strokes = $derived(settings.strokes && part.places.flat().some((place) => place.stroke));
	const fingers = $derived(part.places.flat().some((place) => place.pluck));
	let shown = $state<TabView>();
	let width = $state(0);

	const range = $derived(boardRange(part, width > 0 && width < NARROW));
	const dots = $derived(
		boardDots(drill, part, current, {
			label: (midi) => (settings.dotNames ? drill.names[midi % 12] : undefined),
			tuning
		})
	);
	const harmonics = $derived(
		boardHarmonics(drill, part, current, {
			label: (midi) => (settings.dotNames ? drill.names[midi % 12] : undefined),
			tuning
		})
	);
	const ringing = $derived(part.places.flat().some((place) => place.harmonic));
	const event = $derived(drill.events[current]);
	const chords = $derived(part.shapes.some(Boolean));
	const following = $derived(drill.events[current + 1]?.label);

	const barsText = $derived.by(() => {
		const total = tab.bars.length;
		if (!shown) return '';
		const first = shown.first + 1;
		const last = shown.first + shown.count;
		if (first === last) return `Bar ${first} of ${total}`;
		return last === first + 1 ? `Bars ${first} and ${last} of ${total}` : `Bars ${first} to ${last} of ${total}`;
	});
	const fretsText = $derived(
		part.lowest === part.highest ? `Fret ${part.lowest}` : `Frets ${part.lowest} to ${part.highest}`
	);
</script>

<div class="guitar" bind:clientWidth={width}>
	{#if retune}
		<section class="tuning" aria-label="Tuning">
			<div class="head">
				<span class="title">{tuning.name} tuning</span>
				<span class="strings">{openStrings(tuning, drill.names)}</span>
			</div>
			<p>{retune}.</p>
			<div><Button onclick={ontune}>Tune</Button></div>
		</section>
	{/if}

	{#if single}
		<section aria-label="Tab">
			<div class="head">
				<span class="title">{barsText}</span>
				<span class="aside">{tab.slots === 8 ? 'Eighth notes' : 'Sixteenth notes'}</span>
			</div>
			<TabStrip
				label="{title}. {fretsText}"
				bars={tab.bars}
				slots={tab.slots}
				{tuning}
				noteNames={settings.tabNames}
				spelling={drill.names}
				current={tab.positions[current]}
				staff={practice.data.settings.staffAboveTab}
				bind:shown />
			{#if strokes}
				<ul class="legend">
					<li>
						<svg aria-hidden="true" viewBox="0 0 14 14"><path d="M2 12 V2 H12 V12" /></svg>
						Downstroke
					</li>
					<li>
						<svg aria-hidden="true" viewBox="0 0 14 14"><path d="M2 2 L7 12 L12 2" /></svg>
						Upstroke
					</li>
				</ul>
			{/if}
			{#if fingers}
				<ul class="legend">
					{#each FINGERS as [letter, name] (letter)}
						<li><span class="letter" aria-hidden="true">{letter}</span> {name}</li>
					{/each}
				</ul>
			{/if}
		</section>
	{:else if chords}
		<GuitarChords {drill} {part} {current} {beat} />
	{/if}

	{@render children?.()}

	<section aria-label="Fretboard">
		<div class="head">
			<span class="title">{single ? positionName(part) : (event?.label ?? '')}</span>
			<span class="aside">{chords ? (following ? `Next: ${following}` : '') : handText(part, current)}</span>
		</div>
		<Fretboard
			label="{title} on the fretboard"
			strings={tuning.strings}
			from={range.from}
			to={range.to}
			{dots}
			{harmonics}
			names={drill.names}
			leftHanded={settings.leftHanded}
			fretWidth={width > 0 && width < NARROW ? 48 : 60} />
		<ul class="legend">
			<li>
				<svg aria-hidden="true" viewBox="0 0 20 20">
					<circle class="ring" cx="10" cy="10" r="9" /><circle class="next" cx="10" cy="10" r="6" />
				</svg>
				Next note
			</li>
			{#if ringing}
				<li>
					<svg aria-hidden="true" viewBox="0 0 20 20"><path class="harmonic" d="M10 2 L17 10 L10 18 L3 10 Z" /></svg>
					Harmonic, touched over the wire
				</li>
			{/if}
			{#if part.position}
				<li>
					<svg aria-hidden="true" viewBox="0 0 20 20"><rect class="root" x="3" y="3" width="14" height="14" /></svg>
					Root
				</li>
				<li>
					<svg aria-hidden="true" viewBox="0 0 20 20"><circle class="scale" cx="10" cy="10" r="7" /></svg>
					In this position
				</li>
			{:else if single}
				<li>
					<svg aria-hidden="true" viewBox="0 0 20 20"><circle class="quiet" cx="10" cy="10" r="7" /></svg>
					In this bar
				</li>
			{/if}
		</ul>
	</section>
</div>

<style>
	.guitar {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
		min-width: 0;
	}

	section {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		min-width: 0;
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--fc-space-1) var(--fc-space-3);
	}

	.title {
		font-weight: 600;
	}

	.strings {
		word-spacing: 0.2em;
	}

	.tuning p {
		margin: 0;
		color: var(--fc-muted);
	}

	.aside,
	.legend {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-1) var(--fc-space-6);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.legend li {
		display: inline-flex;
		align-items: center;
		gap: var(--fc-space-2);
	}

	.legend svg {
		width: 0.9rem;
		height: 0.9rem;
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 1.6;
	}

	.legend .letter {
		font-style: italic;
		font-weight: 600;
	}

	.legend .ring {
		stroke: var(--fc-blue);
		stroke-width: 1.5;
	}

	.legend .next {
		fill: var(--fc-blue);
		stroke: none;
	}

	.legend .root {
		fill: var(--fc-purple);
		stroke: none;
	}

	.legend .scale {
		stroke: var(--fc-fg);
		stroke-width: 1.5;
	}

	.legend .harmonic {
		stroke: var(--fc-cyan);
		stroke-width: 1.5;
	}

	.legend .quiet {
		fill: var(--fc-raised);
		stroke: var(--fc-edge);
		stroke-width: 1;
	}
</style>
