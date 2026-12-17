<script lang="ts">
	import { buildEarDrill, checkEarAnswer, EAR_QUESTIONS, type EarDrillSettings, earScore } from '@fc/drills';
	import { Button } from '@fc/ui';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { engine, loadPiano } from '#lib/audio.js';
	import SaveButton from '#lib/components/SaveButton.svelte';
	import { answerForKey, earPrompt, earRange } from '#lib/ear.js';
	import { type ExamplePlayback, planEar, startExample } from '#lib/examples.js';
	import type { Concept } from '#lib/concepts/types.js';
	import type { LessonDrill } from '#lib/concepts/content.js';
	import { practice } from '#lib/practice.svelte.js';
	import { recordTake } from '#lib/progress.js';

	type Props = { drill: LessonDrill; concept: Concept };

	let { drill, concept }: Props = $props();

	// The page remounts this component for each drill, so its settings are fixed for its whole life.
	// svelte-ignore state_referenced_locally
	const settings = drill.settings as EarDrillSettings;
	const prompt = earPrompt(settings);

	let built = $state(buildEarDrill(settings));
	/** The question asked, from 0. Equal to `EAR_QUESTIONS` once the drill is over. */
	let at = $state(0);
	/** The answer picked for each question so far. */
	let picks = $state<string[]>([]);
	let noAudio = $state(false);
	/** False until a click or key press lets the page make sound. */
	let heard = $state(false);

	const question = $derived(built.questions[at]);
	const picked = $derived<string | undefined>(picks[at]);
	const result = $derived(question && picked !== undefined ? checkEarAnswer(question, picked) : undefined);
	const results = $derived(picks.map((pick, i) => checkEarAnswer(built.questions[i], pick)));
	const right = $derived(results.filter((one) => one.right).length);
	const over = $derived(at >= EAR_QUESTIONS);

	/** Piano on keys and pad, guitar on guitar, as the instrument switch is set. */
	const instrument = $derived(practice.data.settings.instrument);

	let playback: ExamplePlayback | null = null;

	/** Play the question, cutting off anything still ringing. Call it from a click or key press the first time. */
	const play = () => {
		if (!question) return;
		playback?.stop();
		playback = startExample(engine, planEar(question.sounds, instrument));
		noAudio = !playback;
		heard = true;
	};

	const answer = (id: string) => {
		if (!question || picked !== undefined) return;
		picks = [...picks, id];
		play();
		if (picks.length === EAR_QUESTIONS) {
			practice.update((data) =>
				recordTake(data, { drillId: drill.id, instrument, bpm: 0, time: Date.now(), score: earScore(results) })
			);
		}
	};

	const next = () => {
		if (picked === undefined) return;
		at += 1;
		if (at < EAR_QUESTIONS) play();
		else playback?.stop();
	};

	const again = () => {
		built = buildEarDrill(settings);
		picks = [];
		at = 0;
		play();
	};

	/** A key that a focused button or link would act on itself is left to it, so nothing fires twice. */
	const onKey = (event: KeyboardEvent) => {
		if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
		const target = event.target as HTMLElement | null;
		if (target?.closest('input, textarea, select, [contenteditable]')) return;
		const onControl = !!target?.closest('button, a');
		if (event.key === ' ' && !onControl) {
			event.preventDefault();
			if (!over) play();
		} else if (event.key === 'Enter' && !onControl) {
			if (over) return;
			event.preventDefault();
			if (picked === undefined) play();
			else next();
		} else if (!over) {
			const id = answerForKey(event.key, built.choices);
			if (id === undefined) return;
			if (!heard) play();
			answer(id);
		}
	};

	/** Browsers allow sound only after a click or key press, so the first question waits for one. */
	const onFirst = () => {
		if (!heard && !over && engine.unlock()) play();
	};

	onMount(() => {
		if (instrument !== 'guitar' && instrument !== 'ukulele') {
			const [from, to] = earRange(built);
			void loadPiano(from, to, resolve('/'));
		}
		if (engine.ready) play();
		return () => playback?.stop();
	});

	const stepLabel = (index: number) => {
		const done = results[index];
		if (done) return `Question ${index + 1}, ${done.right ? 'right' : 'wrong'}`;
		return `Question ${index + 1}${index === at ? ', this one' : ''}`;
	};
</script>

<svelte:window onkeydown={onKey} onpointerdowncapture={onFirst} onkeydowncapture={onFirst} />

