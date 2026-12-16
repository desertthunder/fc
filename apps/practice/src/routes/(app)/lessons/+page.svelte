<script lang="ts">
	import { resolve } from '$app/paths';
	import { CONCEPTS, conceptDrills, mainTag } from '#lib/concepts/index.js';
	import { TAGS } from '#lib/concepts/types.js';
	import { countDrills } from '#lib/describe.js';

	/** The concepts under each main tag, in the registry's order. Tags with no concept yet are left out. */
	const topics = TAGS.map((tag) => ({
		...tag,
		concepts: CONCEPTS.filter((concept) => mainTag(concept) === tag.id)
	})).filter((topic) => topic.concepts.length > 0);
</script>

<svelte:head>
	<title>Lessons: practice</title>
	<meta name="description" content="Every concept, by topic: {topics.map((topic) => topic.name).join(', ')}." />
</svelte:head>

<main>
	<div>
		<h1>Lessons</h1>
		<p class="lead">{CONCEPTS.length} concepts, by topic. Each one opens on its own page with its drills.</p>
	</div>
	{#each topics as topic (topic.id)}
		<section aria-labelledby="topic-{topic.id}">
			<h2 id="topic-{topic.id}">{topic.name}</h2>
			<ul>
				{#each topic.concepts as concept (concept.id)}
					<li>
						<a href={resolve('/(app)/concepts/[id]', { id: concept.id })}>{concept.title}</a>
						<span class="summary">{concept.summary}</span>
						<span class="count">{countDrills(conceptDrills(concept).length)}</span>
					</li>
				{/each}
			</ul>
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
		gap: var(--fc-space-3);
	}

	h2 {
		margin: 0;
		font: 500 1.75rem / 1.1 var(--fc-font-title);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--fc-space-1) var(--fc-space-4);
		padding: var(--fc-space-3) 0;
		border-bottom: 1px solid var(--fc-line);
	}

	a {
		flex: 0 0 16rem;
		color: var(--fc-accent);
		font-weight: 500;
	}

	.summary {
		flex: 1 1 20rem;
		color: var(--fc-muted);
	}

	.count {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	@media (max-width: 40rem) {
		main {
			padding-inline: var(--fc-space-4);
		}
	}
</style>
