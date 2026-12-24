<script lang="ts">
	import type { AudioInputState } from '@fc/input';
	import { Button, Notice } from '@fc/ui';

	type Props = {
		state: AudioInputState;
		/** The name of the open input, when no sound comes from it. */
		silentInput?: string;
		/** Whether the browser is known to allow the input, so that it does not ask the visitor. */
		isAllowed: boolean;
		onopen: () => void;
	};

	let { state, silentInput, isAllowed, onopen }: Props = $props();

	const PROBLEMS: Partial<Record<AudioInputState, { title: string; text: string }>> = {
		blocked: {
			title: 'The microphone is blocked',
			text: "The browser calls the FM-1's USB sound a microphone. Allow it in the browser's settings for this site, then try again."
		},
		none: { title: 'No input was found', text: 'Plug in the FM-1 by USB, then try again.' },
		failed: { title: 'The input did not open', text: 'Check that no other app is using it, then try again.' },
		lost: { title: 'The input was disconnected', text: 'Plug it back in, then try again.' }
	};
	const problem = $derived(PROBLEMS[state]);
</script>

{#if state === 'unsupported'}
	<Notice tone="warning" title="This browser cannot record">
		Use a current version of Chrome, Edge, Firefox or Safari, outside a private window.
	</Notice>
{:else if !isAllowed && (state === 'idle' || state === 'asking')}
	<Notice title="Allow the microphone to record">
		The browser calls the FM-1's USB sound a microphone. The page records only while the Record tab is open.
		{#snippet actions()}<Button disabled={state === 'asking'} onclick={onopen}>Allow</Button>{/snippet}
	</Notice>
{:else if problem}
	<Notice tone="warning" title={problem.title}>
		{problem.text}
		{#snippet actions()}<Button onclick={onopen}>Try again</Button>{/snippet}
	</Notice>
{:else if silentInput}
	<Notice tone="warning" title="No sound is coming from {silentInput}">
		Check that this firmware sends sound over USB, or pick another input under Sound from.
	</Notice>
{/if}
