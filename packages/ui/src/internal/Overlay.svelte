<script lang="ts">
	import { Dialog } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import IconButton from '../IconButton.svelte';

	type Props = {
		open?: boolean;
		/** Where the overlay sits: centered, against a side, or rising from the bottom. */
		placement: 'center' | 'left' | 'right' | 'bottom';
		/** Makes a centered overlay wider. */
		wide?: boolean;
		title: string;
		description?: string;
		/** A button that opens the overlay. Spread the given props onto it. */
		trigger?: Snippet<[Record<string, unknown>]>;
		/** Buttons at the bottom, such as cancel and confirm. */
		actions?: Snippet;
		children?: Snippet;
	};

	let {
		open = $bindable(false),
		placement,
		wide = false,
		title,
		description,
		trigger,
		actions,
		children
	}: Props = $props();

	/** Pixels the sheet has been dragged down, while a drag is in progress. */
	let drag = $state<number | null>(null);
	let startY = 0;

	const CLOSE_AFTER = 80;

	const dragStart = (event: PointerEvent) => {
		startY = event.clientY;
		drag = 0;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	};

	const dragMove = (event: PointerEvent) => {
		if (drag !== null) drag = Math.max(0, event.clientY - startY);
	};

	/** A drag ends with a click on the handle; that click must not count as a tap to close. */
	let dragged = false;

	const dragEnd = () => {
		dragged = drag !== null && drag > 4;
		if (drag !== null && drag > CLOSE_AFTER) open = false;
		drag = null;
	};

	const tap = () => {
		if (!dragged) open = false;
		dragged = false;
	};
</script>

