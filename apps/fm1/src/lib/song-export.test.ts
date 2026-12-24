import { EXAMPLE_SONG } from '@fc/midi-file';
import { expect, it } from 'vitest';
import { startSettings } from './play-settings';
import { nameExport, readExport, UnusableFile, writeExport } from './song-export';
import { timeSong } from './song-timeline';
import { midiBytes } from './testing/midi-bytes';

const settings = { ...startSettings(timeSong(EXAMPLE_SONG)), part: 'right', speed: 75, loop: { from: 1, to: 1 } };

it('gives the same songs and settings when it is read again', () => {
	// Long enough to be written in more than one piece.
	const bytes = midiBytes(Array.from({ length: 9000 }, (_, index) => 60 + (index % 12)));
	const songs = [
		{ name: 'One', bytes, settings },
		{ name: 'Two', bytes: midiBytes([64]) }
	];
	const read = readExport(writeExport({ songs, example: settings }));
	expect(read).toEqual({ songs, example: settings, unreadable: 0 });
});

it('leaves out songs it cannot read, and settings that do not fit', () => {
	const songs = [
		{ name: 'Not MIDI', bytes: new Uint8Array([1, 2, 3]) },
		{ name: 'One', bytes: midiBytes([60]), settings: { ...settings, loop: { from: 7, to: 9 }, speed: 900 } }
	];
	const { unreadable, songs: read } = readExport(writeExport({ songs }));
	expect(unreadable).toBe(1);
	expect(read).toEqual([{ ...songs[1], settings: { ...settings, loop: undefined, speed: 100 } }]);

	const broken = '{"format":"fm1-songs","version":1,"songs":[null,{"name":"A","file":"%"},{"name":"B"}]}';
	expect(readExport(broken)).toEqual({ songs: [], example: undefined, unreadable: 3 });
});

it.each(['MThd', 'null', '[]', '{}', '{"version":1,"open":"a","songs":[]}', '{"format":"fm1-songs","version":1}'])(
	'refuses %s, which is no export of this page',
	(text) => {
		expect(() => readExport(text)).toThrow(UnusableFile);
	}
);

it('refuses an export of a newer version', () => {
	expect(() => readExport('{"format":"fm1-songs","version":2,"songs":[]}')).toThrow('newer version');
});

it('is named after the day on this device', () => {
	expect(nameExport(new Date(2026, 11, 3, 23, 59))).toBe('fm1-songs-2026-12-03.json');
});
