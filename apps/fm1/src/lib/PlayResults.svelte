<script lang="ts">
	import type { Counts, Mode, Verdict } from './play-check';

	type Props = { mode: Mode; counts: Counts; verdict: Verdict | undefined };

	let { mode, counts, verdict }: Props = $props();

	const WORDS: Record<Verdict, string> = {
		right: 'Right',
		early: 'Early',
		late: 'Late',
		missed: 'Missed',
		wrong: 'Wrong key',
		octave: 'Right key, wrong octave',
		ahead: 'Too early'
	};
	const COUNTED: { name: keyof Counts; label: string }[] = [
		{ name: 'right', label: 'Right' },
		{ name: 'early', label: 'Early' },
		{ name: 'late', label: 'Late' },
		{ name: 'missed', label: 'Missed' },
		{ name: 'wrong', label: 'Wrong keys' }
	];
	// In Wait for me the song waits, so no note is early, late or missed.
	const shown = $derived(
		mode === 'wait' ? COUNTED.filter(({ name }) => name === 'right' || name === 'wrong') : COUNTED
	);
</script>

<div class="results">
	<span class="verdict {verdict}">{verdict ? WORDS[verdict] : 'No notes yet'}</span>
	<ul aria-label="Your notes">
		{#each shown as { name, label } (name)}
			<li>{label} <strong>{counts[name]}</strong></li>
		{/each}
	</ul>
</div>

<style>
	.results,
	ul {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-1) var(--fc-space-4);
	}

	.results {
		justify-content: space-between;
		font-size: var(--fc-text-sm);
	}

	ul {
		margin: 0;
		padding: 0;
		color: var(--fc-muted);
		font-variant-numeric: tabular-nums;
		list-style: none;
	}

	strong {
		color: var(--fc-fg);
		font-weight: 500;
	}

	.verdict {
		font-weight: 600;
	}

	.right {
		color: var(--fc-green);
	}

	.early,
	.late,
	.octave,
	.ahead {
		color: var(--fc-yellow);
	}

	.missed,
	.wrong {
		color: var(--fc-red);
	}
</style>
