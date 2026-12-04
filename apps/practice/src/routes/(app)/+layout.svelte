<script lang="ts">
	import { RingMark } from '@fc/ui';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { FEEDBACK_ADDRESS, feedbackLink } from '#lib/feedback.js';
	import { practice } from '#lib/practice.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The address of the page, with its drill, is only known in the browser: pages are built ahead of time.
	let inBrowser = $state(false);
	onMount(() => {
		inBrowser = true;
		practice.load();
	});
	const feedback = $derived(feedbackLink(inBrowser ? page.url.href : undefined));

	const sections = [
		{ name: 'Today', href: resolve('/(app)/today') },
		{ name: 'Lessons', href: resolve('/(app)/lessons') }
	];
	const isCurrent = (href: string) => page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
</script>

<div class="app">
	<header>
		<a class="brand" href={resolve('/(app)/today')}>
			<span class="mark"><RingMark /></span>
			<span class="name">practice</span>
		</a>
		<nav aria-label="Sections">
			<!-- eslint-disable svelte/no-navigation-without-resolve -- every href in `sections` is resolved above -->
			{#each sections as section (section.href)}
				<a href={section.href} aria-current={isCurrent(section.href) ? 'page' : undefined}>{section.name}</a>
			{/each}
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</nav>
		<a class="about" href={resolve('/?about')}>About</a>
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
		<a class="home" href="https://functionalcomposer.dev">functionalcomposer.dev</a>
	</header>

	{#if practice.ready && !practice.saved}
		<p class="warning" role="status">
			Your browser is not letting this page save, so progress will be lost when you close it. Export a file from Today
			to keep it.
		</p>
	{/if}

	{@render children()}

	<footer>
		<span>
			Piano sound: Salamander Grand Piano by Alexander Holm, from the
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
			<a href="https://github.com/Tonejs/audio">Tone.js audio files</a>.
		</span>
		<span class="links">
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- opens an email -->
			<span>Feedback: <a href={feedback}>{FEEDBACK_ADDRESS}</a></span>
			<a href={resolve('/(app)/credits')}>Credits</a>
		</span>
	</footer>
</div>

<style>
	.app {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
	}

	footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--fc-space-2) var(--fc-space-6);
		margin-top: auto;
		padding: var(--fc-space-4) var(--fc-space-8);
		border-top: 1px solid var(--fc-line);
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	footer a {
		color: var(--fc-accent);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2) var(--fc-space-6);
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-6);
		padding: var(--fc-space-3) var(--fc-space-8);
		border-bottom: 1px solid var(--fc-line);
		/* Named so it holds still while the page under it changes. */
		view-transition-name: app-header;
	}

	.brand {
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

	nav {
		display: flex;
		flex: 1 1 auto;
		gap: var(--fc-space-1);
	}

	nav a {
		display: inline-flex;
		align-items: center;
		height: var(--fc-control);
		padding: 0 var(--fc-space-3);
		border: 1px solid transparent;
		border-radius: var(--fc-radius);
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
		text-decoration: none;
		transition:
			color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease);
	}

	nav a:hover {
		color: var(--fc-fg);
	}

	nav a[aria-current='page'] {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
		color: var(--fc-fg);
	}

	.about {
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
	}

	.home {
		color: var(--fc-muted);
		font: var(--fc-text-sm) var(--fc-font-mono);
	}

	.warning {
		margin: 0;
		padding: var(--fc-space-3) var(--fc-space-8);
		border-bottom: 1px solid var(--fc-line);
		background: var(--fc-raised);
		font-size: var(--fc-text-sm);
	}

	@media (max-width: 40rem) {
		header,
		.warning {
			padding-inline: var(--fc-space-4);
		}

		.home {
			display: none;
		}
	}
</style>
