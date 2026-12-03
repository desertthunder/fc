<script lang="ts">
	import { RINGS, RingMark } from '@fc/ui';
	import { links } from '#lib/links.js';

	let active = $state<number | null>(null);
</script>

<svelte:head>
	<title>functional composer</title>
	<meta name="description" content="Functional Composer on TikTok, YouTube, Instagram, Bandcamp and GitHub." />
</svelte:head>

<main>
	<div class="mark">
		<RingMark {active} spin intro />
	</div>

	<div class="body">
		<h1 class="sweep">functional<br />composer</h1>

		<ul>
			{#each links as link, i (link.name)}
				<li class="sweep" style:--ring={RINGS[link.ring].color} style:--n={i + 1}>
					<!-- eslint-disable svelte/no-navigation-without-resolve -- these all leave the site -->
					<a
						href={link.href}
						rel="me noopener"
						onpointerenter={() => (active = link.ring)}
						onpointerleave={() => (active = null)}
						onfocus={() => (active = link.ring)}
						onblur={() => (active = null)}>
						<span class="icon {link.icon}" aria-hidden="true"></span>
						<span class="text">
							<span class="name">{link.name}</span>
							<span class="handle">{link.handle}</span>
						</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				</li>
			{/each}
		</ul>
	</div>
</main>

<style>
	main {
		min-height: 100dvh;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 26rem);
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

	ul {
		display: grid;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		display: grid;
		grid-template-columns: 2rem 1fr;
		align-items: center;
		gap: 0.875rem;
		min-height: 3.5rem;
		box-sizing: border-box;
		padding: 0.75rem 1rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		color: inherit;
		text-decoration: none;
		transition:
			border-color var(--fc-fast) var(--fc-ease),
			background-color var(--fc-fast) var(--fc-ease);
	}

	.text {
		display: grid;
		grid-template-columns: 6rem 1fr;
		align-items: baseline;
		gap: 0.125rem 0.875rem;
	}

	.icon {
		font-size: 2rem;
		color: var(--ring);
		transition: transform var(--fc-base) var(--fc-ease);
	}

	.name {
		font-size: 1.125rem;
		font-weight: 500;
	}

	.handle {
		font: 400 0.875rem var(--fc-font-mono);
		color: var(--fc-muted);
		overflow-wrap: anywhere;
		transition: color var(--fc-fast) var(--fc-ease);
	}

	a:hover,
	a:focus-visible {
		border-color: var(--ring);
		background-color: var(--fc-raised);
	}

	a:hover .handle,
	a:focus-visible .handle {
		color: var(--fc-fg);
	}

	a:focus-visible {
		outline: 2px solid var(--ring);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: no-preference) {
		/* One load sequence: the rings draw in, then the name and links sweep in left to right. */
		.sweep {
			animation: sweep var(--fc-slow) var(--fc-ease) both;
			animation-delay: calc(450ms + var(--n, 0) * 80ms);
		}

		a:hover .icon,
		a:focus-visible .icon {
			transform: scale(1.15) rotate(-6deg);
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

		.text {
			grid-template-columns: 1fr;
		}
	}
</style>
