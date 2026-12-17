<!--
	@component
	The pages of the header group the current page is in, such as Chords, Progressions and Scales under Reference.
	Shows nothing on a page outside a group.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { entryAt, isCurrent, SITE_ENTRIES } from '../site-pages';

	const entry = $derived(entryAt(SITE_ENTRIES, page.url.pathname));
</script>

{#if entry && entry.pages.length > 1}
	<nav aria-label={entry.name}>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- every href in `SITE_ENTRIES` is resolved there -->
		{#each entry.pages as each (each.href)}
			<a href={each.href} aria-current={isCurrent(page.url.pathname, each.href) ? 'page' : undefined}>{each.name}</a>
		{/each}
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>
{/if}

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--fc-space-6);
		padding: 0 var(--fc-space-8);
		border-bottom: 1px solid var(--fc-line);
		/* Holds still with the header while the page under it changes. */
		view-transition-name: page-tabs;
	}

	a {
		display: inline-flex;
		align-items: center;
		min-height: var(--fc-control);
		margin-bottom: -1px;
		border-bottom: 2px solid transparent;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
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
	}

	@media (max-width: 45rem) {
		nav {
			padding-inline: var(--fc-space-4);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		a {
			transition: none;
		}
	}
</style>
