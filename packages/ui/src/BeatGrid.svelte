<script lang="ts" module>
	/** One step of a bar. */
	export type BeatStep = {
		/** False for a rest. */
		hit: boolean;
		hand?: 'R' | 'L';
		/** Played louder than the strokes around it. */
		accent?: boolean;
		/** Grace notes just before the stroke, played by the other hand: one for a flam, two for a drag. */
		grace?: 'flam' | 'drag';
	};

	const COUNTS: Record<number, string[]> = { 4: ['', 'e', '&', 'a'], 3: ['', '&', 'a'], 2: ['', '&'], 1: [''] };
	const HAND = { R: 'right hand', L: 'left hand' };
</script>

<script lang="ts">
	type Props = {
		/** Names the grid for screen readers. */
		label?: string;
		/** The steps of one bar: 16 for sixteenth notes, 12 for triplets. */
		steps: readonly BeatStep[];
		/** Beats shown. Defaults to 4, a whole bar. */
		beats?: number;
		/** Beats in each group of the bar, such as `[3, 3]` in 6/8. A line sets each group after the first apart. */
		groups?: readonly number[];
		/** The number counted on the first beat shown. Set it when a bar is split over two rows. Defaults to 1. */
		firstBeat?: number;
		/** The step being played now. */
		current?: number | null;
		/** Steps where the foot taps. */
		foot?: readonly number[];
		/** Short text under a step, such as its timing in milliseconds. */
		notes?: Readonly<Record<number, string>>;
		/** The words counted between beats, after the number, such as `['e', 'and', 'a']`. Defaults to `e & a`, `& a` or `&` by the steps in a beat. */
		counts?: readonly string[];
	};

	let {
		label = 'One bar',
		steps,
		beats = 4,
		groups = [],
		firstBeat = 1,
		current = null,
		foot = [],
		notes = {},
		counts
	}: Props = $props();

	const perBeat = $derived(Math.max(1, Math.round(steps.length / beats)));
	/** The steps that start a group after the first. */
	const groupSteps = $derived(
		groups.slice(0, -1).reduce<number[]>((starts, group) => [...starts, (starts.at(-1) ?? 0) + group * perBeat], [])
	);
	const count = (index: number) =>
		index % perBeat === 0
			? String(Math.floor(index / perBeat) + firstBeat)
			: ((counts ? counts[(index % perBeat) - 1] : COUNTS[perBeat]?.[index % perBeat]) ?? '');
	const graceText = (step: BeatStep) => {
		if (!step.grace || !step.hand) return '';
		const other = step.hand === 'R' ? 'l' : 'r';
		return step.grace === 'drag' ? other + other : other;
	};
	const describe = (step: BeatStep, index: number) =>
		[
			`${count(index) || 'between'}`,
			step.hit ? (step.hand ? HAND[step.hand] : 'hit') : 'rest',
			step.accent && 'accent',
			step.grace,
			foot.includes(index) && 'foot',
			notes[index]
		]
			.filter(Boolean)
			.join(', ');
</script>

<ol class="grid" aria-label={label} style:--steps={steps.length}>
	{#each steps as step, index (index)}
		<li
			class={['step', step.hand === 'L' ? 'left' : step.hand === 'R' ? 'right' : 'either']}
			class:rest={!step.hit}
			class:accented={step.hit && step.accent}
			class:now={index === current}
			class:beat={index % perBeat === 0 && index > 0}
			class:group={groupSteps.includes(index)}
			aria-label={describe(step, index)}
			aria-current={index === current ? 'step' : undefined}>
			<span class="count" aria-hidden="true">{count(index)}</span>
			<span class="accent" aria-hidden="true">{step.accent ? '>' : ''}</span>
			<span class="cell" aria-hidden="true">
				{#if step.hit}
					<span class="stroke">
						{#if graceText(step)}<span class="grace">{graceText(step)}</span>{/if}{step.hand ?? '×'}
					</span>
				{/if}
			</span>
			<span class="note" aria-hidden="true">{notes[index] ?? ''}</span>
			<span class="foot" class:on={foot.includes(index)} aria-hidden="true"></span>
		</li>
	{/each}
</ol>

<style>
	.grid {
		display: flex;
		gap: var(--fc-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--fc-font-mono);
	}

	.step {
		--hand: var(--fc-fg);
		flex: 1 1 0;
		min-width: 0;
		display: grid;
		grid-template-rows: 1rem 0.75rem var(--fc-step-height, 3rem) 1rem 0.5rem;
		justify-items: center;
		align-items: center;
		gap: var(--fc-space-1);
	}

	/* A little air before each beat, so the bar reads in groups. */
	.beat {
		margin-left: var(--fc-space-2);
	}

	/* A group starts after a wider gap and a line, so 6/8 reads as two groups of three. */
	.group {
		margin-left: var(--fc-space-3);
		padding-left: var(--fc-space-2);
		border-left: 1px solid var(--fc-line);
	}

	.right {
		--hand: var(--fc-cyan);
	}

	.left {
		--hand: var(--fc-purple);
	}

	.count,
	.note {
		font-size: var(--fc-text-xs);
		line-height: 1;
		color: var(--fc-muted);
		white-space: nowrap;
	}

	.accent {
		font-size: var(--fc-text-xs);
		line-height: 1;
		color: var(--fc-fg);
	}

	.cell {
		display: flex;
		align-items: center;
		justify-content: center;
		align-self: stretch;
		justify-self: stretch;
		box-sizing: border-box;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		font-size: var(--fc-text-lg);
		font-weight: 500;
		line-height: 1;
		color: var(--hand);
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			color var(--fc-fast) var(--fc-ease);
	}

	/*
	 * The letter is centred on its capital, not on the line: the space a font leaves for descenders would
	 * otherwise push it up. Browsers without text-box trimming get a small nudge instead.
	 */
	.stroke {
		padding-top: 0.14em;
		white-space: nowrap;
	}

	@supports (text-box: trim-both cap alphabetic) {
		.stroke {
			padding-top: 0;
			text-box: trim-both cap alphabetic;
		}
	}

	.grace {
		font-size: 0.65em;
		opacity: 0.85;
	}

	.rest .cell {
		border-style: dashed;
		border-color: var(--fc-line);
	}

	/* The step being played is filled with its hand's colour. */
	.now .cell {
		border-color: var(--hand);
		background: var(--hand);
		color: var(--fc-bg);
	}

	.now.rest .cell {
		border-style: solid;
		border-color: var(--fc-edge);
		background: var(--fc-raised);
	}

	.foot {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
	}

	.foot.on {
		background: var(--fc-blue);
	}

	/* A timing note settles in under its step when the stroke is graded. */
	.note:not(:empty) {
		animation: note-in var(--fc-base) var(--fc-ease) both;
	}

	@keyframes note-in {
		from {
			opacity: 0;
			translate: 0 -0.25rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cell {
			transition: none;
		}

		.note:not(:empty) {
			animation: none;
		}
	}
</style>
