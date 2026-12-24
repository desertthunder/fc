import { EXAMPLE_SONG, readMidiFile, type Refusal, type Song } from '@fc/midi-file';
import { SvelteMap } from 'svelte/reactivity';
import { type PlaySettings, readSettings, startSettings } from './play-settings';
import { type ExportedSong, readExport, writeExport } from './song-export';
import {
	EXAMPLE_ID,
	EXAMPLE_RECORD,
	type SongFile,
	type SongRecord,
	SongStore,
	StoreError,
	type StoreFailure
} from './song-store';
import { type Timeline, timeSong } from './song-timeline';

type OpenSong = { readonly id: string; readonly timeline: Timeline };

/** What the browser did not do, and why. */
export type SaveProblem = {
	/** `saved` when the songs that were saved cannot be read, or else what is not saved. */
	readonly what: 'saved' | 'song' | 'settings';
	readonly why: StoreFailure;
};

export type ImportResult = {
	/** How many songs were not here before. */
	readonly added: number;
	/** How many songs in the file could not be read. */
	readonly unreadable: number;
	/** Whether songs that were here, the example among them, took settings from the file. */
	readonly hasSettings: boolean;
	/** Why the added songs last only until the page closes, if they do. */
	readonly failure?: StoreFailure;
};

/** A song that is not saved, and lasts until the page closes. */
type Unsaved = { readonly bytes: Uint8Array; readonly why: StoreFailure };

const REMOVED: Refusal = {
	title: 'This song is not here any more.',
	detail: 'It was removed in another tab. Add the MIDI file again.'
};

const EXAMPLE: OpenSong = { id: EXAMPLE_ID, timeline: timeSong(EXAMPLE_SONG) };

const whyOf = (error: unknown): StoreFailure => {
	if (error instanceof StoreError) return error.failure;
	throw error;
};

async function identify(bytes: Uint8Array): Promise<string> {
	const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes as Uint8Array<ArrayBuffer>));
	return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** The example and the added songs, one of them open with its settings. */
export class SongLibrary {
	readonly #store: SongStore;
	#records = $state.raw<readonly SongRecord[]>([EXAMPLE_RECORD]);
	readonly #unsaved = new SvelteMap<string, Unsaved>();
	#open = $state.raw(EXAMPLE);
	#storeProblem = $state.raw<SaveProblem>();
	/** The settings of the open song. Change them in place, and call `keepSettings` after each change. */
	settings = $state<PlaySettings>(startSettings(EXAMPLE.timeline));
	/** The settings as they were last kept, as JSON. */
	#keptSettings = JSON.stringify(startSettings(EXAMPLE.timeline));
	/** Changes with each song that is asked for, so that a slow one can tell it is no longer wanted. */
	#request = 0;
	#loading: Promise<void> | undefined;

	constructor(store: SongStore = new SongStore()) {
		this.#store = store;
	}

	/** The example first, then the added songs, the oldest first. */
	get songs(): readonly SongRecord[] {
		return this.#records;
	}

	get openId(): string {
		return this.#open.id;
	}

	get timeline(): Timeline {
		return this.#open.timeline;
	}

	/** How many added songs are saved. */
	get savedCount(): number {
		return this.#records.length - 1 - this.#unsaved.size;
	}

	get problem(): SaveProblem | undefined {
		const unsaved = this.#unsaved.get(this.openId);
		return unsaved ? { what: 'song', why: unsaved.why } : this.#storeProblem;
	}

	/** Reads the saved songs and opens the last one that was open, the first time it is called. */
	load(): Promise<void> {
		this.#loading ??= this.#load();
		return this.#loading;
	}

