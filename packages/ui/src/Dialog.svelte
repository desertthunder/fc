<script lang="ts">
	import type { Snippet } from 'svelte';
	import Overlay from './internal/Overlay.svelte';

	type Props = {
		open?: boolean;
		title: string;
		description?: string;
		/** For steps or a picture that need more room than a question does. */
		wide?: boolean;
		/** A button that opens the dialog. Spread the given props onto it. */
		trigger?: Snippet<[Record<string, unknown>]>;
		/** Buttons at the bottom, such as cancel and confirm. */
		actions?: Snippet;
		children?: Snippet;
	};

	let { open = $bindable(false), ...rest }: Props = $props();
</script>

<!-- Centered over a dimmed page, for a decision. Traps focus and closes on Escape. -->
<Overlay bind:open placement="center" {...rest} />
