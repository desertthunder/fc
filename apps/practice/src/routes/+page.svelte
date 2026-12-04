<script lang="ts">
	import { FEEDBACK_ADDRESS, feedbackLink } from '#lib/feedback.js';
	import { RingMark } from '@fc/ui';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import TryADrill from '#lib/components/TryADrill.svelte';
	import { findDrill, LESSONS, TRACKS } from '#lib/lessons/index.js';
	import { loadPractice } from '#lib/progress-store.js';

	const drill = findDrill('melody-moves/sequence-down')!;
	const firstLesson = resolve('/(app)/lessons/[id]', { id: TRACKS[0].lessons[0].id });

	/**
	 * This page is for a first visit. Someone with saved progress goes straight to Today, unless they asked for
	 * this page by name with `?about`, which is where the app's own link to it points.
	 */
	onMount(() => {
		if (new URLSearchParams(location.search).has('about')) return;
		const saved = loadPractice();
		if (saved.takes.length || Object.keys(saved.schedule).length)
			void goto(resolve('/(app)/today'), { replaceState: true });
	});

	const steps = [
		{
			title: 'Pick one idea',
			text: 'A lesson is one concept, explained in a few paragraphs with its sources. Take the next one when the last feels easy.'
		},
		{
			title: 'Play it a little, daily',
			text: 'A lesson comes with three to six drills. I play a few of them a day, in short sittings, instead of one long session.'
		},
		{
			title: 'Get an honest score',
			text: 'On keys, each take is checked for right notes and for timing against the click. Or switch that off and just play along.'
		},
		{
			title: 'Let it come back',
			text: 'A drill I fumbled returns the next day. One I played cleanly waits longer. Old basics keep turning up before they fade.'
		}
	];

	const basics = [
		{
			title: 'Scales and modes',
			text: 'Major, the three minors, the modes, pentatonic and blues, in patterns rather than straight up and down.',
			tags: ['in thirds', '1-3-5-3 sequences', 'two octaves']
		},
		{
			title: 'Chords in a key',
			text: 'The seven chords of a key and their roman numerals, as triads or sevenths.',
			tags: ['up the scale', 'around the circle']
		},
		{
			title: 'Progressions',
			text: 'Common loops, voiced so each chord moves as little as possible from the last.',
			tags: ['I-V-vi-IV', 'ii-V-I', 'i-VI-III-VII']
		},
		{
			title: 'Rhythm',
			text: 'Patterns on the sixteenth-note grid and the first rudiments, hands on a pad and a foot on the pulse.',
			tags: ['tresillo', 'son clave', 'paradiddle']
		}
	];
</script>

<svelte:head>
	<title>practice: how I keep my basics in shape</title>
	<meta
		name="description"
		content="One idea at a time, a few short drills a day, and a schedule that brings back what you are about to forget. Free, with nothing to install." />
</svelte:head>

<header>
	<a class="brand" href={resolve('/')}>
		<span class="mark"><RingMark /></span>
		<span class="name">practice</span>
	</a>
	<a class="quiet" href={resolve('/(app)/lessons')}>Lessons</a>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
	<a class="quiet mono" href="https://functionalcomposer.dev">functionalcomposer.dev</a>
	<a class="action small" href={resolve('/(app)/today')}>Open today's drills</a>
</header>

