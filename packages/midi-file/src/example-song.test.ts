import { describe, expect, it } from 'vitest';
import { EXAMPLE_SONG } from './example-song';

const notesOf = (name: string) => EXAMPLE_SONG.tracks.find((track) => track.name === name)?.notes ?? [];

describe('the example song', () => {
	it('opens with the first bars of Ode to Joy', () => {
		const opening = notesOf('Melody').filter(({ start }) => start < 8);
		expect(opening.map(({ pitch }) => pitch)).toEqual([64, 64, 65, 67, 67, 65, 64, 62]);
		expect(opening.map(({ start }) => start)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
	});

	it('ends every part in the same bar', () => {
		const lastBars = EXAMPLE_SONG.tracks.map(({ notes }) =>
			Math.floor(Math.max(...notes.map(({ start, length }) => start + length)) / 4)
		);
		expect(new Set(lastBars).size).toBe(1);
	});

	it('sorts each track the way a file is read', () => {
		for (const { notes } of EXAMPLE_SONG.tracks) {
			expect(notes).toEqual([...notes].sort((one, two) => one.start - two.start || one.pitch - two.pitch));
		}
	});
});
