<!--
	@component
	Links between the Reference pages, with the open one underlined.
-->
<script lang="ts">
	import { resolve } from '$app/paths';

	type Props = { current: 'chords' | 'progressions' };

	let { current }: Props = $props();

	const pages = [
		{ id: 'chords', name: 'Chords', href: resolve('/(app)/reference/chords') },
		{ id: 'progressions', name: 'Progressions', href: resolve('/(app)/reference/progressions') }
	] as const;
</script>

<nav aria-label="Reference pages">
	<!-- eslint-disable svelte/no-navigation-without-resolve -- every href in `pages` is resolved above -->
	{#each pages as each (each.id)}
		<a href={each.href} aria-current={each.id === current ? 'page' : undefined}>{each.name}</a>
	{/each}
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
</nav>

<style>
	nav {
		display: flex;
		gap: var(--fc-space-6);
		border-bottom: 1px solid var(--fc-line);
	}

	a {
		display: inline-flex;
		align-items: center;
		min-height: 2.25rem;
		margin-bottom: -1px;
		border-bottom: 2px solid transparent;
		color: var(--fc-muted);
		text-decoration: none;
		transition:
			color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease);
	}

	a:hover {
		color: var(--fc-fg);
	}

	a[aria-current='page'] {
		border-bottom-color: var(--fc-accent);
		color: var(--fc-fg);
		font-weight: 600;
	}

	@media (prefers-reduced-motion: reduce) {
		a {
			transition: none;
		}
	}
</style>
