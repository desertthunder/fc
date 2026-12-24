<script lang="ts">
	import { Button } from '@fc/ui';
	import type { Snippet } from 'svelte';
	import type { LsdjSong } from '#lib/lsdj-song.js';
	import type { SongPlayer } from '#lib/song-player.svelte.js';

	/** Plays one bar, or the whole song when `bar` is left out. */
	let { player, fitted, bar, children }: { player: SongPlayer; fitted: LsdjSong; bar?: number; children: Snippet } =
		$props();

	const isPlaying = $derived(player.playing !== undefined && player.playing.bar === bar);
</script>

{#if isPlaying}
	<Button icon="i-bi-stop-fill" onclick={() => player.stop()}>Stop</Button>
{:else}
	<Button icon="i-bi-play-fill" onclick={() => player.play(fitted, bar)}>{@render children()}</Button>
{/if}
