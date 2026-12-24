import { expect, it } from 'vitest';
import { loopFrom, readSettings, startSettings } from './play-settings';
import { timeSong } from './song-timeline';
import { note, songOf } from './testing/songs';

it('starts a loop of four bars, or fewer at the end of the song', () => {
	expect(loopFrom(5, undefined, 32)).toEqual({ from: 5, to: 8 });
	expect(loopFrom(31, undefined, 32)).toEqual({ from: 31, to: 32 });
});

it('keeps the last bar while it comes after the first', () => {
	expect(loopFrom(6, { from: 5, to: 8 }, 32)).toEqual({ from: 6, to: 8 });
	expect(loopFrom(9, { from: 5, to: 8 }, 32)).toEqual({ from: 9, to: 12 });
});

it('reads settings back, and starts anew each one that does not fit the song', () => {
	const timeline = timeSong(songOf([[note(48, 0, 8)], [note(72, 0)]]));
	const settings = { ...startSettings(timeline), part: 'track-1', loop: { from: 2, to: 2 }, speed: 45, hasClick: true };
	expect(readSettings(JSON.parse(JSON.stringify(settings)), timeline)).toEqual(settings);

	for (const saved of [undefined, null, 'x', { part: 'track-2', speed: 47, mode: 'x', plays: 1, hasCountIn: 0 }])
		expect(readSettings(saved, timeline)).toEqual(startSettings(timeline));
	for (const loop of [{ from: 1, to: 3 }, { from: 0, to: 1 }, { from: 2, to: 1 }, { from: 1.5, to: 2 }, { from: 1 }])
		expect(readSettings({ loop }, timeline).loop).toBeUndefined();
});