<Dialog.Root bind:open>
	{#if trigger}
		<Dialog.Trigger>
			{#snippet child({ props })}
				{@render trigger(props)}
			{/snippet}
		</Dialog.Trigger>
	{/if}
	<Dialog.Portal>
		<Dialog.Overlay class="fc-scrim" />
		<Dialog.Content
			class={['fc-overlay', `fc-overlay-${placement}`, { 'fc-overlay-wide': wide }]}
			style={drag ? `translate: 0 ${drag}px; transition: none` : undefined}>
			{#if placement === 'bottom'}
				<button
					type="button"
					class="grab"
					aria-label="Close"
					onclick={tap}
					onpointerdown={dragStart}
					onpointermove={dragMove}
					onpointerup={dragEnd}
					onpointercancel={dragEnd}>
					<span></span>
				</button>
			{/if}
			<header>
				<Dialog.Title class="fc-overlay-title">{title}</Dialog.Title>
				{#if placement === 'left' || placement === 'right'}
					<Dialog.Close>
						{#snippet child({ props })}
							<IconButton icon="i-bi-x-lg" label="Close" variant="quiet" size="sm" {...props} />
						{/snippet}
					</Dialog.Close>
				{/if}
			</header>
			{#if description}<Dialog.Description class="fc-overlay-description">{description}</Dialog.Description>{/if}
			{#if children}<div class="body">{@render children()}</div>{/if}
			{#if actions}<footer>{@render actions()}</footer>{/if}
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	:global(.fc-scrim) {
		position: fixed;
		inset: 0;
		z-index: 40;
		background: rgb(0 0 0 / 0.6);
		animation: fc-fade var(--fc-base) var(--fc-ease);
	}

	:global(.fc-scrim[data-state='closed']) {
		animation: fc-fade-out var(--fc-fast) var(--fc-ease) forwards;
	}

	:global(.fc-overlay) {
		position: fixed;
		z-index: 41;
		display: flex;
		flex-direction: column;
		border: 1px solid var(--fc-edge);
		background: var(--fc-bg);
		color: var(--fc-fg);
		font: var(--fc-text-sm) var(--fc-font-ui);
		/* A title can hold the name of a file. */
		overflow-wrap: anywhere;
		outline: 0;
	}

	/* Dialog: centered, scales up from 96%. */
	:global(.fc-overlay-center) {
		top: 50%;
		left: 50%;
		translate: -50% -50%;
		width: min(24rem, calc(100vw - 2rem));
		max-height: calc(100dvh - 2rem);
		padding: var(--fc-space-4);
		border-radius: var(--fc-radius-lg);
		animation: fc-pop var(--fc-base) var(--fc-ease);
	}

	:global(.fc-overlay-wide) {
		width: min(40rem, calc(100vw - 2rem));
	}

	:global(.fc-overlay-center[data-state='closed']) {
		animation: fc-fade-out var(--fc-fast) var(--fc-ease) forwards;
	}

	/* Drawer: full height against one side, slides in from that edge. */
	:global(.fc-overlay-left),
	:global(.fc-overlay-right) {
		top: 0;
		bottom: 0;
		width: min(20rem, calc(100vw - 3rem));
		border-width: 0;
	}

	:global(.fc-overlay-left) {
		left: 0;
		border-right-width: 1px;
		--fc-from: -100% 0;
	}

	:global(.fc-overlay-right) {
		right: 0;
		border-left-width: 1px;
		--fc-from: 100% 0;
	}

	/* Sheet: rises from the bottom, for phones. */
	:global(.fc-overlay-bottom) {
		right: 0;
		bottom: 0;
		left: 0;
		max-height: calc(100dvh - 3rem);
		padding: 0 var(--fc-space-3) var(--fc-space-4);
		border-width: 1px 0 0;
		border-radius: var(--fc-radius-lg) var(--fc-radius-lg) 0 0;
		--fc-from: 0 100%;
	}

	:global(.fc-overlay-left),
	:global(.fc-overlay-right),
	:global(.fc-overlay-bottom) {
		animation: fc-slide var(--fc-base) var(--fc-ease);
	}

	:global(.fc-overlay-left[data-state='closed']),
	:global(.fc-overlay-right[data-state='closed']),
	:global(.fc-overlay-bottom[data-state='closed']) {
		animation: fc-slide-out var(--fc-fast) ease-in forwards;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--fc-space-2);
	}

	:global(.fc-overlay-left) header,
	:global(.fc-overlay-right) header {
		min-height: calc(var(--fc-control) + 0.5rem);
		padding: 0 var(--fc-space-1) 0 var(--fc-space-3);
		border-bottom: 1px solid var(--fc-line);
	}

	:global(.fc-overlay-title) {
		margin: 0;
		font: 500 var(--fc-text-lg) var(--fc-font-ui);
	}

	:global(.fc-overlay-left .fc-overlay-title),
	:global(.fc-overlay-right .fc-overlay-title) {
		font: 500 var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	:global(.fc-overlay-description) {
		margin: var(--fc-space-2) 0 0;
		color: var(--fc-muted);
	}

	:global(.fc-overlay-left .fc-overlay-description),
	:global(.fc-overlay-right .fc-overlay-description) {
		margin: var(--fc-space-3) var(--fc-space-3) 0;
	}

	.body {
		min-height: 0;
		margin-top: var(--fc-space-3);
		overflow-y: auto;
	}

	:global(.fc-overlay-left) .body,
	:global(.fc-overlay-right) .body {
		flex: 1;
		margin: 0;
		padding: var(--fc-space-2);
	}

	footer {
		display: flex;
		justify-content: flex-end;
		gap: var(--fc-space-2);
		margin-top: var(--fc-space-4);
	}

	:global(.fc-overlay-left) footer,
	:global(.fc-overlay-right) footer {
		margin: 0;
		padding: var(--fc-space-3);
		border-top: 1px solid var(--fc-line);
	}

	.grab {
		display: grid;
		place-items: center;
		align-self: center;
		width: 4rem;
		height: 1.5rem;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: grab;
		touch-action: none;
	}

	.grab span {
		width: 2rem;
		height: 4px;
		border-radius: var(--fc-radius-sm);
		background: var(--fc-edge);
	}

	@keyframes -global-fc-fade {
		from {
			opacity: 0;
		}
	}

	@keyframes -global-fc-fade-out {
		to {
			opacity: 0;
		}
	}

	@keyframes -global-fc-pop {
		from {
			opacity: 0;
			scale: 0.96;
		}
	}

	@keyframes -global-fc-slide {
		from {
			translate: var(--fc-from);
		}
	}

	@keyframes -global-fc-slide-out {
		to {
			translate: var(--fc-from);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.fc-scrim),
		:global(.fc-overlay) {
			animation: none !important;
		}
	}
</style>
