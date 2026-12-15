<script lang="ts">
	import LessonCard from '#lib/components/LessonCard.svelte';
	import { countTracks } from '#lib/describe.js';
	import { drillIds, lessonNumber, LESSONS, TRACKS } from '#lib/lessons/index.js';
	import { practice } from '#lib/practice.svelte.js';
	import { lessonProgress } from '#lib/progress.js';

	const drills = LESSONS.reduce((sum, lesson) => sum + lesson.drills.length, 0);
	const tracks = countTracks(TRACKS.length);
	const several = TRACKS.length === 2 ? 'both' : 'several';
</script>

<svelte:head>
	<title>Lessons: practice</title>
	<meta name="description" content="Every lesson, in {tracks}: {TRACKS.map((track) => track.title).join(', ')}." />
</svelte:head>

<main>
	<div>
		<h1>Lessons</h1>
		<p class="lead">
			{LESSONS.length} lessons and {drills} drills in {tracks}. Follow one track or {several}, in order or not, at your
			own pace.
		</p>
	</div>
	{#each TRACKS as track (track.id)}
		<section aria-labelledby="track-{track.id}">
			<div class="heading">
				<h2 id="track-{track.id}">{track.title}</h2>
				<span class="summary">{track.summary}</span>
				<span class="count">{track.lessons.length} {track.lessons.length === 1 ? 'lesson' : 'lessons'}</span>
			</div>
			<div class="cards">
				{#each track.lessons as lesson (lesson.id)}
					<LessonCard
						{lesson}
						number={lessonNumber(lesson)}
						played={practice.ready ? lessonProgress(practice.data, drillIds(lesson)).played : undefined} />
				{/each}
			</div>
		</section>
	{/each}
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

	section {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
	}

	.heading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	h2 {
		margin: 0;
		font: 500 1.75rem / 1.1 var(--fc-font-title);
	}

	.heading span {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.summary {
		flex: 1 1 auto;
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
