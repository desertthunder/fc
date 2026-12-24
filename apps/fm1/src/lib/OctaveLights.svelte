<script lang="ts">
	import { writeOctave } from './next-line';

	type Props = { octave: number };

	let { octave }: Props = $props();
</script>

<div class="octave">
	<span class="button" class:lit={octave < 0} aria-hidden="true">OCT −</span>
	<span class="button" class:lit={octave > 0} aria-hidden="true">OCT +</span>
	<span class="now">Octave now: <strong>{writeOctave(octave)}</strong></span>
</div>

<style>
	.octave {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2);
	}

	.button {
		display: flex;
		align-items: center;
		gap: 6px;
		height: var(--fc-control);
		padding: 0 0.625rem;
		border: 1px solid var(--fc-line);
		border-radius: calc(var(--fc-control) / 2);
		font: 500 var(--fc-text-sm) var(--fc-font-ui);
	}

	.button::before {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--fc-line);
		content: '';
	}

	.lit {
		border-color: var(--fc-yellow);
	}

	.lit::before {
		background: var(--fc-yellow);
	}

	.now {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	strong {
		color: var(--fc-fg);
		font-weight: 500;
	}
</style>
