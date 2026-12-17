<script lang="ts">
	import { resolve } from '$app/paths';
	import { BOOK_TITLE, byChapter, exampleNumber, examples } from '#lib/book/examples.js';
	import SiteHeader from '#lib/components/SiteHeader.svelte';

	const chapters = byChapter(examples);
</script>

<svelte:head>
	<title>Examples from {BOOK_TITLE}</title>
	<meta name="description" content="Every Strudel example in the book {BOOK_TITLE}, to play and edit." />
	<meta property="og:title" content="Examples from {BOOK_TITLE}" />
	<meta property="og:url" content="https://functionalcomposer.dev/book" />
</svelte:head>

<SiteHeader />

<main>
	<h1>Examples from {BOOK_TITLE}</h1>

	{#each chapters as { chapter, examples: list } (chapter)}
		<section aria-labelledby="chapter-{chapter}">
			<h2 id="chapter-{chapter}">Chapter {chapter}</h2>
			<ul>
				{#each list as example (example.id)}
					<li>
						<a href={resolve('/book/[id]', { id: example.id })}>
							<span class="number">{exampleNumber(example)}</span>
							<span>{example.title}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/each}

	<p class="back"><a href={resolve('/')}>Back home</a></p>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-8);
		box-sizing: border-box;
		width: 100%;
		max-width: 50rem;
		margin: 0 auto;
		padding: var(--fc-space-12) var(--fc-space-8) var(--fc-space-16);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	section {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	h2 {
		margin: 0;
		font: 500 var(--fc-text-xl) / 1.2 var(--fc-font-title);
	}

	ul {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li a {
		display: flex;
		align-items: baseline;
		gap: var(--fc-space-4);
		min-height: var(--fc-control);
		padding: var(--fc-space-2) 0;
		color: var(--fc-fg);
		text-decoration: none;
	}

	li a:hover span:last-child {
		text-decoration: underline;
	}

	li a:focus-visible {
		outline: 2px solid var(--fc-accent);
		outline-offset: 2px;
	}

	.number {
		min-width: 3.5rem;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
		font-variant-numeric: tabular-nums;
	}

	.back {
		margin: 0;
		font-size: var(--fc-text-sm);
	}

	.back a {
		color: var(--fc-accent);
	}

	@media (max-width: 40rem) {
		main {
			padding: var(--fc-space-8) var(--fc-space-4) var(--fc-space-12);
		}

		h1 {
			font-size: 2rem;
		}
	}
</style>
