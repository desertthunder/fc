import { expect, it } from 'vitest';
import { EXAMPLE_SONG } from './example-song';
import { SongSteps } from './song-steps.svelte';

it('marks a step as done only when it is finished, not when it is skipped', () => {
	const song = new SongSteps(EXAMPLE_SONG);
	const [first, second] = song.steps;
	song.finishStep();
	song.goTo(song.index + 1);
	expect(song.index).toBe(2);
	expect(song.done.has(first?.id ?? '')).toBe(true);
	expect(song.done.has(second?.id ?? '')).toBe(false);
});

it('stays on the last step when it is finished', () => {
	const song = new SongSteps(EXAMPLE_SONG);
	song.goTo(song.steps.length);
	const last = song.step;
	song.finishStep();
	expect(song.step).toBe(last);
	expect(song.isLast).toBe(true);
	expect(song.done.has(last.id)).toBe(true);
});
