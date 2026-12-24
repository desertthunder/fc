import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UnusableFile } from './song-export';
import { SongLibrary } from './song-library.svelte';
import { EXAMPLE_ID, SongStore } from './song-store';
import { midiBytes } from './testing/midi-bytes';

const ONE = midiBytes([60, 62, 64, 65, 67, 69, 71, 72]);
const TWO = midiBytes([48, 50]);

let database: IDBFactory;

beforeEach(() => {
	database = new IDBFactory();
});

afterEach(() => vi.restoreAllMocks());

/** A visit to the site on the device that has this database. */
async function visit(device: IDBFactory = database): Promise<SongLibrary> {
	const library = new SongLibrary(new SongStore(() => device));
	await library.load();
	return library;
}

/** A database that refuses to write, as one with no room left does. */
function fillUp(device: IDBFactory): { isFull: boolean; open: IDBFactory['open'] } {
	const full = {
		isFull: true,
		open(...args: Parameters<IDBFactory['open']>) {
			const request = device.open(...args);
			request.addEventListener('success', () => {
				const opened = request.result;
				const begin = opened.transaction.bind(opened);
				opened.transaction = (names, mode) => {
					if (full.isFull && mode === 'readwrite') throw new DOMException('No room', 'QuotaExceededError');
					return begin(names, mode);
				};
			});
			return request;
		}
	};
	return full;
}

const namesOf = (library: SongLibrary) => library.songs.map(({ name }) => name);
const change = (library: SongLibrary, settings: Partial<SongLibrary['settings']>) => {
	Object.assign(library.settings, settings);
	return library.keepSettings();
};

const CHANGED = {
	mode: 'wait',
	part: 'left',
	plays: 'other',
	speed: 60,
	loop: { from: 1, to: 1 },
	hasCountIn: false,
	hasClick: true,
	showsOther: false
} as const;

it('opens the last song as it was left', async () => {
	const first = await visit();
	await first.add(ONE, 'One');
	await first.add(TWO, 'Two');
	await change(first, CHANGED);

	const second = await visit();
	expect(namesOf(second).slice(1)).toEqual(['One', 'Two']);
	expect(second.openId).toBe(first.openId);
	expect(second.timeline.name).toBe('Two');
	expect(second.settings).toEqual(CHANGED);
});

it('keeps the settings of each song apart, the example among them', async () => {
	const library = await visit();
	await change(library, { speed: 50 });
	await library.add(ONE, 'One');
	expect(library.settings.speed).toBe(100);
	await change(library, { speed: 75, loop: { from: 2, to: 2 } });
	await library.openSong(EXAMPLE_ID);
	expect(library.settings).toMatchObject({ speed: 50, loop: undefined });

	const next = await visit();
	expect(next.openId).toBe(EXAMPLE_ID);
	expect(next.settings.speed).toBe(50);
	await next.openSong(next.songs[1].id);
	expect(next.settings).toMatchObject({ speed: 75, loop: { from: 2, to: 2 } });
});

it('opens the song that is here when its file is added again', async () => {
	const library = await visit();
	await library.add(ONE, 'One');
	await change(library, { speed: 75 });
	await library.openSong(EXAMPLE_ID);
	await library.add(ONE, 'Copy');
	expect(namesOf(library).slice(1)).toEqual(['One']);
	expect(library.timeline.name).toBe('One');
	expect(library.settings.speed).toBe(75);
});

it('refuses a file that is not MIDI and keeps the open song', async () => {
	const library = await visit();
	expect(await library.add(new Uint8Array([1, 2]), 'Notes')).toMatchObject({ title: 'This file could not be read.' });
	expect(library.openId).toBe(EXAMPLE_ID);
	expect((await visit()).songs).toHaveLength(1);
});

it('removes a song with its settings', async () => {
	const library = await visit();
	await library.add(ONE, 'One');
	await change(library, { speed: 75 });
	await library.remove(library.openId);
	expect(library.openId).toBe(EXAMPLE_ID);

	const next = await visit();
	expect(next.songs).toHaveLength(1);
	await next.add(ONE, 'One');
	expect(next.settings.speed).toBe(100);
});

it('does not bring back a song that another tab removed', async () => {
	const here = await visit();
	await here.add(ONE, 'One');
	const other = await visit();
	await other.openSong(EXAMPLE_ID);
	await here.remove(here.openId);
	expect(await other.openSong(other.songs[1].id)).toMatchObject({ title: 'This song is not here any more.' });
	expect(other.songs).toHaveLength(1);

	await other.add(ONE, 'One');
	expect((await visit()).timeline.name).toBe('One');
});

