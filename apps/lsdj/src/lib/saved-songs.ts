import type { Overlap } from './channel-rows';
import { DEFAULT_FIT_SETTINGS, type FitSettings } from './fit-song';
import { CHANNELS, type PitchedChannel, ROWS_PER_BEAT, ROWS_PER_SCREEN, WIDEST_TRANSPOSE } from './lsdj-song';
import type { SongProgress } from './song-steps.svelte';

/** Where the songs are kept in the browser. The format version is inside the data, not in the key. */
export const STORAGE_KEY = 'fc-lsdj';
const VERSION = 1;

/** The example song is part of the site, so only its progress is saved. */
export const EXAMPLE_ID = 'example';

export type SavedSong = {
	readonly id: string;
	readonly name: string;
	/** The MIDI file in base64. Only the example has none. */
	readonly file?: string;
	readonly progress: SongProgress;
};

export type SavedData = {
	readonly version: typeof VERSION;
	/** The id of the open song. */
	readonly open: string;
	readonly songs: readonly SavedSong[];
};

export type TextStore = Pick<Storage, 'getItem' | 'setItem'>;

/** Why nothing was saved: no room left, the browser does not allow it, or a newer version of the site saved there. */
export type SaveFailure = 'full' | 'blocked' | 'newer';

/** The data cannot be used. The message is fit to show. */
export class UnusableData extends Error {}
class NewerData extends UnusableData {}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const wholeNumber = (value: unknown, low: number, high: number): number | undefined =>
	Number.isInteger(value) && (value as number) >= low && (value as number) <= high ? (value as number) : undefined;

const OVERLAPS: readonly Overlap[] = ['top', 'lowest', 'chord'];

/** Reads saved settings. One that is missing or not valid takes its default. */
const readSettings = (saved: unknown): FitSettings => {
	const settings = isObject(saved) ? saved : {};
	const overlaps = isObject(settings.overlaps) ? settings.overlaps : {};
	const overlap = (channel: PitchedChannel): Overlap =>
		OVERLAPS.find((each) => each === overlaps[channel]) ?? DEFAULT_FIT_SETTINGS.overlaps[channel];
	const bar = (value: unknown) => wholeNumber(value, 1, Number.MAX_SAFE_INTEGER);
	return {
		// JSON writes a track with no channel as null.
		trackChannels: Array.isArray(settings.trackChannels)
			? settings.trackChannels.map((channel) => CHANNELS.find((each) => each === channel))
			: undefined,
		overlaps: { PU1: overlap('PU1'), PU2: overlap('PU2'), WAV: overlap('WAV') },
		rowsPerBeat: ROWS_PER_BEAT.find((rows) => rows === settings.rowsPerBeat),
		phrasesPerChain: wholeNumber(settings.phrasesPerChain, 1, ROWS_PER_SCREEN) ?? DEFAULT_FIT_SETTINGS.phrasesPerChain,
		firstBar: bar(settings.firstBar) ?? DEFAULT_FIT_SETTINGS.firstBar,
		lastBar: bar(settings.lastBar),
		transpose: wholeNumber(settings.transpose, -WIDEST_TRANSPOSE, WIDEST_TRANSPOSE) ?? DEFAULT_FIT_SETTINGS.transpose
	};
};

const readSong = (saved: unknown): SavedSong | undefined => {
	if (!isObject(saved) || typeof saved.id !== 'string' || typeof saved.name !== 'string') return undefined;
	const { id, name, file } = saved;
	if (id !== EXAMPLE_ID && typeof file !== 'string') return undefined;
	const progress = isObject(saved.progress) ? saved.progress : {};
	return {
		id,
		name,
		...(id !== EXAMPLE_ID && { file: file as string }),
		progress: {
			settings: readSettings(progress.settings),
			step: typeof progress.step === 'string' ? progress.step : undefined,
			done: Array.isArray(progress.done) ? progress.done.filter((step): step is string => typeof step === 'string') : []
		}
	};
};

