import type { Song } from '@fc/midi-file';
import type { Channel, RowsPerBeat } from './lsdj-song';

/** The MIDI channel that General MIDI keeps for drums, counting from 0. */
const DRUM_CHANNEL = 9;
/** The row lengths to try, the most common first. */
const CANDIDATES: readonly RowsPerBeat[] = [4, 3, 8, 6];
/** How far notes may be from the nearest row on average, in rows, for a row length to fit them. */
const CLOSE_ENOUGH = 0.06;

/** Gives drums the noise channel, the lowest part the wave channel and the two highest parts the pulse channels. */
export const proposeChannels = (song: Song): (Channel | undefined)[] => {
	const highestFirst = song.tracks
		.filter(({ channel }) => channel !== DRUM_CHANNEL)
		.map((track) => ({
			track,
			meanPitch: track.notes.reduce((sum, { pitch }) => sum + pitch, 0) / Math.max(1, track.notes.length)
		}))
		.sort((one, two) => two.meanPitch - one.meanPitch)
		.map(({ track }) => track);
	const lowest = highestFirst.length > 1 ? highestFirst.pop() : undefined;
	return song.tracks.map((track) => {
		if (track.channel === DRUM_CHANNEL) return 'NOI';
		if (track === lowest) return 'WAV';
		if (track === highestFirst[0]) return 'PU1';
		return track === highestFirst[1] ? 'PU2' : undefined;
	});
};

/** The first row length that the notes start on, or the one they are closest to. */
export const proposeRowsPerBeat = (song: Song, channels: readonly (Channel | undefined)[]): RowsPerBeat => {
	const starts = song.tracks
		.filter((_, index) => channels[index])
		.flatMap(({ notes }) => notes.map(({ start }) => start));
	if (starts.length === 0) return 4;
	const candidates = CANDIDATES.map((rowsPerBeat) => {
		const distances = starts.map((start) => Math.abs(start * rowsPerBeat - Math.round(start * rowsPerBeat)));
		return { rowsPerBeat, mean: distances.reduce((sum, distance) => sum + distance, 0) / starts.length };
	});
	const closest = candidates.reduce((best, each) => (each.mean < best.mean ? each : best));
	return (candidates.find(({ mean }) => mean < CLOSE_ENOUGH) ?? closest).rowsPerBeat;
};
