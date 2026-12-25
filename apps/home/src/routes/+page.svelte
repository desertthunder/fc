<script lang="ts">
	import { RINGS, RingMark } from '@fc/ui';
	import { resolve } from '$app/paths';
	import { apps, type Link, links } from '#lib/links.js';

	let active = $state<number | null>(null);
	/** The app whose tile is open. One always is, so the row says what its icons are before anyone points at them. */
	let open = $state(apps[0].name);

	const light = (link: Link, onopen?: () => void) => {
		active = link.ring;
		onopen?.();
	};
</script>

<svelte:head>
	<title>functional composer</title>
	<meta name="description" content="Frenetic caliente ambiente, written in code by Owais" />
	<meta property="og:title" content="functional composer" />
	<meta property="og:description" content="Frenetic caliente ambiente, written in code by Owais" />
	<meta property="og:url" content="https://functionalcomposer.dev/" />
</svelte:head>

<main>
	<div class="mark">
		<RingMark {active} spin intro />
	</div>

	<div class="body">
		<h1 class="sweep">functional<br />composer</h1>

		{#snippet tile(link: Link, rel: string, isOpen: boolean, onopen?: () => void)}
			<li
				class:open={isOpen}
				style:--ring={RINGS[link.ring].color}
				onpointerenter={() => light(link, onopen)}
				onpointerleave={() => (active = null)}
				onfocusin={() => light(link, onopen)}
				onfocusout={() => (active = null)}>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- these all leave the site -->
				<a href={link.href} {rel}>
					<span class="icon {link.icon}" aria-hidden="true"></span>
					<span class="text">
						<span class="name">{link.name}</span>
						<span class="detail">{link.description ?? link.handle}</span>
					</span>
				</a>
			</li>
		{/snippet}

		<section class="sweep" style:--n={1} aria-labelledby="apps">
			<h2 id="apps">Apps</h2>
			<ul class="apps">
				{#each apps as link (link.name)}
					{@render tile(link, 'noopener', open === link.name, () => (open = link.name))}
				{/each}
			</ul>
		</section>

		<section class="sweep" style:--n={2} aria-labelledby="elsewhere">
			<h2 id="elsewhere">Elsewhere</h2>
			<ul class="links">
				{#each links as link (link.name)}
					{@render tile(link, 'me noopener', false)}
				{/each}
			</ul>
		</section>

		<p class="foot sweep" style:--n={3}>
			<a href={resolve('/credits')}>Credits</a>
		</p>
	</div>
</main>

<style>
	main {
		min-height: 100dvh;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 28rem);
		align-items: center;
		gap: clamp(2rem, 6vw, 6rem);
		max-width: 76rem;
		margin: 0 auto;
		padding: clamp(1.5rem, 5vw, 4rem);
	}

	.mark {
		max-width: min(100%, 82dvh);
		justify-self: center;
		width: 100%;
	}

	h1 {
		margin: 0 0 2.5rem;
		font: 500 clamp(2.5rem, 5vw, 4rem) / 1 var(--fc-font-title);
	}

	section + section {
		margin-top: 1.75rem;
	}

	h2 {
		margin: 0 0 0.625rem;
		font-size: 0.875rem;
		font-weight: 400;
		color: var(--fc-muted);
	}

	ul {
		display: flex;
		gap: 0.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		min-width: 0;
	}

	li a {
		display: flex;
		align-items: center;
		box-sizing: border-box;
		overflow: hidden;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		color: inherit;
		text-decoration: none;
		transition:
			border-color var(--fc-fast) var(--fc-ease),
			background-color var(--fc-fast) var(--fc-ease);
	}

	.open a,
	li a:hover,
	li a:focus-visible {
		border-color: var(--ring);
		background-color: var(--fc-raised);
	}

	li a:focus-visible {
		outline: 2px solid var(--ring);
		outline-offset: 2px;
	}

	.icon {
		flex: none;
		color: var(--ring);
	}

	.text {
		display: grid;
		gap: 0.125rem;
	}

	.name {
		font-weight: 500;
		line-height: 1.25rem;
		white-space: nowrap;
	}

	.detail {
		font-size: 0.8125rem;
		line-height: 1rem;
		color: var(--fc-muted);
	}

	/* The open app takes the room the others leave, so the row keeps its width whichever one is open. */
	.apps li {
		display: flex;
		flex: 0 0 2.5rem;
		transition: flex-grow var(--fc-base) var(--fc-ease);
	}

	.apps .open {
		flex-grow: 1;
	}

	/* Every tile is as tall as the one with the most text, so none cuts its words off and the row keeps its height. */
	.apps a {
		flex: 1;
		min-width: 0;
		min-height: 4rem;
		padding-block: 0.375rem;
	}

	.apps .icon {
		width: 2.375rem;
		font-size: 1.5rem;
	}

	/* A fixed width, so the words do not wrap again while a tile opens. */
	.apps .text {
		flex: none;
		width: 11.5rem;
	}

	.apps .detail {
		text-wrap: balance;
	}

	.links li {
		flex: 0 0 2.75rem;
		transition: flex-basis var(--fc-base) var(--fc-ease);
	}

	.links li:hover,
	.links li:focus-within {
		flex-basis: 12.75rem;
	}

	.links a {
		height: 2.75rem;
	}

	.links .icon {
		width: 2.625rem;
		font-size: 1.375rem;
	}

	.links .text {
		flex: none;
		width: 9.75rem;
		gap: 0;
	}

	.links .name {
		font-size: 0.875rem;
	}

	.links .detail {
		font-size: 0.75rem;
	}

	.foot {
		margin: var(--fc-space-4) 0 0;
		font-size: 0.875rem;
	}

	.foot a {
		color: var(--fc-accent);
	}

	@media (prefers-reduced-motion: no-preference) {
		/* One load sequence: the rings draw in, then the name and links sweep in left to right. */
		.sweep {
			animation: sweep var(--fc-slow) var(--fc-ease) both;
			animation-delay: calc(450ms + var(--n, 0) * 160ms);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.apps li,
		.links li,
		li a {
			transition: none;
		}
	}

	@keyframes sweep {
		from {
			clip-path: inset(0 100% 0 0);
			opacity: 0;
		}

		to {
			clip-path: inset(0 0 0 0);
			opacity: 1;
		}
	}

	@media (max-width: 48rem) {
		main {
			grid-template-columns: minmax(0, 1fr);
			align-content: center;
			gap: 2rem;
		}

		.mark {
			max-width: min(72vw, 20rem);
		}
	}

	/* Nothing can hover here, or there is no room to open a tile, so every name shows. */
	@media (max-width: 32rem), (hover: none) {
		.apps {
			flex-direction: column;
		}

		.links {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.apps li,
		.links li {
			flex: none;
		}

		.apps a {
			min-height: 3.25rem;
			padding-inline-end: 0.5rem;
		}

		.apps .text,
		.links .text {
			flex: 1;
			width: auto;
			min-width: 0;
		}

		.links .name {
			font-size: 1rem;
		}

		.links .detail {
			display: none;
		}

		.open a:not(:hover, :focus-visible) {
			border-color: var(--fc-line);
			background: none;
		}
	}
</style>