it('keeps the order of songs added and opened in the same millisecond, in two tabs', async () => {
	vi.spyOn(Date, 'now').mockReturnValue(1_000);
	const here = await visit();
	const other = await visit();
	await here.add(ONE, 'One');
	await here.add(TWO, 'Two');
	await here.openSong(EXAMPLE_ID);
	await other.add(TWO, 'Two');

	const next = await visit();
	expect(namesOf(next).slice(1)).toEqual(['One', 'Two']);
	expect(next.timeline.name).toBe('Two');
});

it('opens only the song that was asked for last', async () => {
	const library = await visit();
	await library.add(ONE, 'One');
	await library.add(TWO, 'Two');
	const [, one, two] = library.songs;
	await library.openSong(EXAMPLE_ID);
	await Promise.all([library.openSong(two.id), library.openSong(one.id)]);
	expect(library.openId).toBe(one.id);
});

describe('export and import', () => {
	it('moves the songs and settings to another device, and adds nothing twice', async () => {
		const here = await visit();
		await change(here, { speed: 50 });
		await here.add(ONE, 'One');
		await change(here, { speed: 75 });
		await here.add(TWO, 'Two');
		const text = await here.exportText();

		const device = new IDBFactory();
		const there = await visit(device);
		expect(await there.importText(text)).toEqual({ added: 2, unreadable: 0, hasSettings: true, failure: undefined });
		expect(there.settings.speed).toBe(50);
		expect(await there.importText(text)).toEqual({ added: 0, unreadable: 0, hasSettings: false, failure: undefined });

		const next = await visit(device);
		expect(namesOf(next)).toEqual(namesOf(here));
		await next.openSong(next.songs[1].id);
		expect(next.settings.speed).toBe(75);
	});

	it('gives settings only to a song that has none here', async () => {
		const here = await visit();
		await here.add(ONE, 'One');
		await change(here, { speed: 75 });
		await here.add(TWO, 'Two');
		await change(here, { speed: 50 });
		const text = await here.exportText();

		const there = await visit(new IDBFactory());
		await there.add(ONE, 'Mine');
		await change(there, { speed: 125 });
		await there.add(TWO, 'Yours');
		expect(await there.importText(text)).toMatchObject({ added: 0, hasSettings: true });
		expect(there.settings.speed).toBe(50);
		await there.openSong(there.songs[1].id);
		expect(there.settings.speed).toBe(125);
		expect(namesOf(there).slice(1)).toEqual(['Mine', 'Yours']);
	});

	it('changes nothing when the file is no export', async () => {
		const library = await visit();
		await expect(library.importText('{}')).rejects.toThrow(UnusableFile);
		expect(library.songs).toHaveLength(1);
	});
});

describe('a browser that does not save', () => {
	it('keeps the song open, says why, and saves it once there is room', async () => {
		const before = await visit();
		await before.add(ONE, 'One');
		const full = fillUp(database);
		const library = await visit(full as unknown as IDBFactory);
		await library.add(TWO, 'Two');
		await change(library, { speed: 75 });
		expect(library.problem).toEqual({ what: 'song', why: 'full' });
		expect(library.savedCount).toBe(1);
		await library.openSong(library.songs[1].id);
		await library.openSong(library.songs[2].id);
		expect(library.settings.speed).toBe(75);
		expect(await library.exportText()).toContain('"Two"');

		full.isFull = false;
		await library.remove(library.songs[1].id);
		expect(library.problem).toBeUndefined();
		const next = await visit();
		expect(namesOf(next).slice(1)).toEqual(['Two']);
		await next.openSong(next.songs[1].id);
		expect(next.settings.speed).toBe(75);
	});

	it('says that changed settings are not saved', async () => {
		const library = await visit(fillUp(database) as unknown as IDBFactory);
		expect(library.problem).toBeUndefined();
		await change(library, { speed: 75 });
		expect(library.problem).toEqual({ what: 'settings', why: 'full' });
	});

	it('says why the saved songs cannot be read', async () => {
		const blocked = new SongLibrary(
			new SongStore(() => {
				throw new DOMException('Blocked', 'SecurityError');
			})
		);
		await blocked.load();
		expect(blocked.problem).toEqual({ what: 'saved', why: 'blocked' });
		await blocked.add(ONE, 'One');
		expect(blocked.timeline.name).toBe('One');
		expect(blocked.problem).toEqual({ what: 'song', why: 'blocked' });

		await new Promise((resolve) => {
			database.open('fc-fm1', 2).onsuccess = ({ target }) => {
				(target as IDBOpenDBRequest).result.close();
				resolve(undefined);
			};
		});
		expect((await visit()).problem).toEqual({ what: 'saved', why: 'newer' });
	});
});
