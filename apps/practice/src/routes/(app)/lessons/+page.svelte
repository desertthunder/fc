<script lang="ts">
	import LessonCard from '#lib/components/LessonCard.svelte';
	import { COURSE, drillIds } from '#lib/lessons/index.js';
	import { practice } from '#lib/practice.svelte.js';
	import { lessonProgress } from '#lib/progress.js';

	const drills = COURSE.lessons.reduce((sum, lesson) => sum + lesson.drills.length, 0);
</script>

<svelte:head>
	<title>Lessons: practice</title>
	<meta name="description" content="Every lesson in the course, one a week." />
</svelte:head>

<main>
	<div>
		<h1>Lessons</h1>
		<p class="lead">
			{COURSE.lessons.length} lessons and {drills} drills, meant to be taken one lesson a week. Take them in order or pick
			what you need.
		</p>
	</div>
	<div class="cards">
		{#each COURSE.lessons as lesson, i (lesson.id)}
			<LessonCard
				{lesson}
				week={i + 1}
				played={practice.ready ? lessonProgress(practice.data, drillIds(lesson)).played : undefined} />
		{/each}
	</div>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-8);
		max-width: 67.5rem;
		margin: 0 auto;
		padding: 2.5rem var(--fc-space-8) var(--fc-space-16);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	.lead {
		max-width: 62ch;
		margin: var(--fc-space-2) 0 0;
		color: var(--fc-muted);
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18.75rem, 1fr));
		gap: var(--fc-space-3);
	}

	@media (max-width: 40rem) {
		main {
			padding-inline: var(--fc-space-4);
		}
	}
</style>
