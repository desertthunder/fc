import type { Note, Song } from '@fc/midi-file';
import { STOCK_NOTE_MAP } from '../note-map.ts';
import { type BarLoop, buildPassage, type Passage } from '../passage.ts';
import type { Part } from '../song-parts.ts';
import { timeSong } from '../song-timeline.ts';

export const DRUMS = 9;

export const note = (pitch: number, start: number, length = 1, channel = 0): Note => ({
	pitch,
	start,
	length,
	channel
});

/** A song at 60 BPM in 4/4, so that a beat is a second and a bar is four. */
export const songOf = (tracks: readonly (readonly Note[])[], changes: Partial<Song> = {}): Song => ({
	name: 'Test',
	tracks: tracks.map((notes, index) => ({ name: `Track ${index + 1}`, channel: notes[0]?.channel ?? 0, notes })),
	tempos: [{ beat: 0, bpm: 60 }],
	meters: [{ beat: 0, numerator: 4, denominator: 4 }],
	ticksPerBeat: 96,
	...changes
});

/** The passage of a song where the player plays the first track, unless `part` says otherwise. */
export const passageOf = (
	tracks: readonly (readonly Note[])[],
	{ part = 'track-0', loop }: { part?: Part; loop?: BarLoop } = {}
): Passage => buildPassage(timeSong(songOf(tracks)), part, STOCK_NOTE_MAP, loop);
