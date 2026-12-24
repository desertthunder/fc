import { SvelteMap } from 'svelte/reactivity';
import { EXAMPLE_SONG } from './example-song';
import { DEFAULT_FIT_SETTINGS } from './fit-song';
import { type MidiFileResult, readMidiFile, type Refusal } from './midi-file';
import {
	changeSaved,
	decodeFile,
	encodeFile,
	EXAMPLE_ID,
	exportSongs,
	loadSaved,
	type OpenStore,
	putSong,
	readExport,
	type SavedSong,
	type SaveFailure
} from './saved-songs';
import type { Song } from './song';
import { SongSteps } from './song-steps.svelte';

const NEW_PROGRESS = { settings: DEFAULT_FIT_SETTINGS, step: undefined, done: [] };
const EXAMPLE: SavedSong = { id: EXAMPLE_ID, name: EXAMPLE_SONG.name, progress: NEW_PROGRESS };

const DAMAGED: Refusal = {
	title: 'This song could not be opened.',
	detail: 'Its saved file is damaged. Add the MIDI file again.'
};

const readSong = ({ name, file }: SavedSong): MidiFileResult => {
	if (file === undefined) return { ok: true, song: EXAMPLE_SONG };
	try {
		return readMidiFile(decodeFile(file), name);
	} catch {
		return { ok: false, refusal: DAMAGED };
	}
};

/** Two songs with the same content are the same song, whatever their ids. */
const contentOf = ({ name, file, progress }: SavedSong): string =>
	JSON.stringify([name, file, progress.settings, progress.step, progress.done]);

const isStarted = ({ progress }: SavedSong): boolean =>
	JSON.stringify(progress.settings) !== JSON.stringify(DEFAULT_FIT_SETTINGS) ||
	progress.done.length > 0 ||
	(progress.step !== undefined && progress.step !== new SongSteps(EXAMPLE_SONG).step.id);

export type ImportResult = {
	readonly added: number;
	/** Songs in the file that are not valid. */
	readonly unreadable: number;
	/** Whether the example took its place and done marks from the file. */
	readonly example: boolean;
};

/** The example and the added songs, one of them open. Every change is saved in the browser as it happens. */
export class SongLibrary {
	readonly #openStore: OpenStore;
	#songs = $state.raw<readonly SavedSong[]>([EXAMPLE]);
	#openId = $state.raw(EXAMPLE_ID);
	#open = $state.raw() as SongSteps;
	/** The songs whose last change could not be saved. They last until the page closes. */
	readonly #unsaved = new SvelteMap<string, SaveFailure>();

	constructor(openStore: OpenStore = () => localStorage) {
		this.#openStore = openStore;
		this.#show(EXAMPLE, EXAMPLE_SONG);
	}

	/** The example first, then the added songs. */
	get songs(): readonly SavedSong[] {
		return this.#songs;
	}

	get openId(): string {
		return this.#openId;
	}

	get open(): SongSteps {
		return this.#open;
	}

	/** Why a song is not saved, if it is not. */
	failureOf(id: string): SaveFailure | undefined {
		return this.#unsaved.get(id);
	}

