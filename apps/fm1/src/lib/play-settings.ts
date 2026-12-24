import type { BarLoop } from './passage';
import type { Mode } from './play-check';
import type { Part } from './song-parts';
import type { PagePlays } from './song-player.svelte';

/** What the player sets on the Play along page. */
export type PlaySettings = {
	/** Play along and Wait for me need a linked FM-1. Without one, the song runs as in Listen. */
	mode: Mode;
	part: Part;
	plays: PagePlays;
	/** In percent of the song's speed. */
	speed: number;
	loop: BarLoop | undefined;
	hasCountIn: boolean;
	hasClick: boolean;
	showsOther: boolean;
};

/** How many bars a new loop has. */
const LOOP_BARS = 4;

/** The loop after another first bar is picked. It keeps its last bar when that still comes after the first. */
export const loopFrom = (from: number, loop: BarLoop | undefined, barCount: number): BarLoop => ({
	from,
	to: loop && loop.to >= from ? loop.to : Math.min(from + LOOP_BARS - 1, barCount)
});
