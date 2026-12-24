<!--
	@component
	The navigation every Functional Composer site shares: a row of icons, one for each site. The name of the current
	site stays open, and the others open under the pointer or on keyboard focus. On a phone or a touch screen, where
	nothing can hover, the current site's name is a button that opens the sites as a list.
-->
<script lang="ts">
	import { RINGS } from './rings';
	import { type Site, type SiteId, SITES } from './sites';

	type Props = {
		current: SiteId;
		/** Where the current site's own link goes, such as its first page. */
		href: string;
	};

	let { current, href }: Props = $props();

	/** Each site's icon, and the ring of the mark that gives its color. The classes are here so UnoCSS finds them. */
	const LOOKS: Record<SiteId, { icon?: string; color: string }> = {
		home: { color: 'var(--fc-fg)' },
		practice: { icon: 'i-bi-music-note-beamed', color: RINGS[5].color },
		stepwise: { icon: 'i-bi-grid-3x3-gap', color: RINGS[0].color },
		tonnetz: { icon: 'i-bi-triangle', color: RINGS[3].color },
		lsdj: { icon: 'i-bi-controller', color: RINGS[1].color },
		fm1: { icon: 'i-bi-keyboard', color: RINGS[2].color }
	};

	const id = $props.id();
	const sites = $derived(SITES.filter((site) => site.id === current || !site.isUnreleased));
	const here = $derived(SITES.find((site) => site.id === current) ?? SITES[0]);

	let open = $state(false);
	let nav = $state<HTMLElement>();
	let button = $state<HTMLButtonElement>();

	const onkeydown = (event: KeyboardEvent) => {
		if (event.key !== 'Escape' || !open) return;
		open = false;
		button?.focus();
	};

	/** A tap or focus outside the open list closes it. */
	const onOutside = (event: Event) => {
		if (open && !nav?.contains(event.target as Node)) open = false;
	};
</script>

<svelte:window {onkeydown} onclick={onOutside} onfocusin={onOutside} />

