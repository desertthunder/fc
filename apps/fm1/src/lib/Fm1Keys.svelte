<script lang="ts" module>
	import { KEY_COUNT } from './note-map';

	/** Names from F, the FM-1's lowest key, as a screen reader says them. */
	const NAMES = ['F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B', 'C', 'C sharp', 'D', 'D sharp', 'E'];

	const KEYS = Array.from({ length: KEY_COUNT }, (_, key) => ({ key, name: NAMES[key % 12] }));
	const WHITE_KEYS = KEYS.filter(({ name }) => name.length === 1);
	/** Each black key with the number of white keys to its left, which is where its middle sits. */
	const BLACK_KEYS = KEYS.filter(({ name }) => name.length > 1).map(({ key, name }) => ({
		key,
		name,
		position: WHITE_KEYS.filter((white) => white.key < key).length
	}));

	/** The keys by name and place, since each name is on two or three of them. */
	const listKeys = (keys: readonly number[]): string =>
		KEYS.filter(({ key }) => keys.includes(key))
			.map(({ key, name }) => `${name} (key ${key + 1})`)
			.join(', ');
</script>

<script lang="ts">
	type Props = {
		/** The keys for the player to press now, from 0 at the lowest. */
		pressed?: readonly number[];
		/** The keys of the notes the page plays now. */
		played?: readonly number[];
	};

	let { pressed = [], played = [] }: Props = $props();

	const label = $derived.by(() => {
		const parts = [`The FM-1's ${KEY_COUNT} keys, F to G.`];
		const toPress = listKeys(pressed);
		const pagePlays = listKeys(played);
		if (toPress) parts.push(`Press ${toPress}.`);
		if (pagePlays) parts.push(`The page plays ${pagePlays}.`);
		return parts.join(' ');
	});
</script>

{#snippet marks(key: number)}
	{#if played.includes(key)}<span class="dot"></span>{/if}
	{#if pressed.includes(key)}<span class="bar"></span>{/if}
{/snippet}

<!-- A pressed key has a bar and a key the page plays has a dot, so neither is told by its color alone. -->
<div class="keys" role="img" aria-label={label} style:--whites={WHITE_KEYS.length}>
	{#each BLACK_KEYS as { key, position } (key)}
		<span class={['key', 'black', { pressed: pressed.includes(key) }]} style:--position={position}>
			{@render marks(key)}
		</span>
	{/each}
	{#each WHITE_KEYS as { key, name }, index (key)}
		<span class={['key', 'white', { pressed: pressed.includes(key) }]} style:--position={index + 0.5}>
			{@render marks(key)}
			<span class="name">{name}</span>
		</span>
	{/each}
</div>

<style>
	.keys {
		position: relative;
		height: var(--fm1-keys-height, 9.375rem);
	}

	.key {
		--slot: calc(100% / var(--whites));
		position: absolute;
		left: calc(var(--position) * var(--slot));
		width: calc(var(--slot) - 4px);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--fc-space-1);
		box-sizing: border-box;
		border-radius: 6px;
		translate: -50%;
	}

	.white {
		top: 42%;
		bottom: 0;
		justify-content: flex-end;
		padding-bottom: 6px;
		background: var(--fc-key-white);
		color: var(--fc-key-black);
	}

	.black {
		top: 0;
		height: 36%;
		justify-content: center;
		border: 1px solid var(--fc-edge);
		background: var(--fc-raised);
		color: var(--fc-key-white);
	}

	.pressed {
		background: var(--fc-accent);
		color: var(--fc-on-light);
	}

	.black.pressed {
		border-color: var(--fc-blue-light);
	}

	.name {
		font: 500 var(--fc-text-xs) / 1.5 var(--fc-font-ui);
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: currentColor;
	}

	.bar {
		width: 60%;
		height: 4px;
		border-radius: 2px;
		background: currentColor;
	}
</style>
