<script lang="ts">
	import { TextField } from '@fc/ui';

	type Props = { label: string; value: number; min: number; max: number; onchange: (value: number) => void };

	let { label, value, min, max, onchange }: Props = $props();

	/** What is typed. It is empty while the field holds no number. */
	let typed = $derived<number | null | undefined>(value);

	/** Takes the typed number once it is finished, so a half typed one changes nothing. */
	const commit = () => {
		const next = typeof typed === 'number' ? Math.min(max, Math.max(min, Math.round(typed))) : value;
		typed = next;
		if (next !== value) onchange(next);
	};
</script>

<TextField
	{label}
	type="number"
	{min}
	{max}
	step="1"
	bind:value={() => typed ?? '', (next) => (typed = typeof next === 'number' ? next : undefined)}
	onchange={commit} />
