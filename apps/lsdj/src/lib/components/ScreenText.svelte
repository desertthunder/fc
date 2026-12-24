<script lang="ts">
	import type { ScreenLine } from '#lib/screen-view.js';

	let { line }: { line: ScreenLine } = $props();
</script>

<div>
	{#each line as { text, marked }, index (index)}{#if marked}<b data-cursor>{text}</b>{:else}{text}{/if}{/each}
</div>

<style>
	div {
		white-space: pre;
	}

	b {
		background: var(--fc-fg);
		color: var(--fc-bg);
		font-weight: inherit;
	}
</style>
