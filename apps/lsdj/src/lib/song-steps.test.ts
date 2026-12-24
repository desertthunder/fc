import { describe, expect, it } from 'vitest';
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

describe('changing a setting', () => {
	it('fits the song again and starts over with no done marks when the numbers change', () => {
		const song = new SongSteps(EXAMPLE_SONG);
		const before = song.steps.length;
		song.finishStep();
		song.changeSettings({ lastBar: 4 });
		expect(song.fitted.bars).toEqual({ first: 1, last: 4 });
		expect(song.steps.length).toBeLessThan(before);
		expect(song.done.size).toBe(0);
		expect(song.index).toBe(0);
	});

	it('keeps the place and the done marks when there is nothing else to enter', () => {
		const song = new SongSteps(EXAMPLE_SONG);
		song.finishStep();
		// The melody never plays two notes at once.
		song.changeSettings({ overlaps: { ...song.settings.overlaps, PU1: 'lowest' } });
		expect(song.settings.overlaps.PU1).toBe('lowest');
		expect(song.done.size).toBe(1);
		expect(song.index).toBe(1);
	});

	it('keeps the settings changed before', () => {
		const song = new SongSteps(EXAMPLE_SONG);
		song.changeSettings({ transpose: 2 });
		song.changeSettings({ firstBar: 5 });
		expect(song.settings).toMatchObject({ transpose: 2, firstBar: 5 });
	});

	it('leaves only the steps that set up the song when no track has a channel', () => {
		const song = new SongSteps(EXAMPLE_SONG);
		song.goTo(song.steps.length);
		song.changeSettings({ trackChannels: [undefined, undefined, undefined] });
		expect(song.step.id).toBe('tempo');
		expect(song.fitted.songRows).toEqual([]);
	});
});
