<script lang="ts">
	import { RingMark } from '@fc/ui';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Credits: functional composer</title>
	<meta
		name="description"
		content="The samples, fonts and icons the functional composer sites are built on, and their licences." />
</svelte:head>

<header>
	<a class="brand" href={resolve('/')}>
		<span class="mark"><RingMark /></span>
		<span class="name">functional composer</span>
	</a>
</header>

<main>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- our own CREDITS.md, rendered when the site is built -->
	<div class="prose">{@html data.html}</div>
	<p class="source">
		This page is
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
		<a href="https://github.com/desertthunder/fc/blob/main/CREDITS.md">CREDITS.md</a>
		from the source. <a href={resolve('/')}>Back to functional composer</a>
	</p>
</main>

<style>
	header {
		padding: var(--fc-space-3) var(--fc-space-8);
		border-bottom: 1px solid var(--fc-line);
	}

	.brand {
		display: inline-flex;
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

	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-8);
		max-width: 60rem;
		margin: 0 auto;
		padding: var(--fc-space-8) var(--fc-space-8) var(--fc-space-16);
	}

	.prose {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
		min-width: 0;
	}

	.prose :global(h1) {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	.prose :global(h2) {
		margin: var(--fc-space-6) 0 0;
		font: 500 1.75rem / 1.1 var(--fc-font-title);
	}

	.prose :global(p) {
		max-width: 70ch;
		margin: 0;
		color: var(--fc-muted);
	}

	.prose :global(a),
	.source a {
		color: var(--fc-accent);
		overflow-wrap: anywhere;
	}

	.prose :global(code) {
		font: 0.875em var(--fc-font-mono);
		color: var(--fc-fg);
	}

	.prose :global(.table) {
		overflow-x: auto;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.prose :global(table) {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--fc-text-sm);
	}

	.prose :global(th),
	.prose :global(td) {
		padding: var(--fc-space-2) var(--fc-space-3);
		border-bottom: 1px solid var(--fc-line);
		text-align: left;
		vertical-align: top;
	}

	.prose :global(th) {
		font-weight: 500;
		color: var(--fc-muted);
		white-space: nowrap;
	}

	.prose :global(tr:last-child td) {
		border-bottom: 0;
	}

	.prose :global(td:first-child) {
		min-width: 12rem;
	}

	.source {
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	@media (max-width: 40rem) {
		header,
		main {
			padding-inline: var(--fc-space-4);
		}
	}
</style>
