import { describe, expect, it } from 'vitest';
import { readMidiFile } from './midi-file';
import { secondsAt } from './timing';
import { type PlayedNote, writeMidiFile } from './write-midi-file';

const note = (pitch: number, start: number, length: number, channel = 0): PlayedNote => ({
	pitch,
	channel,
	velocity: 100,
	start,
	length
});

/** The notes a program reads from the file, with their times in seconds. */
const readBack = (notes: readonly PlayedNote[]) => {
	const result = readMidiFile(writeMidiFile('Take 1', notes), 'take.mid');
	if (!result.ok) throw new Error(result.refusal.title);
	const { song } = result;
	return song.tracks.flatMap(({ notes }) =>
		notes.map(({ pitch, channel, start, length }) => ({
			pitch,
			channel,
			start: secondsAt(song, start),
			end: secondsAt(song, start + length)
		}))
	);
};

/** Checks that the same notes come back, each within half a millisecond. */
const expectSame = (notes: readonly PlayedNote[]) => {
	const read = readBack(notes);
	expect(read.map(({ pitch, channel }) => [pitch, channel])).toEqual(
		notes.map(({ pitch, channel }) => [pitch, channel])
	);
	for (const [index, { start, length }] of notes.entries()) {
		expect(Math.abs(read[index].start - start)).toBeLessThan(0.0005);
		expect(Math.abs(read[index].end - start - length)).toBeLessThan(0.0005);
	}
};

describe('writeMidiFile', () => {
	it('keeps the notes and their times to the millisecond', () => {
		expectSame([note(60, 0, 0.5), note(64, 0.1234, 0.0171), note(67, 0.1234, 3.3337), note(0, 1.0009, 1)]);
	});

	it('keeps times an hour in, and after a long rest', () => {
		expectSame([note(127, 0.0101, 0.25), note(60, 3600.1237, 12.3456)]);
	});

	it('keeps the channels apart, also at one pitch', () => {
		expectSame([note(36, 0, 1), note(38, 2, 1), note(36, 0.5, 1, 9), note(36, 1.75, 1, 15)]);
	});

	it('keeps a pitch that starts again at the moment it ends', () => {
		expectSame([note(60, 0, 0.5), note(60, 0.5, 0.5), note(60, 1, 0.25)]);
	});

	it('ends a note where the same key is hit again, and lets the second ring', () => {
		const [first, second] = readBack([note(60, 0, 2), note(60, 1, 3)]);
		expect(first).toMatchObject({ start: 0, end: 1 });
		expect(second).toMatchObject({ start: 1, end: 4 });
	});

	it('takes the notes in any order', () => {
		expect(readBack([note(64, 1, 1), note(60, 0, 1)]).map(({ pitch }) => pitch)).toEqual([60, 64]);
	});

	it('writes one track at 120 BPM, with its name and the velocities', () => {
		const file = writeMidiFile('Idé', [{ ...note(60, 0, 0.5, 2), velocity: 37 }]);
		const result = readMidiFile(file, 'take.mid');
		expect(result.ok && result.song).toMatchObject({ tempos: [{ beat: 0, bpm: 120 }], tracks: [{ name: 'Idé' }] });
		expect([...file.slice(8, 12)]).toEqual([0, 0, 0, 1]);
		// The note on, 960 ticks, the note off and the end of the track.
		expect([...file.slice(-13)]).toEqual([0, 0x92, 60, 37, 0x87, 0x40, 0x82, 60, 0, 0, 0xff, 0x2f, 0]);
	});
});
