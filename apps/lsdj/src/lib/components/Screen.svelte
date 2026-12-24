<script lang="ts">
	import { type LsdjScreen, MAP_PLACES } from '#lib/lsdj-screen.js';
	import type { Channel } from '#lib/lsdj-song.js';
	import { mapLines, viewScreen } from '#lib/screen-view.js';
	import ScreenText from './ScreenText.svelte';

	type Props = { screen: LsdjScreen; tempo: number; channel?: Channel };

	let { screen, tempo, channel }: Props = $props();

	const view = $derived(viewScreen(screen, tempo, channel));

	/** Puts the row with the cursor in the middle of the rows in view, or as near to it as they scroll. */
	const showCursor = (rows: HTMLElement) => {
		// Read here, so the rows scroll again when another screen opens.
		void view;
		const cursor = rows.querySelector<HTMLElement>('[data-cursor]');
		rows.scrollTop = cursor ? cursor.offsetTop - (rows.clientHeight - cursor.offsetHeight) / 2 : 0;
	};
</script>

<div class="screen">
	<div class="text">
		<div aria-hidden="true">{view.title}</div>
		<div aria-hidden="true">{channel}</div>
		<!-- The rows take focus so that the arrow keys scroll them. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="rows" role="img" aria-label={view.description} tabindex="0" {@attach showCursor}>
			{#each view.lines as line, row (row)}<ScreenText {line} />{/each}
		</div>
		<div class="side" aria-hidden="true">
			<div>T{tempo}</div>
			<div>
				{#each mapLines(MAP_PLACES[screen.name]) as line, row (row)}<ScreenText {line} />{/each}
			</div>
		</div>
	</div>
</div>

<style>
	.screen {
		container-type: size;
		aspect-ratio: 1;
		width: 100%;
		border-radius: var(--fc-radius-lg);
		background: var(--fc-bg);
	}

	.text {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-rows: auto minmax(0, 1fr);
		gap: 0 0.375rem;
		height: 100%;
		padding: 0.75rem 0.625rem 0.75rem 0.75rem;
		color: var(--fc-fg);
		/* LSDj's screen is 20 characters wide, and a character of Geist Mono is 0.6em. The 2rem hold the padding and the
		   gap. The line height leaves part of a row in view at the bottom, which shows that there is more. */
		font: 500 calc((100cqw - 2rem) / 12) / 1.45 var(--fc-font-mono);
		white-space: nowrap;
	}

	.rows {
		position: relative;
		overflow: hidden scroll;
		scrollbar-width: thin;
		scrollbar-color: var(--fc-muted) transparent;
	}

	.side {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
</style>
