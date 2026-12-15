<!--
	@component
	A find the note drill on the guitar: the question on beat 1 of each bar, and the place on the fretboard on beat 3,
	or once the bar is over when that switch is off. The strings the note is not on are dimmed.
-->
<script lang="ts">
	import type { Drill } from '@fc/drills';
	import type { Snippet } from 'svelte';
	import { TUNINGS } from '@fc/theory';
	import { Fretboard } from '@fc/ui';
	import { findAnnouncement, findDim, findDots, findMoment, findQuestion } from '../find';
	import { practice } from '../practice.svelte';

	type Props = {
		drill: Drill;
		/** Beats from the start of the drill, negative in the count-in, `null` while stopped. */
		beat: number | null;
		/** The title of the drill, read before the fretboard. */
		title: string;
		/** Shown between the question and the fretboard: the transport. */
		children?: Snippet;
	};

	let { drill, beat, title, children }: Props = $props();

	/** Below this width the fretboard draws narrower frets. */
	const NARROW = 560;
	const tuning = TUNINGS.guitar;

	const settings = $derived(practice.data.settings.guitar);
	const moment = $derived(findMoment(drill, beat, settings.showPlace));
	/** The question on screen: the one being asked, or the last one once the drill is over. */
	const index = $derived(moment.asking ?? moment.before ?? 0);
	const event = $derived(drill.events[index]);
	const question = $derived(findQuestion(drill, event));
	const dots = $derived(findDots(drill, moment, (midi) => (settings.dotNames ? drill.names[midi % 12] : undefined)));
	const dim = $derived(findDim(drill, moment));
	const strings = $derived(
		event.find?.from && event.find.from.string !== event.find.string
			? `Strings ${event.find.from.string} and ${event.find.string}`
			: `String ${event.find?.string}`
	);
	const announcement = $derived(beat === null ? '' : findAnnouncement(drill, moment));
	const beatText = $derived(
		beat === null || beat < 0 || moment.asking === null ? '' : `Beat ${Math.floor(beat % 4) + 1} of 4`
	);
	let width = $state(0);
</script>

<div class="find" bind:clientWidth={width}>
	<ol class="questions" aria-label="Notes to find">
		{#each drill.events as each, i (i)}
			{@const asked = findQuestion(drill, each)}
			<li
				class:done={beat !== null && i < index}
				class:now={i === index}
				aria-current={i === index ? 'step' : undefined}>
				<span class="name">{asked.name}</span>
				<span class="where">string {each.find?.string}</span>
			</li>
		{/each}
	</ol>

	<section class="ask" aria-label="Question">
		<div>
			<span class="small">{question.heading}</span>
			<span class="big">{question.name}</span>
			<span class="small">{question.where}</span>
		</div>
		<p>
			{settings.showPlace ? 'The place shows on beat 3. Play it then.' : 'The place shows when the bar ends.'}
		</p>
		<span class="beat">{beatText}</span>
	</section>
	<p class="hidden" aria-live="polite">{announcement}</p>

	{@render children?.()}

	<section aria-label="Fretboard">
		<span class="title">{strings}</span>
		<Fretboard
			label="{title} on the fretboard. {strings}"
			strings={tuning.strings}
			from={0}
			to={12}
			{dots}
			{dim}
			names={drill.names}
			leftHanded={settings.leftHanded}
			fretWidth={width > 0 && width < NARROW ? 48 : 60} />
		<ul class="legend">
			<li>
				<svg aria-hidden="true" viewBox="0 0 20 20">
					<circle class="ring" cx="10" cy="10" r="9" /><circle class="next" cx="10" cy="10" r="6" />
				</svg>
				This note
			</li>
			<li>
				<svg aria-hidden="true" viewBox="0 0 20 20"><circle class="quiet" cx="10" cy="10" r="7" /></svg>
				The note before
			</li>
			{#if drill.events.some((each) => each.find?.from)}
				<li>
					<svg aria-hidden="true" viewBox="0 0 20 20"><rect class="root" x="3" y="3" width="14" height="14" /></svg>
					Start from here
				</li>
			{/if}
		</ul>
	</section>
</div>

<style>
	.find {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
		min-width: 0;
	}

	.questions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.questions li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		min-width: 4rem;
		padding: var(--fc-space-2) var(--fc-space-3);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		transition:
			border-color var(--fc-fast) var(--fc-ease),
			background-color var(--fc-fast) var(--fc-ease);
	}

	.questions li.now {
		border-color: var(--fc-blue);
		background: var(--fc-raised);
	}

	.questions li.done .name {
		color: var(--fc-muted);
	}

	.questions .name {
		font-size: 1.25rem;
		font-weight: 600;
		white-space: nowrap;
	}

	.where,
	.small,
	.ask p,
	.beat,
	.legend {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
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

	.ask {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-4) var(--fc-space-8);
		padding: var(--fc-space-6);
	}

	.ask div {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
	}

	.big {
		font: 500 4rem / 1 var(--fc-font-title);
	}

	.ask p {
		flex: 1 1 16rem;
		margin: 0;
	}

	.title {
		font-weight: 600;
	}

	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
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
	}

	.legend .ring {
		stroke: var(--fc-blue);
		stroke-width: 1.5;
	}

	.legend .next {
		fill: var(--fc-blue);
	}

	.legend .root {
		fill: var(--fc-purple);
	}

	.legend .quiet {
		fill: var(--fc-raised);
		stroke: var(--fc-edge);
		stroke-width: 1;
	}

	@media (prefers-reduced-motion: reduce) {
		.questions li {
			transition: none;
		}
	}
</style>
