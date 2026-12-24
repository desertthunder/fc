import { barAt, secondsAt, type Song } from '@fc/midi-file';
import type { PartNote } from './octave-plan';

/** A bar of a song. Its times are in seconds from the start of the song. */
export type TimedBar = {
	/** The song's first bar is 1. */
	readonly number: number;
	readonly start: number;
	readonly end: number;
	/** When each beat of the bar is, in the note value the time signature counts. */
	readonly beats: readonly number[];
};

export type TimedTrack = { readonly name: string; readonly isDrums: boolean; readonly notes: readonly PartNote[] };

/** A song with its times in seconds. */
export type Timeline = {
	readonly name: string;
	readonly bars: readonly TimedBar[];
	readonly tracks: readonly TimedTrack[];
};

const DRUM_CHANNEL = 9;
/** Far more than any song has. A damaged file can hold a note millions of bars away. */
const MOST_BARS = 5000;
/** How far past a bar line a note may end, in beats, and still not need the next bar. */
const ROUNDING = 1e-6;

function timeBars(song: Song): TimedBar[] {
	const lastBeat = Math.max(...song.tracks.map(({ notes }) => latestEnd(notes)));
	const bars: TimedBar[] = [];
	for (let line = 0; line < lastBeat - ROUNDING && bars.length < MOST_BARS;) {
		const { number, length } = barAt(song, line);
		const denominator = song.meters.findLast(({ beat }) => beat <= line + ROUNDING)?.denominator ?? 4;
		const beats: number[] = [];
		for (let beat = 0; beat < length - ROUNDING; beat += 4 / denominator) beats.push(secondsAt(song, line + beat));
		bars.push({ number, start: secondsAt(song, line), end: secondsAt(song, line + length), beats });
		line += length;
	}
	return bars;
}

const latestEnd = (notes: Song['tracks'][number]['notes']): number =>
	notes.reduce((end, { start, length }) => Math.max(end, start + length), 0);

export const timeSong = (song: Song): Timeline => ({
	name: song.name,
	bars: timeBars(song),
	tracks: song.tracks.map(({ name, channel, notes }) => ({
		name,
		isDrums: channel === DRUM_CHANNEL,
		notes: notes.map(({ pitch, start, length }) => ({
			pitch,
			start: secondsAt(song, start),
			end: secondsAt(song, start + length)
		}))
	}))
});
