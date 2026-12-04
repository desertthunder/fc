<script lang="ts">
	import { RingMark } from '@fc/ui';
	import { resolve } from '$app/paths';
	import { FEEDBACK_ADDRESS, feedbackLink } from '#lib/feedback.js';

	type Props = {
		/** Full address of the page, to put in the feedback email. Leave out until it is known in the browser. */
		page?: string;
	};

	let { page }: Props = $props();
</script>

<footer>
	<div class="inner">
		<div class="about">
			<span class="brand"><span class="mark"><RingMark /></span><span class="name">practice</span></span>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- other sites -->
			<p>
				Part of <a href="https://functionalcomposer.dev">functional composer</a>. Free to use, and the
				<a href="https://github.com/desertthunder/fc">source</a> is open under the AGPL.
			</p>
			<p>
				The piano is the Salamander Grand Piano by Alexander Holm, from the
				<a href="https://github.com/Tonejs/audio">Tone.js audio files</a>.
			</p>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</div>
		<nav aria-label="Practice">
			<h2>Practice</h2>
			<a href={resolve('/(app)/today')}>Today</a>
			<a href={resolve('/(app)/lessons')}>Lessons</a>
			<a href={resolve('/?about')}>About</a>
		</nav>
		<nav aria-label="More">
			<h2>More</h2>
			<a href={resolve('/(app)/credits')}>Credits</a>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- other sites, and an email -->
			<a href="https://github.com/desertthunder/fc">GitHub</a>
			<a href="https://functionalcomposer.dev">functionalcomposer.dev</a>
		</nav>
		<div class="contact">
			<h2>Feedback</h2>
			<p>Something wrong, missing or confusing? Write to</p>
			<a href={feedbackLink(page)}>{FEEDBACK_ADDRESS}</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</div>
	</div>
</footer>

<style>
	footer {
		margin-top: auto;
		border-top: 1px solid var(--fc-line);
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
		/* Named so it holds still while the page above it changes. */
		view-transition-name: site-footer;
	}

	.inner {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-6) var(--fc-space-12);
		max-width: 73.75rem;
		margin: 0 auto;
		padding: var(--fc-space-8);
	}

	.about {
		display: flex;
		flex: 2 1 20rem;
		flex-direction: column;
		gap: var(--fc-space-2);
		max-width: 28rem;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		color: var(--fc-fg);
	}

	.mark {
		width: 1.5rem;
	}

	.name {
		font: 500 1.25rem / 1 var(--fc-font-title);
	}

	nav,
	.contact {
		display: flex;
		flex: 1 1 8rem;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--fc-space-2);
	}

	.contact {
		flex-basis: 13rem;
	}

	h2 {
		margin: 0;
		font-size: var(--fc-text-sm);
		font-weight: 500;
		color: var(--fc-fg);
	}

	p {
		margin: 0;
	}

	a {
		color: var(--fc-muted);
		transition: color var(--fc-fast) var(--fc-ease);
	}

	nav a {
		text-decoration: none;
	}

	a:hover {
		color: var(--fc-fg);
	}

	.contact a {
		color: var(--fc-accent);
		overflow-wrap: anywhere;
	}

	@media (max-width: 40rem) {
		.inner {
			padding: var(--fc-space-6) var(--fc-space-4);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		a {
			transition: none;
		}
	}
</style>