<main>
	<section class="hero">
		<div class="pitch">
			<h1>How I keep my basics in shape</h1>
			<p class="lead">
				I'm Owais, and I make music as functional composer. This is how I structure my practice to stay up to date with
				my basics: one idea at a time, a few short drills a day, and a schedule that brings back whatever I'm about to
				forget.
			</p>
			<p class="sub">It's the same setup I use, and it's free for anyone. Nothing to install and no account.</p>
			<div class="actions">
				<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved above -->
				<a class="action" href={firstLesson}>Start with the first lesson</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
				<a class="action plain" href={resolve('/(app)/lessons')}>See all {LESSONS.length} lessons</a>
			</div>
		</div>
		<div class="try"><TryADrill {drill} /></div>
	</section>

	<section aria-labelledby="how">
		<div class="intro">
			<h2 id="how">How it works</h2>
			<p>Practice time is short, so it has to go to the right things. Every lesson runs the same four steps.</p>
		</div>
		<ol class="steps">
			{#each steps as step, i (step.title)}
				<li style:--tone="var(--fc-{['blue', 'sky', 'cyan', 'purple'][i]})">
					<span class="number" aria-hidden="true">{i + 1}</span>
					<h3>{step.title}</h3>
					<p>{step.text}</p>
				</li>
			{/each}
		</ol>
	</section>

	<section class="split" aria-labelledby="basics">
		<div class="intro">
			<h2 id="basics">The basics I mean</h2>
			<p>
				Four things I want under my hands without thinking. They come in two tracks, keys and drums, so you can follow
				one or both. Guitar and ukulele come next.
			</p>
		</div>
		<div class="list">
			{#each basics as basic (basic.title)}
				<div class="basic">
					<h3>{basic.title}</h3>
					<p>{basic.text}</p>
					<ul>
						{#each basic.tags as tag (tag)}<li>{tag}</li>{/each}
					</ul>
				</div>
			{/each}
		</div>
	</section>

	<section aria-labelledby="need">
		<h2 id="need">What you need</h2>
		<div class="facts">
			<div>
				<h3>Something to play</h3>
				<p>
					A MIDI keyboard is best. A computer keyboard or the on-screen keys work too, and a phone is fine for rhythm.
				</p>
			</div>
			<div>
				<h3>A browser</h3>
				<p>
					Your schedule and scores stay in this browser. You can export them to a file and import them somewhere else.
				</p>
			</div>
			<div>
				<h3>Nothing else</h3>
				<p>
					The lessons are public and the code is open source.
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
					<a href="https://github.com/desertthunder/fc">Read it on GitHub</a>.
				</p>
			</div>
		</div>
		<div class="closing">
			<p>The first lesson has four drills in A minor.</p>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved above -->
			<a class="action" href={firstLesson}>Start with the first lesson</a>
		</div>
	</section>
</main>

<footer>
	<!-- eslint-disable svelte/no-navigation-without-resolve -- other sites -->
	<span>Part of <a href="https://functionalcomposer.dev">functional composer</a></span>
	<a href="https://github.com/desertthunder/fc">GitHub</a>
	<span>Feedback: <a href={feedbackLink()}>{FEEDBACK_ADDRESS}</a></span>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
	<a href={resolve('/(app)/credits')}>Credits</a>
</footer>

<style>
	header,
	footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-6);
		padding: var(--fc-space-3) var(--fc-space-8);
	}

	header {
		border-bottom: 1px solid var(--fc-line);
	}

	footer {
		justify-content: space-between;
		max-width: 67.5rem;
		margin: 0 auto;
		padding-block: 1.25rem;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.brand {
		flex: 1 1 auto;
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		color: var(--fc-fg);
		text-decoration: none;
	}

	.mark {
		width: 1.75rem;
	}

	.name {
		font: 500 1.375rem / 1 var(--fc-font-title);
	}

	.quiet {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	.mono {
		font-family: var(--fc-font-mono);
	}

	a {
		color: var(--fc-accent);
	}

	.action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 2.75rem;
		padding: 0 1.25rem;
		border: 1px solid var(--fc-accent);
		border-radius: var(--fc-radius);
		background: var(--fc-accent);
		color: var(--fc-bg);
		font-weight: 500;
		text-decoration: none;
		transition: background-color var(--fc-fast) var(--fc-ease);
	}

	.action:hover {
		background: color-mix(in srgb, var(--fc-accent) 85%, var(--fc-fg));
	}

	.action.plain {
		border-color: var(--fc-edge);
		background: transparent;
		color: var(--fc-fg);
	}

	.action.plain:hover {
		background: var(--fc-raised);
	}

	.action.small {
		height: var(--fc-control);
		padding: 0 var(--fc-space-3);
		font-size: var(--fc-text-sm);
	}

	main {
		display: flex;
		flex-direction: column;
		gap: 5rem;
		padding: var(--fc-space-16) 0 4.5rem;
	}

	section {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		width: 100%;
		max-width: 67.5rem;
		margin: 0 auto;
		padding-inline: var(--fc-space-8);
	}

	.hero {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		gap: 2.5rem 3.5rem;
	}

	.pitch {
		flex: 999 1 28rem;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.try {
		flex: 1 1 25rem;
		min-width: 0;
	}

	h1 {
		margin: 0;
		font: 500 clamp(2.25rem, 5vw, 3.5rem) / 1.05 var(--fc-font-title);
	}

	h2 {
		margin: 0;
		font: 500 2rem / 1.1 var(--fc-font-title);
	}

	h3 {
		margin: 0;
		font-size: var(--fc-text-lg);
		font-weight: 500;
	}

	p {
		margin: 0;
	}

	.lead {
		max-width: 54ch;
		font-size: 1.1875rem;
		line-height: 1.55;
	}

	.sub,
	.intro p,
	.steps p,
	.basic p,
	.facts p {
		color: var(--fc-muted);
	}

	.sub {
		max-width: 54ch;
	}

	.intro p {
		max-width: 62ch;
		margin-top: var(--fc-space-2);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-3);
	}

	.steps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14.5rem, 1fr));
		gap: var(--fc-space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.steps li {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		padding: 1.25rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.number {
		margin-bottom: var(--fc-space-1);
		font: 500 2rem / 1 var(--fc-font-title);
		color: var(--tone);
	}

	.steps p,
	.basic p,
	.facts p {
		font-size: 0.9375rem;
	}

	.split {
		flex-direction: row;
		flex-wrap: wrap;
		gap: var(--fc-space-6) 3.5rem;
	}

	.split .intro {
		flex: 1 1 17.5rem;
	}

	.list {
		flex: 999 1 32.5rem;
		min-width: 0;
	}

	.basic {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		padding: 1.25rem 0;
		border-top: 1px solid var(--fc-line);
	}

	.basic ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
		margin: var(--fc-space-1) 0 0;
		padding: 0;
		list-style: none;
	}

	.basic li {
		padding: 0 0.375rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		font: var(--fc-text-xs) / 1.25rem var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 1.25rem 2.5rem;
	}

	.facts > div {
		flex: 1 1 15rem;
	}

	.facts h3 {
		margin-bottom: var(--fc-space-1);
		font-size: var(--fc-text-md);
	}

	.closing {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-3) 1.25rem;
		margin-top: var(--fc-space-3);
		padding: 1.25rem;
		border: 1px solid var(--fc-accent);
		border-radius: var(--fc-radius-lg);
		background: var(--fc-raised);
	}

	.closing p {
		flex: 1 1 20rem;
		font-size: 1.0625rem;
	}

	@media (max-width: 40rem) {
		header,
		footer,
		section {
			padding-inline: var(--fc-space-4);
		}

		header .mono {
			display: none;
		}

		main {
			gap: var(--fc-space-12);
			padding-top: var(--fc-space-8);
		}
	}
</style>
