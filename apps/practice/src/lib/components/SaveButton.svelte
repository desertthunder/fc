<script lang="ts">
	import { Button } from '@fc/ui';
	import { practice } from '#lib/practice.svelte.js';
	import { isSaved, removeSaved, saveDrill } from '#lib/progress.js';

	type Props = { drillId: string; size?: 'md' | 'sm' };

	let { drillId, size = 'md' }: Props = $props();

	const saved = $derived(isSaved(practice.data, drillId));
	const toggle = () => practice.update((data) => (saved ? removeSaved(data, drillId) : saveDrill(data, drillId)));
</script>

<!-- Saved is told by the word and the filled bookmark, not by color. -->
<Button
	{size}
	icon={saved ? 'i-bi-bookmark-fill' : 'i-bi-bookmark'}
	aria-pressed={saved}
	disabled={!practice.ready}
	onclick={toggle}>
	{saved ? 'Saved' : 'Save'}
</Button>