	/** Reads the saved songs and opens the one that was open last. */
	load() {
		const saved = loadSaved(this.#openStore);
		if (!saved) return;
		this.#songs = saved.songs.reduce(putSong, [EXAMPLE]);
		const last = this.#find(saved.open) ?? EXAMPLE;
		const read = readSong(last);
		if (read.ok) this.#show(last, read.song);
		else this.#showExample();
	}

	/** Takes in what another tab saved. The open song and the unsaved ones stay as they are here. */
	refresh() {
		const saved = loadSaved(this.#openStore);
		if (!saved) return;
		const kept = this.#songs.filter(({ id }) => id === this.#openId || this.#unsaved.has(id));
		this.#songs = [...saved.songs, ...kept].reduce(putSong, [EXAMPLE]);
	}

	/** Opens a song. Returns why it could not be opened, if so. */
	openSong(id: string): Refusal | undefined {
		const saved = this.#find(id);
		if (!saved || id === this.#openId) return undefined;
		const read = readSong(saved);
		if (!read.ok) return read.refusal;
		this.#show(saved, read.song);
		this.#saveOpen();
		return undefined;
	}

	/** Adds a MIDI file and opens it. Returns why it was refused, if so. */
	add(bytes: Uint8Array, name: string): Refusal | undefined {
		const read = readMidiFile(bytes, name);
		if (!read.ok) return read.refusal;
		const saved = { id: crypto.randomUUID(), name, file: encodeFile(bytes), progress: NEW_PROGRESS };
		this.#songs = putSong(this.#songs, saved);
		this.#show(saved, read.song);
		this.#saveOpen();
		return undefined;
	}

	/** Removes an added song. When it is open, the example opens. */
	remove(id: string) {
		if (id === EXAMPLE_ID) return;
		if (id === this.#openId) this.#showExample();
		this.#songs = this.#songs.filter((song) => song.id !== id);
		this.#unsaved.delete(id);
		changeSaved(this.#openStore, (saved) => ({
			...saved,
			open: this.#openId,
			songs: saved.songs.filter((song) => song.id !== id)
		}));
		this.#saveUnsaved();
	}

	exportText(): string {
		return exportSongs(this.#openId, this.#songs);
	}

	/**
	 * Adds the songs of an exported file, and leaves out those that are here already. A song that has changed since is
	 * added beside the one here, so no done marks are lost. Throws `UnusableData` and changes nothing when the text is
	 * not an export.
	 */
	importText(text: string): ImportResult {
		const file = readExport(text);
		const known = this.#songs.map(contentOf);
		let { unreadable } = file;
		let added = 0;
		let example = false;
		for (const song of file.songs) {
			if (known.includes(contentOf(song))) continue;
			if (song.id === EXAMPLE_ID) {
				const here = this.#find(EXAMPLE_ID);
				if (!isStarted(song) || (here && isStarted(here))) continue;
				this.#songs = putSong(this.#songs, song);
				if (this.#openId === EXAMPLE_ID) this.#show(song, EXAMPLE_SONG);
				this.#save(EXAMPLE_ID);
				example = true;
				continue;
			}
			if (!readSong(song).ok) {
				unreadable++;
				continue;
			}
			const id = this.#find(song.id) ? crypto.randomUUID() : song.id;
			this.#songs = putSong(this.#songs, { ...song, id });
			this.#save(id);
			added++;
		}
		return { added, unreadable, example };
	}

	#find(id: string): SavedSong | undefined {
		return this.#songs.find((song) => song.id === id);
	}

	#show({ id, progress }: SavedSong, song: Song) {
		this.#openId = id;
		this.#open = new SongSteps(song, progress, () => this.#saveOpen());
	}

	#showExample() {
		this.#show(this.#find(EXAMPLE_ID) ?? EXAMPLE, EXAMPLE_SONG);
	}

	#saveOpen() {
		const saved = this.#find(this.#openId);
		if (!saved) return;
		this.#songs = putSong(this.#songs, { ...saved, progress: this.#open.progress });
		this.#save(saved.id);
		this.#saveUnsaved();
	}

	#save(id: string) {
		const song = this.#find(id);
		if (!song) return;
		const failure = changeSaved(this.#openStore, (saved) => ({
			...saved,
			open: id === this.#openId ? id : saved.open,
			songs: putSong(saved.songs, song)
		}));
		if (failure) this.#unsaved.set(id, failure);
		else this.#unsaved.delete(id);
	}

	/** Tries again to save each song that is not saved, one at a time so that one too large does not stop the rest. */
	#saveUnsaved() {
		for (const id of [...this.#unsaved.keys()]) this.#save(id);
	}
}
