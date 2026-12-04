<script lang="ts">
	import { resolve } from '$app/paths';
	import { lessonInstruments } from '#lib/describe.js';
	import type { Lesson } from '#lib/lessons/index.js';

	type Props = {
		lesson: Lesson;
		/** Where the lesson sits in its track, counting from 1. */
		number: number;
		/** Drills of this lesson played at least once. Leave out until saved data has loaded. */
		played?: number;
	};

	let { lesson, number, played }: Props = $props();
	const total = $derived(lesson.drills.length);
</script>

<a class="card" href={resolve('/(app)/lessons/[id]', { id: lesson.id })}>
	<span class="number">Lesson {number}</span>
	<span class="title">{lesson.title}</span>
	<span class="summary">{lesson.summary}</span>
	<span class="foot">
		{#each lessonInstruments(lesson) as instrument (instrument)}<span class="tag">{instrument}</span>{/each}
		<span class="count">{played === undefined ? `${total} drills` : `${played} of ${total} drills`}</span>
	</span>
	<span class="bar" aria-hidden="true"><span style:width="{((played ?? 0) / total) * 100}%"></span></span>
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
		color: var(--fc-fg);
		text-decoration: none;
		transition:
			border-color var(--fc-fast) var(--fc-ease),
			background-color var(--fc-fast) var(--fc-ease),
			translate var(--fc-fast) var(--fc-ease),
			scale var(--fc-fast) var(--fc-ease);
	}

	.card:hover {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
		translate: 0 -2px;
	}

	.card:active {
		translate: 0 0;
		scale: 0.99;
	}

	.number,
	.count {
		font: var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.title {
		font-size: var(--fc-text-lg);
		font-weight: 500;
	}

	.summary {
		flex: 1 1 auto;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.foot {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		margin-top: var(--fc-space-1);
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

	.count {
		margin-left: auto;
	}

	.bar {
		height: 3px;
		border-radius: var(--fc-radius-sm);
		background: var(--fc-line);
	}

	.bar span {
		display: block;
		height: 100%;
		border-radius: var(--fc-radius-sm);
		background: var(--fc-cyan);
		transition: width var(--fc-base) var(--fc-ease);
	}

	@media (prefers-reduced-motion: reduce) {
		.card,
		.card * {
			transition: none;
		}

		.card:hover,
		.card:active {
			translate: none;
			scale: none;
		}
	}
</style>
