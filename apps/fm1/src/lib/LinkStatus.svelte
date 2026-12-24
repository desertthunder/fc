<script lang="ts">
	import { Button } from '@fc/ui';
	import { fm1 } from './fm1-link.svelte';
	import SetUpKeys from './SetUpKeys.svelte';

	type Props = {
		/** Whether to offer Set up keys. */
		hasSetup: boolean;
	};

	let { hasSetup }: Props = $props();
</script>

<div class="status">
	<span class="state" role="status">
		<span class={['mark', { linked: fm1.isLinked }]} aria-hidden="true"></span>
		{fm1.isLinked ? 'FM-1 linked' : 'No FM-1 linked'}
	</span>
	{#if hasSetup && (fm1.isLinked || fm1.unknownDevices.length > 0)}
		<Button variant="quiet" onclick={() => fm1.openSetup()}>Set up keys</Button>
	{/if}
</div>

<SetUpKeys />

<style>
	.status {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		min-height: var(--fc-control-touch);
	}

	.state {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		font-size: var(--fc-text-sm);
		white-space: nowrap;
	}

	/* A line of its own under the tabs. */
	@media (max-width: 56rem) {
		.status {
			flex: 1 0 100%;
			justify-content: space-between;
		}
	}

	/* Hollow or filled, so that the color is not alone in saying it. */
	.mark {
		box-sizing: border-box;
		width: 10px;
		height: 10px;
		border: 2px solid var(--fc-muted);
		border-radius: 50%;
	}

	.linked {
		border-color: var(--fc-green);
		background: var(--fc-green);
	}
</style>
