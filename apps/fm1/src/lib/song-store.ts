import { EXAMPLE_SONG } from '@fc/midi-file';

/** What is kept of a song. The example song is part of the site, so only its settings are kept. */
export type SongRecord = {
	/** Made from the bytes of the file, so the same file is the same song on every device. */
	readonly id: string;
	readonly name: string;
	/** In milliseconds since 1970, like `openedAt`. */
	readonly addedAt: number;
	/** The song with the latest one is the open song. Missing until the song is opened. */
	readonly openedAt?: number;
	/** Missing until one is changed. An older or newer version of the site may have written them. */
	readonly settings?: unknown;
};

export const EXAMPLE_ID = 'example';
/** The example comes before the added songs. */
export const EXAMPLE_RECORD: SongRecord = { id: EXAMPLE_ID, name: EXAMPLE_SONG.name, addedAt: 0 };

export type SongFile = { readonly record: SongRecord; readonly bytes: Uint8Array };

/** Why nothing was kept: no room left, the browser does not allow it, or a newer version of the site was here. */
export type StoreFailure = 'full' | 'blocked' | 'newer';

export class StoreError extends Error {
	constructor(readonly failure: StoreFailure) {
		super(`The songs could not be read or saved: ${failure}`);
	}
}

const DATABASE = 'fc-fm1';
const VERSION = 1;
const SONGS = 'songs';
/** The MIDI files by the id of their song, apart from it so that a changed setting does not write the file again. */
const FILES = 'files';

type Stores = { readonly songs: IDBObjectStore; readonly files: IDBObjectStore };

const describeFailure = ({ name }: { name?: string }): StoreFailure => {
	if (name === 'QuotaExceededError') return 'full';
	return name === 'VersionError' ? 'newer' : 'blocked';
};

const answerOf = <T>(request: IDBRequest<T>): Promise<T> =>
	new Promise((resolve, reject) => {
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error ?? new DOMException('Failed', 'UnknownError'));
	});

const endOf = (transaction: IDBTransaction): Promise<void> =>
	new Promise((resolve, reject) => {
		transaction.oncomplete = () => resolve();
		transaction.onabort = () => reject(transaction.error ?? new DOMException('Aborted', 'AbortError'));
	});

function openDatabase(database: IDBFactory): Promise<IDBDatabase> {
	const request = database.open(DATABASE, VERSION);
	request.onupgradeneeded = () => {
		request.result.createObjectStore(SONGS, { keyPath: 'id' });
		request.result.createObjectStore(FILES);
	};
	return answerOf(request);
}

/**
 * Changes a record. The example gets one with its first change. Any other song that has none was removed in another
 * tab, and stays away.
 */
async function changeRecord(songs: IDBObjectStore, id: string, change: Partial<SongRecord>): Promise<void> {
	const saved = await answerOf(songs.get(id) as IDBRequest<SongRecord | undefined>);
	const here = saved ?? (id === EXAMPLE_ID ? EXAMPLE_RECORD : undefined);
	if (here) await answerOf(songs.put({ ...here, ...change }));
}

/** The added songs in the browser's database. Every method throws a `StoreError` when the browser refuses. */
export class SongStore {
	readonly #getDatabase: () => IDBFactory;

	/** Takes a function, because a browser that blocks storage can throw as soon as `indexedDB` is named. */
	constructor(getDatabase: () => IDBFactory = () => indexedDB) {
		this.#getDatabase = getDatabase;
	}

	/** Every record, the oldest song first. */
	async list(): Promise<SongRecord[]> {
		const records = await this.#run('readonly', ({ songs }) => answerOf(songs.getAll() as IDBRequest<SongRecord[]>));
		return records.sort((one, two) => one.addedAt - two.addedAt);
	}

	/** A song and its file, or `undefined` when it is not here. */
	read(id: string): Promise<SongFile | undefined> {
		return this.#run('readonly', async ({ songs, files }) => {
			const record = await answerOf(songs.get(id) as IDBRequest<SongRecord | undefined>);
			const bytes = await answerOf(files.get(id) as IDBRequest<Uint8Array | undefined>);
			return record && bytes ? { record, bytes } : undefined;
		});
	}

	/**
	 * Adds songs, all or none, and returns their records. A song that is here already stays as it is, and takes the new
	 * settings only when it has none.
	 */
	add(added: readonly SongFile[]): Promise<SongRecord[]> {
		return this.#run('readwrite', async ({ songs, files }) => {
			const records: SongRecord[] = [];
			for (const { record, bytes } of added) {
				const here = await answerOf(songs.get(record.id) as IDBRequest<SongRecord | undefined>);
				const kept = { ...record, ...here, settings: here?.settings ?? record.settings };
				await answerOf(songs.put(kept));
				await answerOf(files.put(bytes, record.id));
				records.push(kept);
			}
			return records;
		});
	}

	changeSettings(id: string, settings: unknown): Promise<void> {
		return this.#run('readwrite', ({ songs }) => changeRecord(songs, id, { settings }));
	}

	/** Makes a song the open one. Its time is later than `openedAt` when another tab opened a song at that time or after. */
	markOpened(id: string, openedAt: number): Promise<void> {
		return this.#run('readwrite', async ({ songs }) => {
			const records = await answerOf(songs.getAll() as IDBRequest<SongRecord[]>);
			const latest = Math.max(openedAt, ...records.map((record) => (record.openedAt ?? 0) + 1));
			await changeRecord(songs, id, { openedAt: latest });
		});
	}

	remove(id: string): Promise<void> {
		return this.#run('readwrite', async ({ songs, files }) => {
			await answerOf(songs.delete(id));
			await answerOf(files.delete(id));
		});
	}

	/** Runs one transaction. Browsers close idle databases, so each one opens the database for itself. */
	async #run<T>(mode: IDBTransactionMode, work: (stores: Stores) => Promise<T>): Promise<T> {
		let database: IDBDatabase | undefined;
		try {
			database = await openDatabase(this.#getDatabase());
			const transaction = database.transaction([SONGS, FILES], mode);
			const [result] = await Promise.all([
				work({ songs: transaction.objectStore(SONGS), files: transaction.objectStore(FILES) }),
				endOf(transaction)
			]);
			return result;
		} catch (error) {
			throw new StoreError(describeFailure(error as DOMException));
		} finally {
			database?.close();
		}
	}
}
