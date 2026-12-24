import { describe, expect, it } from 'vitest';
import { type MidiFileResult, readMidiFile } from './midi-file';
import type { Song } from './song';

const TICKS = 96;

const ascii = (text: string): number[] => [...text].map((letter) => letter.charCodeAt(0));
const bigEndian = (value: number, size: number): number[] =>
	Array.from({ length: size }, (_, index) => Math.floor(value / 256 ** (size - 1 - index)) % 256);
const variable = (value: number): number[] =>
	value < 128 ? [value] : [...variable(Math.floor(value / 128)).map((byte) => byte | 0x80), value % 128];
const chunk = (tag: string, data: number[]): number[] => [...ascii(tag), ...bigEndian(data.length, 4), ...data];

/** An event `delta` ticks after the one before it. */
const event = (delta: number, ...data: number[]): number[] => [...variable(delta), ...data];
const meta = (delta: number, type: number, data: number[]): number[] =>
	event(delta, 0xff, type, ...variable(data.length), ...data);
const named = (name: string): number[] => meta(0, 0x03, ascii(name));
const tempo = (delta: number, bpm: number): number[] => meta(delta, 0x51, bigEndian(60_000_000 / bpm, 3));
const on = (delta: number, pitch: number, channel = 0): number[] => event(delta, 0x90 + channel, pitch, 100);
const off = (delta: number, pitch: number, channel = 0): number[] => event(delta, 0x80 + channel, pitch, 0);
const track = (...events: number[][]): number[] => chunk('MTrk', [...events.flat(), ...meta(0, 0x2f, [])]);

const header = (format: number, tracks: number, division = TICKS): number[] =>
	chunk('MThd', [...bigEndian(format, 2), ...bigEndian(tracks, 2), ...bigEndian(division, 2)]);
const file = (format: number, ...tracks: number[][]): number[] => [...header(format, tracks.length), ...tracks.flat()];

const read = (bytes: number[]): MidiFileResult => readMidiFile(Uint8Array.from(bytes), 'test.mid');
const songOf = (bytes: number[]): Song => {
	const result = read(bytes);
	if (!result.ok) throw new Error(`The file was refused: ${result.refusal.detail}`);
	return result.song;
};
const refusalOf = (bytes: number[]): string => {
	const result = read(bytes);
	if (result.ok) throw new Error('The file was read.');
	return `${result.refusal.title} ${result.refusal.detail}`;
};
const timesOf = (song: Song): number[][] =>
	song.tracks.flatMap(({ notes }) => notes.map(({ pitch, start, length }) => [pitch, start, length]));

const DAMAGED = 'This file could not be read. It is cut off or damaged. Choose another MIDI file.';

describe('tracks and notes', () => {
	it('reads two tracks with their names and notes', () => {
		const song = songOf(
			file(
				1,
				track(named('Lead'), on(0, 60), off(TICKS, 60), on(TICKS, 64), off(TICKS / 2, 64)),
				track(named('Drums'), on(0, 36, 9), off(TICKS / 4, 36, 9))
			)
		);
		expect(song.name).toBe('test.mid');
		expect(song.ticksPerBeat).toBe(TICKS);
		expect(song.tracks).toEqual([
			{
				name: 'Lead',
				channel: 0,
				notes: [
					{ pitch: 60, start: 0, length: 1, channel: 0 },
					{ pitch: 64, start: 2, length: 0.5, channel: 0 }
				]
			},
			{ name: 'Drums', channel: 9, notes: [{ pitch: 36, start: 0, length: 0.25, channel: 9 }] }
		]);
	});

	it('splits the channels of a format 0 file into tracks', () => {
		const events = [on(0, 48, 1), on(0, 72, 0), off(TICKS, 48, 1), off(0, 72, 0)];
		expect(songOf(file(0, track(...events))).tracks.map(({ name }) => name)).toEqual(['Channel 1', 'Channel 2']);
		expect(songOf(file(0, track(named('Song'), ...events))).tracks.map(({ name }) => name)).toEqual([
			'Song, channel 1',
			'Song, channel 2'
		]);
	});

	it('numbers a track with no name', () => {
		const song = songOf(file(1, track(tempo(0, 100)), track(on(0, 60), off(TICKS, 60))));
		expect(song.tracks.map(({ name }) => name)).toEqual(['Track 1']);
	});

	it('reads a name that is not UTF-8', () => {
		const name = meta(0, 0x03, [...ascii('Caf'), 0xe9]);
		expect(songOf(file(1, track(name, on(0, 60), off(TICKS, 60)))).tracks[0]?.name).toBe('Café');
	});

	it('reads running status, and a note-on with velocity 0 as a note-off', () => {
		const song = songOf(file(1, track(on(0, 60), event(TICKS, 60, 0), event(0, 62, 100), event(2 * TICKS, 62, 0))));
		expect(timesOf(song)).toEqual([
			[60, 0, 1],
			[62, 1, 2]
		]);
	});

	it('keeps running status across a meta event', () => {
		const song = songOf(file(1, track(on(0, 60), meta(0, 0x01, ascii('text')), event(TICKS, 60, 0))));
		expect(timesOf(song)).toEqual([[60, 0, 1]]);
	});

	it('skips the events it does not use', () => {
		const song = songOf(
			file(
				1,
				track(
					event(0, 0xf0, 2, 0x7e, 0xf7),
					event(0, 0xc0, 5),
					event(0, 0xb0, 7, 100),
					event(0, 0xd0, 9),
					on(200, 60),
					off(TICKS, 60)
				)
			)
		);
		expect(timesOf(song)).toEqual([[60, 200 / TICKS, 1]]);
	});

	it('ends a note when its pitch starts again, and gives the second note its own end', () => {
		const song = songOf(file(1, track(on(0, 60), on(TICKS, 60), off(TICKS, 60), off(TICKS, 60))));
		expect(timesOf(song)).toEqual([
			[60, 0, 1],
			[60, 1, 2]
		]);
	});

	it('ends a restarted note at the only note-off there is', () => {
		const song = songOf(file(1, track(on(0, 60), on(TICKS, 60), off(TICKS, 60), on(TICKS, 72), off(TICKS, 72))));
		expect(timesOf(song)).toEqual([
			[60, 0, 1],
			[60, 1, 1],
			[72, 3, 1]
		]);
	});

	it('restarts a note on the tick where the one before it ends', () => {
		const song = songOf(file(1, track(on(0, 60), on(TICKS, 60), off(0, 60), off(TICKS, 60))));
		expect(timesOf(song)).toEqual([
			[60, 0, 1],
			[60, 1, 1]
		]);
	});

	it('gives a length to a note that ends on the tick it starts', () => {
		const [note] = songOf(file(1, track(on(0, 36), off(0, 36)))).tracks[0]?.notes ?? [];
		expect(note?.length).toBeGreaterThan(0);
	});

	it('ends a note that is never let go at the end of its track', () => {
		expect(timesOf(songOf(file(1, track(on(0, 60), on(TICKS, 64), off(TICKS, 64)))))).toEqual([
			[60, 0, 2],
			[64, 1, 1]
		]);
	});
});

