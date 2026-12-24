<script lang="ts" module>
	import { KEY_LANES, WHITE_KEY_COUNT } from './key-lanes';
	import { KEY_COUNT } from './note-map';

	const WHITE_KEYS = KEY_LANES.filter(({ isBlack }) => !isBlack);
	const BLACK_KEYS = KEY_LANES.filter(({ isBlack }) => isBlack);

	/** The keys by name and place, since each name is on two or three of them. */
	const listKeys = (keys: readonly number[]): string =>
		KEY_LANES.filter(({ key }) => keys.includes(key))
			.map(({ key, letter, isBlack }) => `${letter}${isBlack ? ' sharp' : ''} (key ${key + 1})`)
			.join(', ');
</script>

<script lang="ts">
	type Props = {
		/** The keys for the player to press now, from 0 at the lowest. */
		pressed?: readonly number[];
		/** The keys the other hand plays now. */
		played?: readonly number[];
		/** A key to press before anything goes on. It has an outline. */
		asked?: number;
	};

	let { pressed = [], played = [], asked }: Props = $props();

	const label = $derived.by(() => {
		const parts = [`The FM-1's ${KEY_COUNT} keys, F to G.`];
		const toPress = listKeys(pressed);
		const otherHand = listKeys(played);
		if (asked !== undefined) parts.push(`Press ${listKeys([asked])}.`);
		if (toPress) parts.push(`Press ${toPress}.`);
		if (otherHand) parts.push(`The other hand plays ${otherHand}.`);
		return parts.join(' ');
	});
</script>

{#snippet marks(key: number)}
	{#if played.includes(key)}<span class="dot"></span>{/if}
	{#if pressed.includes(key)}<span class="bar"></span>{/if}
{/snippet}

<!-- A pressed key has a bar and a key of the other hand has a dot, so neither is told by its color alone. -->
<div class="keys" role="img" aria-label={label} style:--whites={WHITE_KEY_COUNT}>
	{#each BLACK_KEYS as { key, position } (key)}
		<span
			class={['key', 'black', { pressed: pressed.includes(key), asked: key === asked }]}
			style:--position={position}>
			{@render marks(key)}
		</span>
	{/each}
	{#each WHITE_KEYS as { key, letter, position } (key)}
		<span
			class={['key', 'white', { pressed: pressed.includes(key), asked: key === asked }]}
			style:--position={position}>
			{@render marks(key)}
			<span class="name">{letter}</span>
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

	.asked {
		outline: 3px solid var(--fc-yellow);
		outline-offset: 2px;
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