	async #load(): Promise<void> {
		try {
			const records = await this.#store.list();
			this.#records = records.some(({ id }) => id === EXAMPLE_ID) ? records : [EXAMPLE_RECORD, ...records];
		} catch (error) {
			this.#storeProblem = { what: 'saved', why: whyOf(error) };
			return;
		}
		const last = this.#records.reduce((latest, each) =>
			(each.openedAt ?? 0) > (latest.openedAt ?? 0) ? each : latest
		);
		const refusal = await this.openSong(last.id);
		if (refusal) await this.openSong(EXAMPLE_ID);
	}

	/** Opens a song as it was left. Returns why it could not be opened, if so. */
	async openSong(id: string): Promise<Refusal | undefined> {
		const request = ++this.#request;
		if (id === EXAMPLE_ID) {
			this.#show(id, EXAMPLE_SONG);
			await this.#markOpened(id);
			return undefined;
		}
		let bytes = this.#unsaved.get(id)?.bytes;
		let saved: SongFile | undefined;
		try {
			if (!bytes) saved = await this.#store.read(id);
			bytes ??= saved?.bytes;
			this.#storeProblem = undefined;
		} catch (error) {
			this.#storeProblem = { what: 'saved', why: whyOf(error) };
			return undefined;
		}
		if (request !== this.#request) return undefined;
		if (!bytes) {
			this.#records = this.#records.filter((record) => record.id !== id);
			return REMOVED;
		}
		const read = readMidiFile(bytes, this.#find(id)?.name ?? '');
		if (!read.ok) return read.refusal;
		// Another tab may have changed the settings since the list was read.
		if (saved) this.#changeRecord(id, saved.record);
		this.#show(id, read.song);
		await this.#markOpened(id);
		return undefined;
	}

	/** Adds a MIDI file and opens it, or opens the song it already is. Returns why it was refused, if so. */
	async add(bytes: Uint8Array, name: string): Promise<Refusal | undefined> {
		const read = readMidiFile(bytes, name);
		if (!read.ok) return read.refusal;
		const { ids } = await this.#addSongs([{ name, bytes }]);
		return this.openSong(ids[0]);
	}

	/** Removes an added song. When it is open, the example opens. */
	async remove(id: string): Promise<void> {
		if (id === EXAMPLE_ID) return;
		if (!this.#unsaved.has(id)) {
			try {
				await this.#store.remove(id);
			} catch (error) {
				this.#storeProblem = { what: 'saved', why: whyOf(error) };
				return;
			}
		}
		this.#records = this.#records.filter((record) => record.id !== id);
		this.#unsaved.delete(id);
		if (id === this.openId) await this.openSong(EXAMPLE_ID);
		await this.#saveUnsaved();
	}

	/** Keeps the settings of the open song when they changed. */
	async keepSettings(): Promise<void> {
		const settings = $state.snapshot(this.settings);
		const text = JSON.stringify(settings);
		if (text === this.#keptSettings) return;
		this.#keptSettings = text;
		await this.#keepSettingsOf(this.openId, settings);
	}

	/** Every song and its settings as text for a file. */
	async exportText(): Promise<string> {
		const songs: ExportedSong[] = [];
		for (const { id, name, settings } of this.#records) {
			if (id === EXAMPLE_ID) continue;
			const bytes = this.#unsaved.get(id)?.bytes ?? (await this.#store.read(id))?.bytes;
			if (bytes) songs.push({ name, bytes, settings });
		}
		return writeExport({ songs, example: this.#find(EXAMPLE_ID)?.settings });
	}

	/**
	 * Adds the songs of an exported file that are not here yet. One that is here takes its settings from the file only
	 * when none of them was changed here. Throws `UnusableFile` when the text is not an export.
	 */
	async importText(text: string): Promise<ImportResult> {
		const { songs, example, unreadable } = readExport(text);
		const before = this.#records;
		const { added, failure } = await this.#addSongs(songs);
		if (example !== undefined && this.#find(EXAMPLE_ID)?.settings === undefined)
			await this.#keepSettingsOf(EXAMPLE_ID, readSettings(example, EXAMPLE.timeline));
		const hasSettings = before.some(
			({ id, settings }) => settings === undefined && this.#find(id)?.settings !== undefined
		);
		if (hasSettings) this.#readSettings();
		return { added, unreadable, hasSettings, failure };
	}

	#find(id: string): SongRecord | undefined {
		return this.#records.find((record) => record.id === id);
	}

	#show(id: string, song: Song): void {
		this.#open = id === EXAMPLE_ID ? EXAMPLE : { id, timeline: timeSong(song) };
		this.#readSettings();
	}

	/** Takes the settings kept for the open song. */
	#readSettings(): void {
		const settings = readSettings(this.#find(this.openId)?.settings, this.timeline);
		this.#keptSettings = JSON.stringify(settings);
		this.settings = settings;
	}

	#changeRecord(id: string, change: Partial<SongRecord>): void {
		this.#records = this.#records.map((record) => (record.id === id ? { ...record, ...change } : record));
	}

	/** Now, or just after the latest one in the list, so that two songs in the same millisecond stay in order. */
	#timeAfter(time: 'addedAt' | 'openedAt'): number {
		return Math.max(Date.now(), ...this.#records.map((record) => (record[time] ?? 0) + 1));
	}

	async #markOpened(id: string): Promise<void> {
		const openedAt = this.#timeAfter('openedAt');
		this.#changeRecord(id, { openedAt });
		if (this.#unsaved.has(id)) return;
		try {
			await this.#store.markOpened(id, openedAt);
		} catch {
			// The song is open. Only the next visit starts with another one.
		}
	}

	async #keepSettingsOf(id: string, settings: PlaySettings): Promise<void> {
		this.#changeRecord(id, { settings });
		if (this.#unsaved.has(id)) return;
		try {
			await this.#store.changeSettings(id, settings);
			this.#storeProblem = undefined;
		} catch (error) {
			this.#storeProblem = { what: 'settings', why: whyOf(error) };
		}
	}

	/** Puts songs in the store and in the list. */
	async #addSongs(songs: readonly ExportedSong[]) {
		const files: SongFile[] = [];
		const now = this.#timeAfter('addedAt');
		for (const { name, bytes, settings } of songs) {
			const id = await identify(bytes);
			if (files.some(({ record }) => record.id === id)) continue;
			const here = this.#find(id);
			// A millisecond apart, so that they stay in order.
			const record = { id, name, addedAt: now + files.length, ...here, settings: here?.settings ?? settings };
			files.push({ record, bytes });
		}

		let records = files.map(({ record }) => record);
		let failure: StoreFailure | undefined;
		try {
			records = await this.#store.add(files);
			for (const { id } of records) this.#unsaved.delete(id);
		} catch (error) {
			const why = whyOf(error);
			failure = why;
			for (const { record, bytes } of files)
				if (!this.#find(record.id) || this.#unsaved.has(record.id)) this.#unsaved.set(record.id, { bytes, why });
		}
		const fresh = records.filter(({ id }) => !this.#find(id));
		this.#records = [...this.#records.map((record) => records.find(({ id }) => id === record.id) ?? record), ...fresh];
		return { ids: records.map(({ id }) => id), added: fresh.length, failure };
	}

	/** Tries again to save each song that is not saved, one at a time so that a large one does not stop the rest. */
	async #saveUnsaved(): Promise<void> {
		for (const [id, { bytes }] of [...this.#unsaved]) {
			const record = this.#find(id);
			if (!record) continue;
			try {
				await this.#store.add([{ record, bytes }]);
				this.#unsaved.delete(id);
			} catch {
				// It stays marked as not saved.
			}
		}
	}
}

/** The songs of the site. They outlive the page, so one that could not be saved is still there after another tab. */
export const library = new SongLibrary();
