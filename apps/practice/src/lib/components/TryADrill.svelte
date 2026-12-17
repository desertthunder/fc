<script lang="ts">
	import { buildDrill } from '@fc/drills';
	import { listenToKeyboard } from '@fc/input';
	import { PianoKeys } from '@fc/ui';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { engine, loadPiano } from '#lib/audio.js';
	import { drillMeta } from '#lib/describe.js';
	import type { LessonDrill } from '#lib/concepts/content.js';

	type Props = {
		drill: LessonDrill;
		/** How many notes of the drill to show. Defaults to the first bar. */
		notes?: number;
	};

	let { drill, notes = 4 }: Props = $props();

	const phrase = $derived(buildDrill(drill.settings).events.slice(0, notes));
	/** Which note of the phrase to play next. It goes round again after the last. */
	let step = $state(0);
	let held = $state<number[]>([]);
	const next = $derived(phrase[step % phrase.length].midi[0]);

	/** The keys shown: from the C at or below the lowest note to a little above the highest. */
	const from = $derived(Math.floor(Math.min(...phrase.map((event) => event.midi[0])) / 12) * 12);
	const to = $derived(Math.max(...phrase.map((event) => event.midi[0])) + 1);

	const press = (midi: number) => {
		// A press is a user gesture, which is when browsers allow sound to start.
		engine.unlock();
		engine.tone(midi, { duration: 0.9 });
		if (!held.includes(midi)) held = [...held, midi];
		if (midi % 12 === next % 12) step += 1;
	};
	const release = (midi: number) => (held = held.filter((note) => note !== midi));

	let figure = $state<HTMLElement>();

	// On a narrow screen the keyboard scrolls sideways, so keep the next key in the middle of what is showing.
	// Only the keyboard is scrolled, never the page.
	$effect(() => {
		const piano = figure?.querySelector<HTMLElement>('.piano');
		const key = piano?.querySelector<HTMLElement>(`[data-midi="${next}"]`);
		if (!piano || !key || piano.scrollWidth <= piano.clientWidth) return;
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		piano.scrollTo({ left: key.offsetLeft - piano.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
	});

	onMount(() => {
		void loadPiano(from, to, resolve('/'));
		return listenToKeyboard({
			base: from,
			tap: false,
			onNote: (note) => (note.type === 'on' ? press(note.midi) : release(note.midi))
		});
	});
</script>

<figure bind:this={figure}>
	<div class="head">
		<span class="title">{drill.title}</span>
		<span class="meta">{drillMeta(drill)}</span>
	</div>
	<ol aria-label="The first bar">
		{#each phrase as event, i (i)}
			<li class:now={i === step % phrase.length} aria-current={i === step % phrase.length ? 'step' : undefined}>
				<span class="note">{event.label}</span>
				<span class="degree">{event.detail}</span>
			</li>
		{/each}
	</ol>
	<PianoKeys
		label="Try the drill"
		{from}
		{to}
		marks={{ [next]: 'next' }}
		labels={{ [next]: phrase[step % phrase.length].label }}
		pressed={held}
		onpress={press}
		onrelease={release} />
	<figcaption>
		A drill, as it looks while you play. The blue key is next: click or tap it, or use the home row of your keyboard,
		where A is the lowest C. The piano is the Salamander Grand Piano by Alexander Holm.
	</figcaption>
</figure>

<style>
	figure {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		min-width: 0;
		margin: 0;
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
		background: var(--fc-raised);
		--fc-key-height: 9.5rem;
	}

	.head {
		display: flex;
		align-items: baseline;
		gap: var(--fc-space-3);
	}

	.title {
		flex: 1 1 auto;
		font-size: 0.9375rem;
		font-weight: 500;
	}

	.meta,
	.degree {
		font: var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	ol {
		display: flex;
		gap: 0.375rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		flex: 1 1 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.125rem;
		padding: var(--fc-space-2) 0;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		color: var(--fc-muted);
		transition:
			border-color var(--fc-fast) var(--fc-ease),
			background-color var(--fc-fast) var(--fc-ease),
			color var(--fc-fast) var(--fc-ease);
	}

	li.now {
		border-color: var(--fc-accent);
		background: var(--fc-bg);
		color: var(--fc-fg);
	}

	.note {
		font-size: 1.375rem;
		font-weight: 500;
		line-height: 1.1;
	}

	figcaption {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	@media (pointer: coarse) {
		figure {
			--fc-key-width: 2.75rem;
		}
	}
</style>
