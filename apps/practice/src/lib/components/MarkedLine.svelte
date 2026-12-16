<!--
	@component
	A line of a search result, with the words that matched in bold.
-->
<script lang="ts">
	import type { LinePart } from '#lib/search/text.js';

	let { parts }: { parts: readonly LinePart[] } = $props();
</script>

{#each parts as part, i (i)}{#if part.marked}<b>{part.text}</b>{:else}{part.text}{/if}{/each}
