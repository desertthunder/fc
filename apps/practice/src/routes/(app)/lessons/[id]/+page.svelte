<script lang="ts">
	import { Button } from '@fc/ui';
	import { resolve } from '$app/paths';
	import LessonFigure from '#lib/components/LessonFigure.svelte';
	import LinkButton from '#lib/components/LinkButton.svelte';
	import {
		aboutMinutes,
		countDrills,
		drillMeta,
		formatScore,
		lessonInstruments,
		trackInstrument
	} from '#lib/describe.js';
	import { isFigure } from '#lib/figures.js';
	import { textParts } from '#lib/lesson-text.js';
	import { drillIds, findLesson } from '#lib/lessons/index.js';
	import { practice } from '#lib/practice.svelte.js';
	import { bestScore, lastTake, lessonProgress, scheduleDrills, unscheduleDrills } from '#lib/progress.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lesson = $derived(data.lesson);
	const ids = $derived(drillIds(lesson));
	const progress = $derived(lessonProgress(practice.data, ids));
	const onSchedule = $derived(ids.some((id) => id in practice.data.schedule));
	/** The first drill not played yet, which gets the main button. */
	const nextUp = $derived(lesson.drills.find((drill) => !lastTake(practice.data, drill.id))?.id ?? lesson.drills[0].id);

	const add = () => practice.update((saved) => scheduleDrills(saved, ids, practice.today));
	const remove = () => practice.update((saved) => unscheduleDrills(saved, ids));

	const status = (id: string) => {
		const best = bestScore(practice.data, id);
		if (best !== null) return `best ${formatScore(best)}`;
		return lastTake(practice.data, id) ? 'played' : 'new';
	};
</script>

<svelte:head>
	<title>{lesson.title}: practice</title>
	<meta name="description" content={lesson.summary} />
</svelte:head>

<main>
	<div class="head">
		<nav aria-label="Breadcrumb">
			<a href={resolve('/(app)/lessons')}>Lessons</a> / {data.track.title} / Lesson {data.number}
		</nav>
		<h1>{lesson.title}</h1>
		<div class="tags">
			{#each lessonInstruments(lesson) as instrument (instrument)}<span class="tag">{instrument}</span>{/each}
			<span class="meta">{countDrills(lesson.drills.length)}, {aboutMinutes(lesson.drills)}</span>
		</div>
	</div>

	<div class="body">
		<article>
			{#each lesson.sections as section (section.heading ?? '')}
				{#if section.heading}<h2>{section.heading}</h2>{/if}
				{#each section.blocks as block, i (i)}
					{#if isFigure(block)}
						<LessonFigure figure={block} instrument={trackInstrument(data.track.id)} />
					{:else}
						<p>
							{#each textParts(block.text) as part, p (p)}{#if 'lesson' in part}<a
										href={resolve('/(app)/lessons/[id]', { id: part.lesson })}>
										{findLesson(part.lesson)?.title}
									</a>{:else}{part.text}{/if}{/each}{#each block.cites ?? [] as cite (cite)}<sup>
									<a href="#source-{cite}" aria-label="Source {cite}">[{cite}]</a>
								</sup>{/each}
						</p>
					{/if}
				{/each}
			{/each}

			<section class="sources" aria-labelledby="sources">
				<h2 id="sources">Sources</h2>
				<ol>
					{#each lesson.sources as source, i (source.url)}
						<li id="source-{i + 1}">
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
							<a href={source.url} rel="external">{source.title}</a>{source.author ? `, ${source.author}` : ''}. {source.publisher}.
						</li>
					{/each}
				</ol>
			</section>
		</article>

		<aside>
			<div class="drills-head">
				<h2>Drills</h2>
				{#if practice.ready}<span class="meta">{progress.played} of {progress.total} played</span>{/if}
			</div>
			<ol class="drills">
				{#each lesson.drills as drill, i (drill.id)}
					{@const first = practice.ready ? drill.id === nextUp : i === 0}
					<li class:next={first}>
						<div class="row">
							<span class="meta">{i + 1}</span>
							<span class="title">{drill.title}</span>
						</div>
						<p>{drill.note}</p>
						<div class="row">
							<span class="meta grow">{drillMeta(drill)}{practice.ready ? ` · ${status(drill.id)}` : ''}</span>
							<LinkButton href={resolve(`/(app)/play?drill=${drill.id}`)} variant={first ? 'primary' : 'default'}>
								Start
							</LinkButton>
						</div>
					</li>
				{/each}
			</ol>
			{#if data.next}
				<p class="after">
					Next in {data.track.title}:
					<a href={resolve('/(app)/lessons/[id]', { id: data.next.id })}>{data.next.title}</a>
				</p>
			{/if}
			<div class="schedule">
				{#if practice.ready && onSchedule}
					<p>This lesson is on your schedule. Its drills show up under Today when they are due.</p>
					<Button onclick={remove}>Take off my schedule</Button>
				{:else}
					<p>Add this lesson and its drills show up under Today, spread over the week.</p>
					<Button onclick={add} disabled={!practice.ready}>Add to my schedule</Button>
				{/if}
			</div>
		</aside>
	</div>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-8);
		max-width: 67.5rem;
		margin: 0 auto;
		padding: var(--fc-space-8) var(--fc-space-8) var(--fc-space-16);
	}

	.head {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	nav {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	a {
		color: var(--fc-accent);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-3);
	}

	.tag {
		display: inline-flex;
		align-items: center;
		height: 1.25rem;
		padding: 0 0.375rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		font: var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.meta {
		font: var(--fc-text-sm) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.body {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--fc-space-8) 3.5rem;
	}

	article {
		flex: 999 1 32.5rem;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
	}

	article p {
		max-width: 62ch;
		margin: 0;
		font-size: 1.0625rem;
		line-height: 1.65;
	}

	article h2 {
		margin: var(--fc-space-4) 0 0;
		font-size: 1.25rem;
		font-weight: 500;
	}

	sup a {
		margin-left: 0.125rem;
		font: var(--fc-text-xs) var(--fc-font-mono);
		text-decoration: none;
	}

	.sources {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		margin-top: var(--fc-space-4);
		padding-top: var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
	}

	.sources h2 {
		margin: 0;
		font-size: 0.9375rem;
	}

	.sources ol {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		margin: 0;
		padding-left: 1.25rem;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.sources li:target {
		color: var(--fc-fg);
	}

	aside {
		flex: 1 1 21rem;
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	.drills-head,
	.row {
		display: flex;
		align-items: baseline;
		gap: var(--fc-space-3);
	}

	.drills-head h2 {
		flex: 1 1 auto;
		margin: 0;
		font-size: 1.0625rem;
		font-weight: 500;
	}

	.drills {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.drills li,
	.schedule {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		padding: 0.875rem var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.drills li.next {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
	}

	.title {
		flex: 1 1 auto;
		font-weight: 500;
	}

	.drills p,
	.schedule p {
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.row:last-child {
		align-items: center;
	}

	.grow {
		flex: 1 1 auto;
		font-size: var(--fc-text-xs);
	}

	.schedule {
		align-items: flex-start;
	}

	.after {
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	@media (max-width: 40rem) {
		main {
			padding-inline: var(--fc-space-4);
		}

		h1 {
			font-size: 2rem;
		}
	}
</style>
