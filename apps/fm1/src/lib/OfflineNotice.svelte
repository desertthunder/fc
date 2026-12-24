<script lang="ts">
	import { Notice } from '@fc/ui';
	import { onMount } from 'svelte';

	/** How many added songs are saved. */
	let { songCount }: { songCount: number } = $props();

	/** Whether the site is kept on the device. */
	let isKept = $state(false);

	onMount(() => {
		// Missing on an address without https.
		const workers = navigator.serviceWorker as ServiceWorkerContainer | undefined;
		void workers?.ready.then(() => (isKept = true));
	});
</script>

{#if isKept && songCount > 0}
	<Notice title="Ready to use offline">
		{songCount === 1 ? '1 song is' : `${songCount} songs are`} saved on this device.
	</Notice>
{/if}
