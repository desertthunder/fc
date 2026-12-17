<script lang="ts">
	import { Button, Notice } from '@fc/ui';
	import type { StrudelPlayer } from '@fc/strudel/play';
	import { onDestroy } from 'svelte';
	import { resolve } from '$app/paths';
	import { BOOK_TITLE, exampleNumber } from '#lib/book/examples.js';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const number = $derived(exampleNumber(data.example));
	/** What the reader has typed. It starts as the book's code and goes back to it on a reload. */
	let code = $derived(data.example.code);
	let status = $state<'stopped' | 'loading' | 'playing'>('stopped');
	let problem = $state<string>();
	let player: StrudelPlayer | undefined;

	const play = async () => {
		problem = undefined;
		status = 'loading';
		try {
			// Strudel is large and sets globals as it loads, so it is fetched on the first Play.
			player ??= await (await import('@fc/strudel/play')).loadPlayer();
			await player.play(code);
			status = 'playing';
		} catch (error) {
			player?.stop();
			problem = error instanceof Error ? error.message : String(error);
			status = 'stopped';
		}
	};

	const stop = () => {
		player?.stop();
		status = 'stopped';
	};

	/** Ctrl+Enter or Cmd+Enter plays what is typed, as in the Strudel editor. */
	const onkeydown = (event: KeyboardEvent) => {
		if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
		event.preventDefault();
		void play();
	};

	onDestroy(() => player?.stop());
</script>

<svelte:head>
	<title>Example {number}: {data.example.title}</title>
	<meta name="description" content="Example {number} from the book {BOOK_TITLE}: {data.example.title}." />
	<meta property="og:title" content="Example {number}: {data.example.title}" />
	<meta property="og:url" content="https://functionalcomposer.dev/book/{data.example.id}" />
</svelte:head>

<SiteHeader />

<main>
	<hgroup>
		<p class="book"><a href={resolve('/book')}>{BOOK_TITLE}</a>, chapter {data.example.chapter}</p>
		<h1><span class="number">Example {number}</span> {data.example.title}</h1>
	</hgroup>

	<textarea
		bind:value={code}
		{onkeydown}
		aria-label="Code of example {number}"
		rows={code.split('\n').length + 1}
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"></textarea>

	<div class="actions">
		{#if status === 'playing'}
			<Button variant="primary" icon="i-bi-stop-fill" onclick={stop}>Stop</Button>
		{:else}
			<Button
				variant="primary"
				icon="i-bi-play-fill"
				onclick={play}
				disabled={status === 'loading'}
				aria-busy={status === 'loading'}>
				Play
			</Button>
		{/if}
		<p class="status" role="status">
			{status === 'playing' ? 'Playing' : status === 'loading' ? 'Loading' : 'Stopped'}
		</p>
	</div>

	{#if problem}
		<Notice tone="error" title="The code did not play">{problem}</Notice>
	{/if}

	<nav aria-label="More">
		<a href={resolve('/book')}>Every example</a>
		<a href={resolve('/')}>Back home</a>
	</nav>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-6);
		box-sizing: border-box;
		width: 100%;
		max-width: 50rem;
		margin: 0 auto;
		padding: var(--fc-space-12) var(--fc-space-8) var(--fc-space-16);
	}

	hgroup {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
	}

	.book {
		margin: 0;
		color: var(--fc-muted);
	}

	.book a,
	nav a {
		color: var(--fc-accent);
	}

	h1 {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	.number {
		font: 500 var(--fc-text-lg) / 1.2 var(--fc-font-ui);
		color: var(--fc-muted);
	}

	textarea {
		box-sizing: border-box;
		width: 100%;
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		color: var(--fc-fg);
		font: var(--fc-text-md) / 1.6 var(--fc-font-mono);
		tab-size: 2;
		resize: vertical;
	}

	textarea:focus-visible {
		outline: 2px solid var(--fc-accent);
		outline-offset: -1px;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: var(--fc-space-4);
	}

	.status {
		margin: 0;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	nav {
		display: flex;
		gap: var(--fc-space-6);
		font-size: var(--fc-text-sm);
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
