<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fly } from 'svelte/transition';
	import IconButton from './IconButton.svelte';
	import Overlay from './internal/Overlay.svelte';

	type Props = {
		open?: boolean;
		title: string;
		description?: string;
		side?: 'left' | 'right';
		/** Sit beside the page with no dimming, so the page stays usable. Place it in your layout. */
		docked?: boolean;
		/** A button that opens the drawer. Spread the given props onto it. Not used when docked. */
		trigger?: Snippet<[Record<string, unknown>]>;
		actions?: Snippet;
		children?: Snippet;
	};

	let { open = $bindable(false), title, side = 'right', docked = false, children, actions, ...rest }: Props = $props();

	const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
</script>

{#if docked}
	{#if open}
		<aside
			class="docked {side}"
			aria-label={title}
			transition:fly={{ x: side === 'left' ? -24 : 24, duration: reduced ? 0 : 260 }}>
			<header>
				<h2>{title}</h2>
				<IconButton icon="i-bi-x-lg" label="Close" variant="quiet" size="sm" onclick={() => (open = false)} />
			</header>
			{#if children}<div class="body">{@render children()}</div>{/if}
			{#if actions}<footer>{@render actions()}</footer>{/if}
		</aside>
	{/if}
{:else}
	<!-- Slides in from an edge over a dimmed page, for a side task. Traps focus and closes on Escape. -->
	<Overlay bind:open placement={side} {title} {children} {actions} {...rest} />
{/if}

<style>
	.docked {
		display: flex;
		flex-direction: column;
		width: 15rem;
		min-height: 0;
		background: var(--fc-bg);
		font-size: var(--fc-text-sm);
	}

	.left {
		border-right: 1px solid var(--fc-line);
	}

	.right {
		border-left: 1px solid var(--fc-line);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: calc(var(--fc-control) + 0.5rem);
		padding: 0 var(--fc-space-1) 0 var(--fc-space-3);
		border-bottom: 1px solid var(--fc-line);
	}

	h2 {
		margin: 0;
		font: 500 var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.body {
		flex: 1;
		min-height: 0;
		padding: var(--fc-space-2);
		overflow-y: auto;
	}

	footer {
		display: flex;
		justify-content: flex-end;
		gap: var(--fc-space-2);
		padding: var(--fc-space-3);
		border-top: 1px solid var(--fc-line);
	}
</style>
