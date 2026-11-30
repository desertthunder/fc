<script lang="ts">
	type Props = {
		/** Text between the parentheses, after the lambda. */
		label?: string;
	};

	let { label = 'functional composer' }: Props = $props();
</script>

<span class="watermark">(λ {label})</span>

<style>
	.watermark {
		font-family: var(--fc-font-mono, ui-monospace, monospace);
		color: var(--fc-muted, currentColor);
		white-space: nowrap;
	}
</style>
