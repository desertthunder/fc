<!--
	@component
	The header of every page: the name, which opens the Library, the search field, the pages and About. Under 720px
	the pages move into a menu and the search field takes the full width.
-->
<script lang="ts">
	import { RingMark } from '@fc/ui';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import SearchBox from './SearchBox.svelte';

	type Props = {
		/** Left out on the Library, which has its own large search field. */
		search?: boolean;
	};

	let { search = true }: Props = $props();

	const pages = [
		{ name: 'Library', href: resolve('/(app)/library') },
		{ name: 'Chords', href: resolve('/(app)/reference/chords') },
		{ name: 'Progressions', href: resolve('/(app)/reference/progressions') },
		{ name: 'Scales', href: resolve('/(app)/reference/scales') },
		{ name: 'Cards', href: resolve('/(app)/cards') },
		{ name: 'Saved', href: resolve('/(app)/saved') },
		{ name: 'Oblique', href: resolve('/(app)/oblique') }
	];
	const about = resolve('/');
	/** A page is current on its own address and on the pages under it, such as a card session under Cards. */
	const isCurrent = (href: string) => {
		const path = page.url.pathname.replace(/\/$/, '');
		const own = href.replace(/\/$/, '');
		return path === own || (own !== '' && path.startsWith(`${own}/`));
	};

	let menuOpen = $state(false);
	afterNavigate(() => (menuOpen = false));

	/** `/` moves to the search field on the page, unless it is being typed into a field. */
	const onkeydown = (event: KeyboardEvent) => {
		if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
		const target = event.target as HTMLElement | null;
		if (target?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
		const field = document.querySelector<HTMLInputElement>('[data-page-search]');
		if (!field) return;
		event.preventDefault();
		field.focus();
	};
</script>

<svelte:window {onkeydown} />

<header>
	<a class="brand" href={resolve('/(app)/library')}>
		<span class="mark"><RingMark /></span>
		<span class="name">practice</span>
	</a>
	{#if search}<div class="search"><SearchBox /></div>{/if}
	<button
		type="button"
		class="menu"
		aria-expanded={menuOpen}
		aria-controls="site-pages"
		onclick={() => (menuOpen = !menuOpen)}>
		<span class={menuOpen ? 'i-bi-x-lg' : 'i-bi-list'} aria-hidden="true"></span>
		Menu
	</button>
	<nav id="site-pages" aria-label="Pages" class:open={menuOpen}>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- every href in `pages` is resolved above -->
		{#each pages as each (each.href)}
			<a href={each.href} aria-current={isCurrent(each.href) ? 'page' : undefined}>{each.name}</a>
		{/each}
		<a class="about" href={about} aria-current={isCurrent(about) ? 'page' : undefined}>About</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>
</header>

<style>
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

	.search {
		flex: 0 1 15rem;
		min-width: 10rem;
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
		margin-left: auto;
	}

	.menu {
		display: none;
		align-items: center;
		gap: var(--fc-space-2);
		height: var(--fc-control);
		margin-left: auto;
		padding: 0 var(--fc-space-3);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: var(--fc-text-sm) var(--fc-font-ui);
		cursor: pointer;
	}

	@media (max-width: 45rem) {
		header {
			padding-inline: var(--fc-space-4);
		}

		.menu {
			display: inline-flex;
		}

		.search {
			flex: 1 1 100%;
			order: 1;
		}

		nav {
			display: none;
			flex: 1 1 100%;
			flex-direction: column;
			order: 2;
		}

		nav.open {
			display: flex;
		}

		.about {
			margin-left: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		nav a {
			transition: none;
		}
	}
</style>
