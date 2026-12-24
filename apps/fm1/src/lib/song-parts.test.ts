import { describe, expect, it } from 'vitest';
import { listParts, numberRepeats, proposePart } from './song-parts';
import { timeSong } from './song-timeline';
import { DRUMS, note, songOf } from './testing/songs';

const drums = [note(36, 0, 1, DRUMS)];

describe('the parts of a song', () => {
	it('starts with a hand when one track has all the notes', () => {
		expect(proposePart(timeSong(songOf([[note(48, 0), note(60, 1)], drums])))).toBe('right');
		expect(proposePart(timeSong(songOf([[note(48, 0)]])))).toBe('left');
	});

	it('starts with the first track that is not drums when there are several', () => {
		expect(proposePart(timeSong(songOf([drums, [note(60, 0)], [note(48, 0)]])))).toBe('track-1');
	});

	it('lists the hands that have notes and the tracks that are not drums', () => {
		const parts = listParts(timeSong(songOf([drums, [note(60, 0)], [note(72, 0)]])));
		expect(parts.map(({ value }) => value)).toEqual(['right', 'track-1', 'track-2']);
	});

	it('offers drums when there is nothing else', () => {
		const timeline = timeSong(songOf([drums]));
		expect(listParts(timeline).map(({ value }) => value)).toEqual(['track-0']);
		expect(proposePart(timeline)).toBe('track-0');
	});

	it('tells repeated names apart', () => {
		expect(numberRepeats(['Piano', 'Bass', 'Piano', 'Piano'])).toEqual(['Piano', 'Bass', 'Piano (2)', 'Piano (3)']);
	});
});
