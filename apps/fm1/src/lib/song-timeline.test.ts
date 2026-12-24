import { describe, expect, it } from 'vitest';
import { timeSong } from './song-timeline';
import { DRUMS, note, songOf } from './testing/songs';

describe('timeSong', () => {
	it('gives notes, bars and beats their times across a tempo change', () => {
		const song = songOf([[note(60, 3, 2)], [note(36, 0, 1, DRUMS)]], {
			tempos: [
				{ beat: 0, bpm: 60 },
				{ beat: 4, bpm: 120 }
			]
		});
		const { bars, tracks } = timeSong(song);
		expect(bars).toEqual([
			{ number: 1, start: 0, end: 4, beats: [0, 1, 2, 3] },
			{ number: 2, start: 4, end: 6, beats: [4, 4.5, 5, 5.5] }
		]);
		expect(tracks[0].notes).toEqual([{ pitch: 60, start: 3, end: 4.5 }]);
		expect(tracks.map(({ isDrums }) => isDrums)).toEqual([false, true]);
	});

	it('counts the beats of each time signature', () => {
		const song = songOf([[note(60, 0, 7)]], {
			meters: [
				{ beat: 0, numerator: 4, denominator: 4 },
				{ beat: 4, numerator: 6, denominator: 8 }
			]
		});
		expect(timeSong(song).bars[1].beats).toEqual([4, 4.5, 5, 5.5, 6, 6.5]);
	});

	it('ends with the bar of the last note', () => {
		expect(timeSong(songOf([[note(60, 0, 4)]])).bars).toHaveLength(1);
		expect(timeSong(songOf([[note(60, 0, 4.1)]])).bars).toHaveLength(2);
	});

	it('gives up on a note that is absurdly far away', () => {
		expect(timeSong(songOf([[note(60, 0), note(60, 1e9)]])).bars.length).toBeLessThan(10_000);
	});
});