describe('tempos and time signatures', () => {
	const notes = track(on(0, 60), off(TICKS, 60));

	it('reads a tempo change', () => {
		const song = songOf(file(1, track(tempo(0, 100), tempo(4 * TICKS, 150)), notes));
		expect(song.tempos).toEqual([
			{ beat: 0, bpm: 100 },
			{ beat: 4, bpm: 150 }
		]);
	});

	it('keeps the last tempo set at a beat', () => {
		expect(songOf(file(1, track(tempo(0, 100), tempo(0, 150)), notes)).tempos).toEqual([{ beat: 0, bpm: 150 }]);
	});

	it('starts at 120 BPM in 4/4 until the file says otherwise', () => {
		const song = songOf(file(1, track(tempo(TICKS, 100), meta(3 * TICKS, 0x58, [6, 3, 24, 8])), notes));
		expect(song.tempos).toEqual([
			{ beat: 0, bpm: 120 },
			{ beat: 1, bpm: 100 }
		]);
		expect(song.meters).toEqual([
			{ beat: 0, numerator: 4, denominator: 4 },
			{ beat: 4, numerator: 6, denominator: 8 }
		]);
	});

	it('ignores a tempo and a time signature that cannot be', () => {
		const song = songOf(
			file(1, track(meta(0, 0x51, [0, 0, 0]), meta(0, 0x58, [0, 2, 24, 8]), meta(0, 0x58, [4, 200, 24, 8])), notes)
		);
		expect(song.tempos).toEqual([{ beat: 0, bpm: 120 }]);
		expect(song.meters).toEqual([{ beat: 0, numerator: 4, denominator: 4 }]);
	});
});

describe('refused files', () => {
	const complete = file(1, track(tempo(0, 100)), track(on(0, 60), off(TICKS, 60)));

	it.each([
		['an empty file', []],
		['a short text file', ascii('hi')],
		['a text file', ascii('This is not a song at all.')]
	])('refuses %s as not MIDI', (_, bytes) => {
		expect(refusalOf(bytes)).toBe(
			'This file could not be read. It is not a MIDI file. Choose a file that ends in .mid or .midi.'
		);
	});

	it('refuses a file with no notes', () => {
		const message = 'This file has no notes. Choose a MIDI file with at least one note.';
		expect(refusalOf(file(1, track(tempo(0, 100))))).toBe(message);
		expect(refusalOf(file(1))).toBe(message);
	});

	it('refuses a file cut off at any byte', () => {
		for (let length = 4; length < complete.length; length++) {
			expect(refusalOf(complete.slice(0, length)), `the first ${length} bytes`).toBe(DAMAGED);
		}
	});

	it.each([
		['an event that runs past its track', file(1, chunk('MTrk', [0, 0x90, 60]))],
		['a track that starts with no status', file(1, track(event(0, 60, 100)))],
		['a status byte where a pitch belongs', file(1, track(event(0, 0x90, 0x90, 60, 100)))],
		['a time that never ends', file(1, track([0xff, 0xff, 0xff, 0xff, 0x7f]))],
		['zero ticks in a beat', [...header(1, 1, 0), ...track(on(0, 60), off(TICKS, 60))]]
	])('refuses %s', (_, bytes) => {
		expect(refusalOf(bytes)).toBe(DAMAGED);
	});

	it('refuses a file that counts time in frames', () => {
		expect(refusalOf([...header(1, 1, 0xe7_28), ...track(on(0, 60), off(TICKS, 60))])).toContain('in frames');
	});

	it('refuses a format 2 file', () => {
		expect(refusalOf(file(2, track(on(0, 60), off(TICKS, 60))))).toContain('format 2');
	});

	it('reads a file with extra bytes at its end', () => {
		expect(songOf([...complete, 0, 0, 0])).toEqual(songOf(complete));
	});

	it('reads past a chunk it does not know', () => {
		const bytes = [...header(1, 1), ...chunk('XFIH', [1, 2, 3]), ...track(on(0, 60), off(TICKS, 60))];
		expect(timesOf(songOf(bytes))).toEqual([[60, 0, 1]]);
	});
});
