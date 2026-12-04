<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { drillMeta } from '#lib/describe.js';
	import { findDrill, findLesson, type LessonDrill } from '#lib/lessons/index.js';

	/**
	 * The drill comes from the address, as `?drill=lesson-id/drill-id`. It is read in the browser because this page is
	 * built ahead of time, when there is no address to read.
	 */
	let drill = $state<LessonDrill>();
	let looked = $state(false);

	onMount(() => {
		drill = findDrill(new URLSearchParams(location.search).get('drill') ?? '');
		looked = true;
	});

	const lesson = $derived(drill ? findLesson(drill.id.split('/')[0]) : undefined);
</script>

<svelte:head>
	<title>{drill ? `${drill.title}: practice` : 'Play: practice'}</title>
</svelte:head>

<main>
	{#if drill && lesson}
		<nav aria-label="Breadcrumb"><a href={resolve('/(app)/lessons/[id]', { id: lesson.id })}>{lesson.title}</a></nav>
		<h1>{drill.title}</h1>
		<p class="meta">{drillMeta(drill)}</p>
		<p>{drill.note}</p>
		<p class="soon">The player is the next piece being built. For now this page only shows which drill you picked.</p>
	{:else if looked}
		<h1>No drill here</h1>
		<p>This address does not name a drill. <a href={resolve('/(app)/lessons')}>Pick one from a lesson.</a></p>
	{/if}
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		max-width: 40rem;
		margin: 0 auto;
		padding: var(--fc-space-8);
	}

	h1 {
		margin: 0;
		font: 500 2.125rem / 1.1 var(--fc-font-title);
	}

	p {
		margin: 0;
	}

	nav,
	.meta {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.meta {
		font-family: var(--fc-font-mono);
	}

	a {
		color: var(--fc-accent);
	}

	.soon {
		margin-top: var(--fc-space-4);
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
		color: var(--fc-muted);
	}
</style>
