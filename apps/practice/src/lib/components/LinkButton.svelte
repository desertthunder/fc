<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		href: string;
		/** `primary` for the one main action on a screen. */
		variant?: 'default' | 'primary';
		/** An icon class from the shared preset, such as `i-bi-file-earmark-arrow-down`, shown before the label. */
		icon?: string;
		/**
		 * The link saves its file, under this name, instead of opening it. Such a file is built after the pages, so the
		 * link is marked external and the prerender does not look for it.
		 */
		download?: string;
		children: Snippet;
	};

	let { href, variant = 'default', icon, download, children }: Props = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass an href that is already resolved -->
<a class={['link-button', variant]} {href} {download} rel={download ? 'external' : undefined}>
	{#if icon}<span class={icon} aria-hidden="true"></span>{/if}{@render children()}
</a>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.link-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--fc-space-2);
		height: var(--fc-control);
		padding: 0 var(--fc-space-3);
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		color: var(--fc-fg);
		font: 500 var(--fc-text-sm) var(--fc-font-ui);
		text-decoration: none;
		white-space: nowrap;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease),
			scale var(--fc-fast) var(--fc-ease);
	}

	.link-button:hover {
		background: var(--fc-raised);
	}

	.link-button:active {
		scale: 0.97;
	}

	.primary {
		border-color: var(--fc-accent);
		background: var(--fc-accent);
		color: var(--fc-bg);
	}

	.primary:hover {
		background: color-mix(in srgb, var(--fc-accent) 85%, var(--fc-fg));
	}

	@media (pointer: coarse) {
		.link-button {
			height: var(--fc-control-touch);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.link-button {
			transition: none;
		}

		.link-button:active {
			scale: none;
		}
	}
</style>