/**
 * Brings saved data of any known version up to the current shape. It drops songs that are not valid. Throws
 * `UnusableData` when the data is not from this site, or is from a newer version of it.
 *
 * When the format changes: raise `VERSION`, and convert the old shape here before reading the songs.
 */
export const migrate = (saved: unknown): SavedData => {
	if (!isObject(saved) || typeof saved.version !== 'number' || !Array.isArray(saved.songs))
		throw new UnusableData('It is not a file exported from this page. Choose a file that Export made.');
	if (saved.version > VERSION)
		throw new NewerData('It is from a newer version of this page. Reload the page and import it again.');
	const songs = new Map<string, SavedSong>();
	for (const each of saved.songs) {
		const song = readSong(each);
		if (song && !songs.has(song.id)) songs.set(song.id, song);
	}
	return {
		version: VERSION,
		open: typeof saved.open === 'string' ? saved.open : EXAMPLE_ID,
		songs: [...songs.values()]
	};
};

const NOTHING_SAVED: SavedData = { version: VERSION, open: EXAMPLE_ID, songs: [] };

/** Reads what is saved. Throws when the browser blocks storage or a newer version of the site saved there. */
const readStored = (store: TextStore): SavedData => {
	const text = store.getItem(STORAGE_KEY);
	if (!text) return NOTHING_SAVED;
	try {
		return migrate(JSON.parse(text));
	} catch (error) {
		if (error instanceof NewerData) throw error;
		return NOTHING_SAVED;
	}
};

/** Takes a function, because a browser that blocks storage throws as soon as `localStorage` is named. */
export type OpenStore = () => TextStore;

/** What is saved, or nothing when it cannot be read. */
export const loadSaved = (openStore: OpenStore): SavedData | undefined => {
	try {
		return readStored(openStore());
	} catch {
		return undefined;
	}
};

/**
 * Changes what is saved now, not what this page read when it opened, so songs added in another tab stay. Returns why
 * nothing was saved, if so.
 */
export const changeSaved = (openStore: OpenStore, change: (saved: SavedData) => SavedData): SaveFailure | undefined => {
	try {
		const store = openStore();
		store.setItem(STORAGE_KEY, JSON.stringify(change(readStored(store))));
		return undefined;
	} catch (error) {
		if (error instanceof NewerData) return 'newer';
		return (error as Error).name === 'QuotaExceededError' ? 'full' : 'blocked';
	}
};

/** Puts a song in the place of the one with its id, or at the end. */
export const putSong = (songs: readonly SavedSong[], song: SavedSong): readonly SavedSong[] =>
	songs.some(({ id }) => id === song.id) ? songs.map((each) => (each.id === song.id ? song : each)) : [...songs, song];

/** The songs as text for a file to keep or to move to another browser. */
export const exportSongs = (open: string, songs: readonly SavedSong[]): string =>
	JSON.stringify({ version: VERSION, open, songs } satisfies SavedData, null, '\t');

/** A file name for an export, with the day on this device, such as `fc-lsdj-2026-12-03.json`. */
export const exportFileName = (date: Date): string => {
	const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
	return `fc-lsdj-${day.map((part) => String(part).padStart(2, '0')).join('-')}.json`;
};

/** Reads an exported file. `unreadable` counts the songs that were dropped. Throws `UnusableData`. */
export const readExport = (text: string): { songs: readonly SavedSong[]; unreadable: number } => {
	let parsed: unknown;
	try {
		parsed = JSON.parse(text);
	} catch {
		parsed = undefined;
	}
	const { songs } = migrate(parsed);
	return { songs, unreadable: (parsed as { songs: unknown[] }).songs.length - songs.length };
};

export const encodeFile = (bytes: Uint8Array): string => {
	let text = '';
	for (const byte of bytes) text += String.fromCharCode(byte);
	return btoa(text);
};

/** Throws when the text is not base64. */
export const decodeFile = (text: string): Uint8Array => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
