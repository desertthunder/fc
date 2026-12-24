import { readMidiFile } from '@fc/midi-file';
import { type PlaySettings, readSettings } from './play-settings';
import { timeSong } from './song-timeline';

/** Tells an export of this site from the JSON files of other sites, the LSDj one's among them. */
const FORMAT = 'fm1-songs';
const VERSION = 1;
/** More arguments than this in one call can overflow the stack. */
const BYTES_AT_ONCE = 0x8000;

export type ExportedSong = {
	readonly name: string;
	readonly bytes: Uint8Array;
	/** Missing when none was changed. */
	readonly settings?: unknown;
};

export type SongExport = {
	readonly songs: readonly ExportedSong[];
	/** The settings of the example song. Missing when none was changed. */
	readonly example?: unknown;
};

/** The file cannot be used. The message is fit to show. */
export class UnusableFile extends Error {}

function encodeBytes(bytes: Uint8Array): string {
	let text = '';
	for (let at = 0; at < bytes.length; at += BYTES_AT_ONCE)
		text += String.fromCharCode(...bytes.subarray(at, at + BYTES_AT_ONCE));
	return btoa(text);
}

const decodeBytes = (text: string): Uint8Array => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

/** The songs as text for a file to keep or to move to another browser. */
export const writeExport = ({ songs, example }: SongExport): string =>
	JSON.stringify(
		{
			format: FORMAT,
			version: VERSION,
			example,
			songs: songs.map(({ name, bytes, settings }) => ({ name, file: encodeBytes(bytes), settings }))
		},
		null,
		'\t'
	);

/** A file name with the day on this device, such as `fm1-songs-2026-12-03.json`. */
export function nameExport(date: Date): string {
	const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
	return `fm1-songs-${day.map((part) => String(part).padStart(2, '0')).join('-')}.json`;
}

export type ReadSong = { readonly name: string; readonly bytes: Uint8Array; readonly settings?: PlaySettings };

function readSong(saved: unknown): ReadSong | undefined {
	const { name, file, settings } = (saved ?? {}) as Partial<Record<'name' | 'file' | 'settings', unknown>>;
	if (typeof name !== 'string' || typeof file !== 'string') return undefined;
	let bytes: Uint8Array;
	try {
		bytes = decodeBytes(file);
	} catch {
		return undefined;
	}
	const read = readMidiFile(bytes, name);
	if (!read.ok) return undefined;
	return { name, bytes, ...(settings !== undefined && { settings: readSettings(settings, timeSong(read.song)) }) };
}

/** Reads an exported file. `unreadable` counts the songs left out. Throws `UnusableFile` when it is no export. */
export function readExport(text: string): { songs: ReadSong[]; example?: unknown; unreadable: number } {
	let parsed: unknown;
	try {
		parsed = JSON.parse(text);
	} catch {
		// Refused below, like any other file.
	}
	const { format, version, example, songs } = (parsed ?? {}) as Partial<
		Record<'format' | 'version' | 'example' | 'songs', unknown>
	>;
	if (format !== FORMAT || typeof version !== 'number' || !Array.isArray(songs))
		throw new UnusableFile('It was not exported from this page. Choose a file that Export made.');
	if (version > VERSION)
		throw new UnusableFile('It is from a newer version of this page. Reload the page and import it again.');
	const read = songs.map(readSong).filter((song) => song !== undefined);
	return { songs: read, example, unreadable: songs.length - read.length };
}
