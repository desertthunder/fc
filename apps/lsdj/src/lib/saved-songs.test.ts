import { describe, expect, it } from 'vitest';
import { DEFAULT_FIT_SETTINGS } from './fit-song';
import {
	changeSaved,
	decodeFile,
	encodeFile,
	exportFileName,
	exportSongs,
	loadSaved,
	migrate,
	readExport,
	type SavedSong,
	UnusableData
} from './saved-songs';
import { FakeStore } from './testing/fake-store';

const SONG: SavedSong = {
	id: 'one',
	name: 'one.mid',
	file: 'TVRoZA==',
	progress: {
		settings: { ...DEFAULT_FIT_SETTINGS, trackChannels: ['PU1', undefined, 'NOI'], rowsPerBeat: 3, transpose: -12 },
		step: 'tempo',
		done: ['tempo']
	}
};
const saved = (...songs: unknown[]) => ({ version: 1, open: 'one', songs });

describe('migrate', () => {
	it('keeps every setting through a save and a load', () => {
		expect(migrate(JSON.parse(JSON.stringify(saved(SONG))))).toEqual(saved(SONG));
	});

	it('gives data saved before a setting existed the default of that setting', () => {
		const { songs } = migrate(saved({ ...SONG, progress: { settings: { transpose: 5 } } }));
		expect(songs[0]?.progress).toEqual({
			settings: { ...DEFAULT_FIT_SETTINGS, transpose: 5 },
			step: undefined,
			done: []
		});
	});

	it('replaces values that are not valid', () => {
		const settings = { transpose: 900, firstBar: 0, lastBar: 'x', rowsPerBeat: 5, phrasesPerChain: 1.5, overlaps: 'x' };
		const { songs } = migrate(saved({ ...SONG, progress: { settings, step: 4, done: [1, 'tempo'] } }));
		expect(songs[0]?.progress).toEqual({ settings: DEFAULT_FIT_SETTINGS, step: undefined, done: ['tempo'] });
	});

	it('drops a song that has no file, and a second song with the same id', () => {
		const { songs } = migrate(saved({ ...SONG, id: 'two', file: undefined }, SONG, { ...SONG, name: 'again' }, null));
		expect(songs).toEqual([SONG]);
	});

	it.each([[undefined], [[]], [{}], [{ version: 4, takes: [] }], [{ version: 99, songs: [] }]])(
		'refuses %j, which this version cannot read',
		(data) => {
			expect(() => migrate(data)).toThrow(UnusableData);
		}
	);
});

describe('saving', () => {
	it('starts empty when nothing is saved or the text is damaged', () => {
		const store = new FakeStore();
		expect(loadSaved(() => store)?.songs).toEqual([]);
		store.text = '{"version":1,';
		expect(loadSaved(() => store)?.songs).toEqual([]);
	});

	it('says why nothing was saved, and leaves what is there', () => {
		const store = new FakeStore();
		const add = () =>
			changeSaved(
				() => store,
				(data) => ({ ...data, songs: [...data.songs, SONG] })
			);
		store.room = 10;
		expect(add()).toBe('full');
		expect(store.text).toBeNull();

		store.room = Number.POSITIVE_INFINITY;
		store.text = '{"version":99,"songs":[]}';
		expect(add()).toBe('newer');
		expect(store.text).toBe('{"version":99,"songs":[]}');

		const blocked = () => {
			throw new DOMException('Blocked', 'SecurityError');
		};
		expect(changeSaved(blocked, (data) => data)).toBe('blocked');
		expect(loadSaved(blocked)).toBeUndefined();
	});
});

describe('an exported file', () => {
	it('gives the same songs when it is read again', () => {
		expect(readExport(exportSongs('one', [SONG]))).toEqual({ songs: [SONG], unreadable: 0 });
	});

	it('counts the songs that are not valid', () => {
		expect(readExport(JSON.stringify(saved(SONG, { id: 'two' })))).toEqual({ songs: [SONG], unreadable: 1 });
	});

	it('refuses text that is not JSON', () => {
		expect(() => readExport('MThd')).toThrow('It is not a file exported from this page.');
	});

	it('is named after the day on this device', () => {
		expect(exportFileName(new Date(2026, 11, 3, 23, 59))).toBe('fc-lsdj-2026-12-03.json');
	});

	it('keeps every byte of a MIDI file', () => {
		const bytes = Uint8Array.from({ length: 256 }, (_, index) => index);
		expect(decodeFile(encodeFile(bytes))).toEqual(bytes);
	});
});
