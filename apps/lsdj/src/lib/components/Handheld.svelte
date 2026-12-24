<script lang="ts">
	import type { LsdjScreen } from '#lib/lsdj-screen.js';
	import type { Channel } from '#lib/lsdj-song.js';
	import { type Button, type Press, pressSentence } from '#lib/step-text.js';
	import Screen from './Screen.svelte';

	type Props = { screen: LsdjScreen; tempo: number; channel?: Channel; press: Press };

	let { screen, tempo, channel, press }: Props = $props();

	const isLit = (button: Button) => press.button === button || press.hold === button;
</script>

{#snippet key(button: Button, shape: string, icon?: string)}
	<span class="key {shape}" class:lit={isLit(button)} data-button={button}>
		{#if icon}<span class={icon}></span>{:else}{button}{/if}
	</span>
{/snippet}

<!-- A plain handheld. It carries no maker's name or logo. -->
<div class="body">
	<div class="bezel"><Screen {screen} {tempo} {channel} /></div>
	<!-- The line under the buttons says the same in words. -->
	<div class="keys" aria-hidden="true">
		<div class="pad">
			{@render key('Up', 'up', 'i-bi-arrow-up')}
			{@render key('Left', 'left', 'i-bi-arrow-left')}
			{@render key('Right', 'right', 'i-bi-arrow-right')}
			{@render key('Down', 'down', 'i-bi-arrow-down')}
		</div>
		<div class="round-keys">
			{@render key('B', 'round b')}
			{@render key('A', 'round')}
		</div>
		<div class="pills">
			{@render key('Select', 'pill')}
			{@render key('Start', 'pill')}
		</div>
	</div>
	<p>{pressSentence(press)}</p>
</div>

<style>
	.body {
		--body: #005c5c;
		--bezel: #003f3f;

		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.375rem;
		padding: 1.125rem 1.125rem 1.75rem;
		border-radius: 1rem 1rem 3.25rem;
		background: var(--body);
		color: var(--fc-fg);
	}

	.bezel {
		padding: 0.875rem;
		border-radius: 0.5rem 0.5rem 1.5rem;
		background: var(--bezel);
	}

	.keys {
		display: grid;
		grid-template-columns: auto auto;
		align-items: center;
		justify-content: space-between;
		gap: var(--fc-space-3);
	}

	.pad {
		display: grid;
		grid-template: repeat(3, 1.875rem) / repeat(3, 1.875rem);
	}

	.key {
		display: grid;
		place-items: center;
		/* --fc-edge is too dark on the body: the edge of a button needs 3:1. */
		border: 1px solid var(--fc-muted);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
		color: var(--fc-fg);
		font: 600 var(--fc-text-sm) var(--fc-font-ui);
	}

	/* The ring marks the button for someone who cannot tell the fills apart. */
	.lit {
		z-index: 1;
		border-color: var(--fc-blue-light);
		background: var(--fc-blue-light);
		color: var(--fc-on-light);
		outline: 2px solid var(--fc-fg);
		outline-offset: 2px;
	}

	.up {
		grid-area: 1 / 2;
	}

	.left {
		grid-area: 2 / 1;
	}

	.right {
		grid-area: 2 / 3;
	}

	.down {
		grid-area: 3 / 2;
	}

	.round-keys,
	.pills {
		display: flex;
		gap: var(--fc-space-3);
	}

	.round {
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 50%;
	}

	.b {
		margin-top: 1.125rem;
	}

	.pills {
		grid-column: 1 / -1;
		justify-content: center;
	}

	.pill {
		padding: 0.1875rem 0.625rem;
		border-radius: 0.75rem;
		font-weight: 500;
	}

	p {
		margin: 0;
		font-weight: 600;
		text-align: center;
	}
</style>