{#snippet icon(site: Site)}
	<span class="icon" aria-hidden="true">
		{#if LOOKS[site.id].icon}<span class={LOOKS[site.id].icon}></span>{:else}
			<!-- The mark as the favicon draws it, because the six rings blur together this small. -->
			<svg viewBox="60 60 680 680">
				<path
					d="M119.0 269.0 A310 310 0 0 1 653.9 222.2"
					fill="none"
					stroke="#33b1ff"
					stroke-width="56"
					stroke-linecap="round" />
				<path
					d="M681.0 531.0 A310 310 0 0 1 146.1 577.8"
					fill="none"
					stroke="#be95ff"
					stroke-width="56"
					stroke-linecap="round" />
				<path
					transform="translate(240.4 602.2) scale(0.56 -0.56)"
					d="M38 0V114H76V228H114V342H152V418H190V532H152V608H114V646H38V722H152V684H190V646H228V570H266V494H304V418H342V304H380V190H418V114H456V76H532V0H418V38H380V114H342V190H304V304H266V418H228V342H190V228H152V114H114V0Z"
					fill="#f2f4f8" />
			</svg>
		{/if}
	</span>
{/snippet}

<nav bind:this={nav} aria-label="Functional Composer">
	<button
		bind:this={button}
		type="button"
		aria-label="{here.name}, all sites"
		aria-expanded={open}
		aria-controls="{id}-sites"
		onclick={() => (open = !open)}>
		{@render icon(here)}
		<span class="title">{here.name}</span>
		<span class="caret i-bi-chevron-down" aria-hidden="true"></span>
	</button>
	<ul id="{id}-sites" class:open>
		{#each sites as site (site.id)}
			{@const isHere = site.id === current}
			<li>
				<a
					href={isHere ? href : site.href}
					aria-current={isHere ? 'true' : undefined}
					style:--site={LOOKS[site.id].color}
					onclick={() => (open = false)}>
					{@render icon(site)}
					<span class="name"><span>{site.name}</span></span>
					{#if isHere}<span class="check i-bi-check-lg" aria-hidden="true"></span>{/if}
				</a>
			</li>
		{/each}
	</ul>
</nav>

<style>
	nav {
		position: relative;
		flex: none;
	}

	ul {
		display: flex;
		gap: var(--fc-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a,
	button {
		display: flex;
		align-items: center;
		box-sizing: border-box;
		border-radius: var(--fc-radius);
		color: var(--fc-muted);
		text-decoration: none;
	}

	a {
		position: relative;
		height: 2.5rem;
		padding: 0 0.6875rem;
		transition:
			color var(--fc-fast) var(--fc-ease),
			background-color var(--fc-fast) var(--fc-ease);
	}

	a:hover,
	a:focus-visible,
	a[aria-current] {
		background: var(--fc-raised);
		color: var(--fc-fg);
	}

	a[aria-current]::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		height: 2px;
		background: var(--site);
	}

	a:focus-visible,
	button:focus-visible {
		z-index: 1;
		outline: 2px solid var(--fc-accent);
		outline-offset: 2px;
	}

	.icon {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.125rem;
		font-size: 1.125rem;
	}

	.icon svg {
		width: 1.375rem;
		margin: 0 -0.125rem;
	}

	/* A closed name keeps its text, so a screen reader still finds the link's name. */
	.name {
		display: grid;
		grid-template-columns: 0fr;
		transition: grid-template-columns var(--fc-base) var(--fc-ease);
	}

	.name > span {
		overflow: hidden;
		min-width: 0;
		font-size: var(--fc-text-sm);
		line-height: 1.5rem;
		white-space: nowrap;
	}

	/* Space inside the clipped text, so a closed name takes no width at all. */
	.name > span::before {
		content: '';
		display: inline-block;
		width: var(--fc-space-2);
	}

	a:hover .name,
	a:focus-visible .name,
	a[aria-current] .name {
		grid-template-columns: 1fr;
	}

	a[aria-current] .name > span,
	.title {
		font: 500 1.125rem / 1.5rem var(--fc-font-title);
	}

	.check,
	button {
		display: none;
	}

	button {
		gap: var(--fc-space-2);
		height: 2.5rem;
		padding: 0 var(--fc-space-2);
		border: 0;
		background: transparent;
		color: var(--fc-fg);
		white-space: nowrap;
		cursor: pointer;
	}

	.caret {
		font-size: 0.75rem;
		transition: rotate var(--fc-fast) var(--fc-ease);
	}

	button[aria-expanded='true'] .caret {
		rotate: 180deg;
	}

	@media (max-width: 45rem), (hover: none) {
		button {
			display: flex;
			/* The icon lines up with the page's edge, and the target still reaches past it. */
			margin-left: calc(-1 * var(--fc-space-2));
		}

		ul {
			position: absolute;
			top: calc(100% + var(--fc-space-2));
			left: 0;
			z-index: 30;
			display: none;
			flex-direction: column;
			gap: 0;
			box-sizing: border-box;
			width: min(20rem, calc(100vw - 2rem));
			padding: var(--fc-space-1);
			border: 1px solid var(--fc-edge);
			border-radius: var(--fc-radius);
			background: var(--fc-raised);
		}

		ul.open {
			display: flex;
		}

		a {
			height: 3rem;
			padding: 0 var(--fc-space-3);
			color: var(--fc-fg);
		}

		a:hover,
		a:focus-visible,
		a[aria-current] {
			background: var(--fc-bg);
		}

		a:focus-visible {
			outline-offset: -2px;
		}

		a[aria-current]::after {
			content: none;
		}

		a .icon {
			color: var(--site);
		}

		.name {
			flex: 1;
			grid-template-columns: 1fr;
		}

		.name > span,
		a[aria-current] .name > span {
			font: 400 1rem / 1.5rem var(--fc-font-ui);
		}

		.check {
			display: block;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		a,
		.name,
		.caret {
			transition: none;
		}
	}
</style>
