<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { tick } from 'svelte';
	import CardFace from '#lib/components/CardFace.svelte';
	import { pickSession, recordReview } from '#lib/card-progress.js';
	import {
		type CardSession,
		currentCard,
		gradeCard,
		movedToKnown,
		resultLine,
		sessionPool,
		sessionResult,
		sideLine,
		startSession
	} from '#lib/card-session.js';
	import { reviewedToday } from '#lib/card-topics.js';
	import { allCards } from '#lib/concepts/cards.js';
	import { findConcept, mainTag, tagName } from '#lib/concepts/index.js';
	import type { Card } from '#lib/concepts/types.js';
	import { practice } from '#lib/practice.svelte.js';
	import type { Grade, PracticeData } from '#lib/progress.js';

	/** How long a pressed grade shows its color before the card leaves, and when the next card takes its place. */
	const PRESS_MS = 140;
	const ADVANCE_MS = 260;

	/** What the session was started from, so Another 20 draws from the same cards. */
	let pool = $state<Card[]>([]);
	let session = $state<CardSession>(startSession([]));
	/** The queue index on screen. It trails `session.at` while a graded card leaves. */
	let shownAt = $state(0);
	let revealed = $state(false);
	let leaving = $state(false);
	/** True once End is pressed, so the end view shows the grades given so far. */
	let ended = $state(false);
	let started = $state(false);
	/** The data and time the session started from, to count what moved to Known. */
	let before: { data: PracticeData; now: number } = { data: practice.data, now: 0 };
	let ending = $state({ known: 0, today: 0 });
	let timers: ReturnType<typeof setTimeout>[] = [];

	let showButton = $state<HTMLButtonElement>();
	let answer = $state<HTMLElement>();
	let endHeading = $state<HTMLElement>();

	const instrument = $derived(practice.data.settings.instrument);
	const size = $derived(practice.data.settings.sessionSize);
	const card = $derived(session.queue[shownAt]);
	const pressed = $derived<Grade | undefined>(shownAt < session.at ? session.answers[shownAt]?.grade : undefined);
	const done = $derived(started && (ended || (shownAt >= session.queue.length && session.queue.length > 0)));
	const result = $derived(sessionResult(session));
	const concept = $derived(card && findConcept(card.concept));
	const conceptName = (id: string) => findConcept(id)?.title;

	const conceptHref = (each: Card) =>
		`${resolve('/(app)/concepts/[id]', { id: each.concept })}${each.instrument ? `?on=${each.instrument}` : ''}`;

	const clearTimers = () => {
		for (const timer of timers) clearTimeout(timer);
		timers = [];
	};

	const begin = async () => {
		clearTimers();
		const now = Date.now();
		before = { data: practice.data, now };
		session = startSession(pickSession(practice.data, pool, size, now));
		shownAt = 0;
		revealed = false;
		leaving = false;
		ended = false;
		started = true;
		await tick();
		showButton?.focus();
	};

	$effect(() => {
		if (!practice.ready || started) return;
		const concept = page.url.searchParams.get('concept');
		pool = sessionPool(
			allCards(),
			practice.data.settings.instrument,
			concept ? { concept } : { topics: practice.data.settings.cardTopics }
		);
		void begin();
	});

	$effect(() => clearTimers);

	const show = async () => {
		if (revealed || !card || done) return;
		revealed = true;
		await tick();
		answer?.focus();
	};

	const finish = async () => {
		clearTimers();
		const now = Date.now();
		ending = {
			known: movedToKnown(
				session.answers.map((each) => each.card),
				before,
				{ data: practice.data, now }
			),
			today: reviewedToday(practice.data, now)
		};
		shownAt = session.at;
		leaving = false;
		ended = true;
		await tick();
		endHeading?.focus();
	};

	/** Put the next card up once the graded one has left, or end after the last. */
	const advance = async () => {
		leaving = false;
		revealed = false;
		if (!currentCard(session)) return finish();
		shownAt = session.at;
		await tick();
		showButton?.focus();
	};

	const grade = (value: Grade) => {
		const graded = currentCard(session);
		if (!revealed || pressed || !graded || graded.id !== card?.id) return;
		practice.update((data) => recordReview(data, graded.id, value, Date.now()));
		session = gradeCard(session, value);
		timers.push(
			setTimeout(() => (leaving = true), PRESS_MS),
			setTimeout(() => void advance(), ADVANCE_MS)
		);
	};

	const end = () => {
		if (session.answers.length === 0) void goto(resolve('/(app)/cards'));
		else void finish();
	};

	/** A key that a focused button or link would act on itself is left to it, so nothing fires twice. */
	const onKey = (event: KeyboardEvent) => {
		if (!started || done || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
		const target = event.target as HTMLElement | null;
		if (target?.closest('input, textarea, select, [contenteditable]')) return;
		if (event.key === 'Escape') {
			event.preventDefault();
			end();
		} else if (event.key === ' ' && !revealed && !target?.closest('button, a')) {
			event.preventDefault();
			void show();
		} else if (revealed && (event.key === '1' || event.key === '2')) {
			event.preventDefault();
			grade(event.key === '1' ? 1 : 3);
		}
	};

	const pipState = (index: number): string => {
		const given = session.answers[index]?.grade;
		if (given === 3) return 'got';
		if (given === 1) return 'missed';
		return index === shownAt ? 'now' : '';
	};
</script>

<svelte:head>
	<title>Cards: practice</title>
	<meta name="description" content="A session of flash cards on music theory." />
</svelte:head>

<svelte:window onkeydown={onKey} />

<main>
	{#if !started}
		<!-- Nothing shows until saved data is read, so the first card is the one the session really starts with. -->
	{:else if session.queue.length === 0}
		<div class="empty">
			<h1>No cards to show</h1>
			<a class="action" href={resolve('/(app)/cards')}>Back to Cards</a>
		</div>
	{:else if done}
		<div class="end">
			<header>
				<h1 bind:this={endHeading} tabindex="-1">{result.got} of {result.got + result.missed}</h1>
				<p class="quiet">{resultLine(result)}</p>
				<div class="result" role="img" aria-label="{result.got} of {result.got + result.missed} got">
					<span style:width="{(100 * result.got) / Math.max(1, result.got + result.missed)}%"></span>
				</div>
			</header>
			<dl>
				<dt>Moved to Known</dt>
				<dd>{ending.known}</dd>
				<dt>Reviewed today</dt>
				<dd>{ending.today}</dd>
			</dl>
			{#if result.missedCards.length > 0}
				<section aria-labelledby="missed">
					<h2 id="missed">Missed</h2>
					<ul>
						{#each result.missedCards as each (each.id)}
							<li>
								<span class="question">{sideLine(each.front, conceptName)}</span>
								<span class="answer">{sideLine(each.back, conceptName)}</span>
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved in conceptHref -->
								<a href={conceptHref(each)}>{conceptName(each.concept)}</a>
							</li>
						{/each}
					</ul>
				</section>
			{/if}
			<div class="actions">
				<button type="button" class="action primary" onclick={begin}>Another {size}</button>
				<a class="action" href={resolve('/(app)/cards')}>Back to Cards</a>
			</div>
		</div>
	{:else if card}
		<div class="top">
			<div class="count">
				<h1 aria-live="polite">Card {shownAt + 1} of {session.queue.length}</h1>
				<button type="button" class="end-button" onclick={end}>End session<kbd>Esc</kbd></button>
			</div>
			<div class="pips" aria-hidden="true">
				{#each { length: session.queue.length }, i (i)}
					<span class="pip {pipState(i)}"></span>
				{/each}
			</div>
		</div>

		{#key shownAt}
			<article class:leaving>
				{#if concept}
					<p class="from">
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved in conceptHref -->
						<a href={conceptHref(card)}>{concept.title}</a> · {tagName(mainTag(concept))}
					</p>
				{/if}
				<CardFace side={card.front} {instrument} />
				{#if revealed}
					<div class="rule" aria-hidden="true"></div>
					<div class="back" bind:this={answer} tabindex="-1" aria-label="Answer" role="region">
						<CardFace side={card.back} {instrument} />
					</div>
				{/if}
			</article>
		{/key}

		<div class="buttons">
			{#if !revealed}
				<button type="button" class="big primary" bind:this={showButton} onclick={show}>
					Show answer<kbd>Space</kbd>
				</button>
			{:else}
				<div class="grades" role="group" aria-label="How did you do?">
					<button
						type="button"
						class="big grade missed"
						class:pressed={pressed === 1}
						disabled={pressed !== undefined}
						onclick={() => grade(1)}>
						<span class="i-bi-x-lg icon" aria-hidden="true"></span>Missed it<kbd>1</kbd>
					</button>
					<button
						type="button"
						class="big grade got"
						class:pressed={pressed === 3}
						disabled={pressed !== undefined}
						onclick={() => grade(3)}>
						<span class="i-bi-check-lg icon" aria-hidden="true"></span>Got it<kbd>2</kbd>
					</button>
				</div>
			{/if}
		</div>
	{/if}
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		width: 100%;
		max-width: 46rem;
		box-sizing: border-box;
		margin: 0 auto;
		padding: var(--fc-space-8) var(--fc-space-8) var(--fc-space-16);
	}

	.quiet {
		margin: 0;
		color: var(--fc-muted);
	}

	.top {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}

	.count {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--fc-space-4);
	}

	.count h1 {
		margin: 0;
		font-size: var(--fc-text-md);
		font-weight: 500;
	}

	.end-button {
		display: inline-flex;
		align-items: center;
		gap: var(--fc-space-2);
		min-height: var(--fc-control);
		padding: 0 var(--fc-space-2);
		border: 1px solid transparent;
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-muted);
		font: 500 var(--fc-text-sm) var(--fc-font-ui);
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			color var(--fc-fast) var(--fc-ease);
	}

	.end-button:hover {
		background: var(--fc-raised);
		color: var(--fc-fg);
	}

	kbd {
		padding: 0 0.3125rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius-sm);
		color: var(--fc-muted);
		font: 400 var(--fc-text-xs) / 1.5 var(--fc-font-ui);
	}

	.pips {
		display: flex;
		gap: 3px;
	}

	.pip {
		flex: 1 1 0;
		height: 4px;
		box-sizing: border-box;
		border: 1px solid transparent;
		border-radius: var(--fc-radius-sm);
		background: var(--fc-line);
		transition:
			background-color var(--fc-base) var(--fc-ease),
			border-color var(--fc-base) var(--fc-ease);
	}

	.pip.now {
		background: var(--fc-fg);
	}

	.pip.got {
		background: var(--fc-blue);
	}

	.pip.missed {
		border-color: var(--fc-pink);
		background: transparent;
	}

	article {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		min-height: 18.75rem;
		box-sizing: border-box;
		padding: 1.75rem var(--fc-space-8) var(--fc-space-8);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
		background: var(--fc-raised);
		animation: card-in var(--fc-base) var(--fc-ease) 60ms both;
	}

	article.leaving {
		animation: card-out 120ms cubic-bezier(0.4, 0, 1, 1) both;
	}

	.from {
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.rule {
		height: 1px;
		background: var(--fc-edge);
		transform-origin: left;
		animation: grow var(--fc-base) var(--fc-ease) both;
	}

	.back {
		outline: none;
		animation: arrive var(--fc-base) var(--fc-ease) 60ms both;
	}

	.buttons {
		display: flex;
		gap: var(--fc-space-3);
	}

	.grades {
		display: grid;
		flex: 1;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--fc-space-3);
	}

	.big {
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: center;
		gap: 0.625rem;
		height: 3rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: 500 var(--fc-text-md) var(--fc-font-ui);
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease),
			scale var(--fc-fast) var(--fc-ease);
	}

	.big:hover:not(:disabled) {
		background: var(--fc-raised);
	}

	.big:active:not(:disabled) {
		scale: 0.97;
	}

	.big.primary {
		border-color: var(--fc-accent);
		background: var(--fc-accent);
		color: var(--fc-bg);
		font-weight: 600;
	}

	.big.primary:hover {
		background: color-mix(in srgb, var(--fc-accent) 85%, var(--fc-fg));
	}

	.big.primary kbd {
		border-color: color-mix(in srgb, var(--fc-bg) 45%, transparent);
		color: var(--fc-bg);
	}

	.grade {
		animation: arrive var(--fc-base) var(--fc-ease) 60ms both;
	}

	.grade.got {
		animation-delay: 100ms;
	}

	.grade:disabled {
		cursor: default;
	}

	.missed .icon {
		color: var(--fc-pink);
	}

	.got .icon {
		color: var(--fc-green);
	}

	.missed.pressed {
		border-color: var(--fc-pink);
		background: color-mix(in srgb, var(--fc-pink) 20%, transparent);
	}

	.got.pressed {
		border-color: var(--fc-green);
		background: color-mix(in srgb, var(--fc-green) 22%, transparent);
	}

	.end,
	.empty {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-6);
		padding-top: var(--fc-space-4);
		animation: arrive var(--fc-base) var(--fc-ease) 180ms both;
	}

	.end header {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
	}

	.end h1,
	.empty h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
		outline: none;
	}

	.empty h1 {
		font-size: var(--fc-text-2xl);
	}

	.result {
		display: flex;
		height: 0.75rem;
		overflow: hidden;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius-sm);
	}

	.result span {
		background: var(--fc-blue);
		transform-origin: left;
		animation: grow var(--fc-slow) var(--fc-ease) 380ms both;
	}

	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: var(--fc-space-1) var(--fc-space-6);
		margin: 0;
		padding: 0.875rem var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	dt {
		color: var(--fc-muted);
	}

	dd {
		margin: 0;
		font-weight: 500;
	}

	h2 {
		margin: 0;
		padding-bottom: var(--fc-space-2);
		border-bottom: 1px solid var(--fc-edge);
		font-size: 1.0625rem;
		font-weight: 600;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
		gap: var(--fc-space-1) 1.25rem;
		align-items: baseline;
		padding: var(--fc-space-3) 0;
		border-bottom: 1px solid var(--fc-line);
	}

	.question {
		font-weight: 500;
	}

	.answer {
		color: var(--fc-muted);
	}

	li a {
		font-size: var(--fc-text-sm);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-3);
	}

	.action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 2.75rem;
		box-sizing: border-box;
		padding: 0 1.25rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: 500 var(--fc-text-md) var(--fc-font-ui);
		text-decoration: none;
		cursor: pointer;
		transition: background-color var(--fc-fast) var(--fc-ease);
	}

	.action:hover {
		background: var(--fc-raised);
	}

	.action.primary {
		border-color: var(--fc-accent);
		background: var(--fc-accent);
		color: var(--fc-bg);
		font-weight: 600;
	}

	.action.primary:hover {
		background: color-mix(in srgb, var(--fc-accent) 85%, var(--fc-fg));
	}

	@keyframes card-in {
		from {
			opacity: 0;
			translate: 1.25rem 0;
		}
	}

	@keyframes card-out {
		to {
			opacity: 0;
			translate: -1.25rem 0;
		}
	}

	@keyframes arrive {
		from {
			opacity: 0;
			translate: 0 4px;
		}
	}

	@keyframes grow {
		from {
			transform: scaleX(0);
		}
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}

	@keyframes fade-out {
		to {
			opacity: 0;
		}
	}

	@media (max-width: 45rem) {
		main {
			padding: 1.25rem var(--fc-space-4) 2.5rem;
		}

		article {
			min-height: 0;
			padding: 1.25rem var(--fc-space-4);
		}

		kbd {
			display: none;
		}

		.end-button {
			min-height: 2.75rem;
		}

		.big {
			height: 3.5rem;
		}

		li {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.end-button,
		.pip,
		.big,
		.action {
			transition: none;
		}

		.big:active:not(:disabled) {
			scale: 1;
		}

		article,
		.back,
		.grade,
		.end,
		.empty {
			animation: fade-in var(--fc-fast) linear both;
		}

		article.leaving {
			animation: fade-out 100ms linear both;
		}

		.rule,
		.result span {
			animation: none;
		}
	}
</style>