<main>
	<div class="intro">
		<p class="from">
			By ear, from
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is resolved; only the search is added -->
			<a href={`${resolve('/(app)/concepts/[id]', { id: concept.id })}?on=${instrument}`}>{concept.title}</a>
		</p>
		<h1>{drill.title}</h1>
	</div>

	<div class="progress">
		<span>{over ? 'Done' : `Question ${at + 1} of ${EAR_QUESTIONS}`}</span>
		<ol aria-label="Questions">
			{#each { length: EAR_QUESTIONS }, i (i)}
				{@const done = results[i]}
				<li class:now={i === at} class:done={!!done} aria-label={stepLabel(i)}>
					{#if done?.right}
						<span class="i-bi-check-lg" aria-hidden="true"></span>
					{:else if done}
						<span class="i-bi-x-lg" aria-hidden="true"></span>
					{:else}
						<span aria-hidden="true">{i + 1}</span>
					{/if}
				</li>
			{/each}
		</ol>
		{#if !over}<span class="quiet">{right} right so far</span>{/if}
	</div>

	{#if over}
		<section class="score" aria-labelledby="score">
			<h2 id="score">Score</h2>
			<p class="value" role="status">{right} of {EAR_QUESTIONS}</p>
			<div class="buttons">
				<SaveButton drillId={drill.id} />
				<Button variant="primary" icon="i-bi-arrow-repeat" onclick={again}>Again</Button>
			</div>
		</section>
	{:else}
		<div class="listen">
			<Button icon="i-bi-play-fill" onclick={play}>{heard ? 'Play again' : 'Play'}</Button>
			<kbd>Space</kbd>
			<span class="quiet">{heard ? prompt : 'Click or press any key to hear the first question.'}</span>
		</div>
		{#if noAudio}
			<p class="warning" role="alert">This browser cannot play sound, so the questions cannot be heard.</p>
		{/if}

		<div class="answers" role="group" aria-label="Answers">
			{#each built.choices as choice, i (choice.id)}
				{@const isRight = picked !== undefined && choice.id === question.answer}
				{@const isWrongPick = picked === choice.id && !isRight}
				<button
					type="button"
					class="answer"
					class:right={isRight}
					class:wrong={isWrongPick}
					disabled={picked !== undefined}
					onclick={() => answer(choice.id)}>
					<kbd>{i + 1}</kbd>
					<span class="label">{choice.label}</span>
					{#if isRight}
						<span class="mark right-mark"><span class="i-bi-check-lg" aria-hidden="true"></span>Right answer</span>
					{:else if isWrongPick}
						<span class="mark"><span class="i-bi-x-lg" aria-hidden="true"></span>Your answer</span>
					{/if}
				</button>
			{/each}
		</div>

		<div class="result">
			<p role="status">{result?.text ?? ''}</p>
			{#if result}
				<Button variant="primary" onclick={next}>Next</Button>
				<kbd>Enter</kbd>
			{/if}
		</div>
	{/if}
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-6);
		box-sizing: border-box;
		width: 100%;
		max-width: 47.5rem;
		margin: 0 auto;
		padding: var(--fc-space-8) var(--fc-space-8) var(--fc-space-16);
	}

	.intro {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
	}

	h1 {
		margin: 0;
		font: 500 2.125rem / 1.1 var(--fc-font-title);
	}

	h2 {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 500;
	}

	p {
		margin: 0;
	}

	a {
		color: var(--fc-accent);
	}

	.from,
	.quiet {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	.progress {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-3) var(--fc-space-6);
		font-size: var(--fc-text-sm);
	}

	ol {
		display: flex;
		gap: var(--fc-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.75rem;
		height: 1.75rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		color: var(--fc-muted);
		font-size: var(--fc-text-xs);
	}

	li.done {
		border-color: var(--fc-edge);
		color: var(--fc-fg);
	}

	li.now {
		border-color: var(--fc-accent);
		color: var(--fc-fg);
	}

	.listen,
	.result,
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-3) var(--fc-space-4);
	}

	.listen {
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
	}

	.answers {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
	}

	.answer {
		display: flex;
		align-items: center;
		gap: var(--fc-space-3);
		min-height: 3.25rem;
		padding: var(--fc-space-2) var(--fc-space-4);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: 500 var(--fc-text-md) var(--fc-font-ui);
		text-align: left;
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease);
	}

	.answer:hover:not(:disabled) {
		background: var(--fc-raised);
	}

	.answer:focus-visible {
		outline: 2px solid var(--fc-accent);
		outline-offset: 2px;
	}

	.answer:disabled {
		cursor: default;
	}

	.answer.right {
		border-color: var(--fc-green);
		background: var(--fc-raised);
	}

	.label {
		flex-grow: 1;
	}

	.mark {
		display: inline-flex;
		align-items: center;
		gap: var(--fc-space-2);
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	.right-mark {
		color: var(--fc-green);
	}

	.result {
		min-height: 3.5rem;
		padding-top: var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
	}

	.result p {
		flex-grow: 1;
		font-size: var(--fc-text-md);
	}

	kbd {
		padding: 0 0.375rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius-sm);
		color: var(--fc-muted);
		font: var(--fc-text-xs) / 1.6 var(--fc-font-ui);
	}

	.score {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
	}

	.score .value {
		font: 500 var(--fc-text-2xl) / 1 var(--fc-font-title);
	}

	.warning {
		color: var(--fc-yellow);
		font-size: var(--fc-text-sm);
	}

	@media (max-width: 40rem) {
		main {
			padding: var(--fc-space-6) var(--fc-space-4) var(--fc-space-12);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.answer {
			transition: none;
		}
	}
</style>
