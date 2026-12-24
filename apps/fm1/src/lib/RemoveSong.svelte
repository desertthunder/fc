<script lang="ts">
	import { Button, Dialog } from '@fc/ui';

	let { name, onremove }: { name: string; onremove: () => void } = $props();

	let open = $state(false);

	function confirm() {
		open = false;
		onremove();
	}
</script>

<Dialog title="Remove {name}?" description="This deletes the song and its settings from this browser." bind:open>
	{#snippet trigger(props)}<Button variant="quiet" {...props}>Remove</Button>{/snippet}
	{#snippet actions()}
		<Button onclick={() => (open = false)}>Cancel</Button>
		<Button variant="primary" onclick={confirm}>Remove</Button>
	{/snippet}
</Dialog>
