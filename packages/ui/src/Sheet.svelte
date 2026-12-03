<script lang="ts">
	import type { Snippet } from 'svelte';
	import Overlay from './internal/Overlay.svelte';

	type Props = {
		open?: boolean;
		title: string;
		description?: string;
		/** A button that opens the sheet. Spread the given props onto it. */
		trigger?: Snippet<[Record<string, unknown>]>;
		actions?: Snippet;
		children?: Snippet;
	};

	let { open = $bindable(false), ...rest }: Props = $props();
</script>

<!-- Rises from the bottom on phones, for a short list of actions. Drag the handle down, or tap it, to close. -->
<Overlay bind:open placement="bottom" {...rest} />
