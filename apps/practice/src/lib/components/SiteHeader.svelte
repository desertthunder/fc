<!--
	@component
	The header of every page: the row of sites, then this site's pages, About and the search field. A group of pages,
	such as Reference, opens a menu of them. Under 720px the pages move into a menu, each group's pages listed under its
	name, and the search field takes the full width.
-->
<script lang="ts">
	import { SiteNav } from '@fc/ui';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { isCurrent, SITE_ENTRIES } from '../site-pages';
	import SearchBox from './SearchBox.svelte';

	type Props = {
		/** Left out on the Library, which has its own large search field. */
		search?: boolean;
	};

	let { search = true }: Props = $props();

	const about = resolve('/');
	const current = (href: string) => isCurrent(page.url.pathname, href);

	let menuOpen = $state(false);
	/** The group whose menu is open, by name. */
	let groupOpen = $state<string | undefined>();
	afterNavigate(() => (groupOpen = undefined));

	const items = (group: HTMLElement) => [...group.querySelectorAll<HTMLAnchorElement>('.group-pages a')];

	/** Arrow keys, Home and End move through an open menu; Escape closes it and returns to its button. */
	const onGroupKeydown = (event: KeyboardEvent, name: string) => {
		const group = (event.currentTarget as HTMLElement).closest<HTMLElement>('.group');
		if (!group) return;
		const links = items(group);
		const at = links.indexOf(document.activeElement as HTMLAnchorElement);
		const go = (index: number) => {
			event.preventDefault();
			if (groupOpen === name) {
				links.at(index)?.focus();
				return;
			}
			groupOpen = name;
			// A closed menu is hidden until it renders open, so focus waits a frame.
			requestAnimationFrame(() => items(group).at(index)?.focus());
		};
		if (event.key === 'Escape' && groupOpen === name) {
			event.preventDefault();
			groupOpen = undefined;
			group.querySelector('button')?.focus();
		} else if (event.key === 'ArrowDown') go(at === -1 ? 0 : (at + 1) % links.length);
		else if (event.key === 'ArrowUp') go(at <= 0 ? -1 : at - 1);
		else if (event.key === 'Home' && at !== -1) go(0);
		else if (event.key === 'End' && at !== -1) go(-1);
	};

	/** A click or focus outside the open group closes its menu. */
	const onOutside = (event: Event) => {
		if (groupOpen && !(event.target as HTMLElement | null)?.closest(`[data-group="${groupOpen}"]`))
			groupOpen = undefined;
	};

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

<svelte:window {onkeydown} onclick={onOutside} onfocusin={onOutside} />

<header>
	<SiteNav current="practice" href={resolve('/(app)/library')} />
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
		<!-- eslint-disable svelte/no-navigation-without-resolve -- every href in `SITE_ENTRIES` is resolved there -->
		{#each SITE_ENTRIES as entry (entry.name)}
			{#if entry.pages.length === 1}
				<a href={entry.pages[0].href} aria-current={current(entry.pages[0].href) ? 'page' : undefined}>{entry.name}</a>
			{:else}
				{@const id = `site-group-${entry.name.toLowerCase()}`}
				<div class="group" data-group={entry.name}>
					<button
						type="button"
						class:current={entry.pages.some((each) => current(each.href))}
						aria-expanded={groupOpen === entry.name}
						aria-controls={id}
						onkeydown={(event) => onGroupKeydown(event, entry.name)}
						onclick={() => (groupOpen = groupOpen === entry.name ? undefined : entry.name)}>
						{entry.name}
						<span class="i-bi-chevron-down caret" aria-hidden="true"></span>
					</button>
					<span class="group-name">{entry.name}</span>
					<div {id} class="group-pages" class:open={groupOpen === entry.name}>
						{#each entry.pages as each (each.href)}
							<a
								href={each.href}
								aria-current={current(each.href) ? 'page' : undefined}
								onkeydown={(event) => onGroupKeydown(event, entry.name)}>
								{each.name}
							</a>
						{/each}
					</div>
				</div>
			{/if}
		{/each}
		<a class="about" href={about} aria-current={current(about) ? 'page' : undefined}>About</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>
	{#if search}<div class="search"><SearchBox /></div>{/if}
</header>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) var(--fc-space-6);
		padding: 0.375rem var(--fc-space-8);
		border-bottom: 1px solid var(--fc-line);
		/* Above the page, whose cards would otherwise cover an open menu. */
		position: relative;
		z-index: 20;
		/* Named so it holds still while the page under it changes. */
		view-transition-name: app-header;
	}

	.search {
		flex: 0 1 15rem;
		min-width: 10rem;
	}

	nav {
		display: flex;
		margin-left: auto;
		gap: var(--fc-space-1);
	}

	nav a,
	.group button {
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

	.group button {
		gap: var(--fc-space-1);
		background: transparent;
		font-family: var(--fc-font-ui);
		cursor: pointer;
	}

	nav a:hover,
	.group button:hover,
	.group button[aria-expanded='true'] {
		color: var(--fc-fg);
	}

	.caret {
		font-size: 0.75em;
		transition: rotate var(--fc-fast) var(--fc-ease);
	}

	button[aria-expanded='true'] .caret {
		rotate: 180deg;
	}

	.group {
		position: relative;
	}

	.group-name {
		display: none;
	}

	.group-pages {
		position: absolute;
		top: calc(100% + var(--fc-space-1));
		left: 0;
		z-index: 10;
		display: none;
		flex-direction: column;
		min-width: 12rem;
		padding: var(--fc-space-1);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
	}

	.group-pages.open {
		display: flex;
	}

	.group-pages a {
		height: auto;
		padding: var(--fc-space-2) var(--fc-space-3);
		border: 0;
		color: var(--fc-fg);
	}

	.group-pages a:hover {
		background: var(--fc-bg);
	}

	.group-pages a[aria-current='page'] {
		background: var(--fc-bg);
		box-shadow: inset 2px 0 0 var(--fc-accent);
	}

	nav a[aria-current='page'],
	.group button.current {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
		color: var(--fc-fg);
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

	/* The sites take a row of their own, so a name that opens never pushes the pages onto another line. */
	@media (max-width: 72rem) {
		nav {
			flex: 1 1 auto;
			order: 1;
			margin-left: calc(-1 * var(--fc-space-3));
		}

		.search {
			order: 2;
		}

		header::after {
			content: '';
			flex: 1 1 100%;
		}
	}

	@media (max-width: 45rem) {
		header {
			padding-inline: var(--fc-space-4);
		}

		header::after {
			content: none;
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
			margin-left: 0;
		}

		nav.open {
			display: flex;
		}

		.group button {
			display: none;
		}

		.group-name {
			display: block;
			padding: var(--fc-space-2) var(--fc-space-3) 0;
			color: var(--fc-muted);
			font-size: var(--fc-text-xs);
		}

		.group-pages,
		.group-pages.open {
			position: static;
			display: flex;
			padding: 0 0 0 var(--fc-space-3);
			border: 0;
			background: transparent;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		nav a,
		.group button,
		.caret {
			transition: none;
		}
	}
</style>
