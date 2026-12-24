import type { PlayedNote } from '@fc/midi-file';
import { PeakTracker } from './take-peaks';
import { FRAME_BYTES, MAX_DATA_BYTES, readWavHeader, WAV_HEADER_BYTES, writeWavHeader } from './wav';

export type Take = {
	readonly id: string;
	readonly name: string;
	/** When it was recorded, in milliseconds since 1970. */
	readonly startedAt: number;
	readonly seconds: number;
	/** The size of its WAV file in bytes. */
	readonly size: number;
	/** The loudest sample in each bar of its waveform, from 0 to 1. */
	readonly peaks: readonly number[];
	/** The notes played on the FM-1, by when they start. */
	readonly notes: readonly PlayedNote[];
};

export type NewTake = Pick<Take, 'id' | 'name' | 'startedAt'>;

/** Why a take ended by itself: `full` when there is no more room, `long` when a WAV file holds no more. */
export type CutShort = 'full' | 'long';

/** What is kept next to a take's WAV file. A take whose recording was cut off has no `peaks`. */
type TakeInfo = Partial<Pick<Take, 'name' | 'startedAt' | 'peaks' | 'notes'>>;

/** Only a worker has it, and TypeScript's types for a page leave it out. */
type SyncFile = {
	read(into: Uint8Array | Int16Array, options: { at: number }): number;
	write(data: Uint8Array | Int16Array, options: { at: number }): number;
	truncate(size: number): void;
	getSize(): number;
	flush(): void;
	close(): void;
};

/** The folder in the browser's file storage. */
export const TAKES_FOLDER = 'takes';
export const wavName = (id: string) => `${id}.wav`;
const infoName = (id: string) => `${id}.json`;

/** How many bytes are read at once to measure a take. */
const READ_BYTES = 1 << 23;

/** Opens a file to write in place, so that what is written stays when the page closes. No one else can open it then. */
async function openFile(folder: FileSystemDirectoryHandle, name: string, create = false): Promise<SyncFile> {
	const handle = await folder.getFileHandle(name, { create });
	return (handle as unknown as { createSyncAccessHandle(): Promise<SyncFile> }).createSyncAccessHandle();
}

async function writeInfo(folder: FileSystemDirectoryHandle, id: string, info: TakeInfo): Promise<void> {
	const file = await openFile(folder, infoName(id), true);
	try {
		const bytes = new TextEncoder().encode(JSON.stringify(info));
		// Without room for more, this fails before what is there is written over.
		if (bytes.length > file.getSize()) file.truncate(bytes.length);
		if (file.write(bytes, { at: 0 }) < bytes.length) throw new Error('No room for what is kept about the take');
		file.truncate(bytes.length);
	} finally {
		file.close();
	}
}

async function readInfo(folder: FileSystemDirectoryHandle, id: string): Promise<TakeInfo> {
	try {
		const handle = await folder.getFileHandle(infoName(id));
		return (JSON.parse(await (await handle.getFile()).text()) as TakeInfo | null) ?? {};
	} catch (error) {
		if (!['NotFoundError', 'SyntaxError'].includes((error as Error).name)) throw error;
		// The page closed before it was written. The sound is still worth keeping.
		return {};
	}
}

/** The take that is being recorded. Its sound goes to storage as it comes, and none of it stays in memory. */
export class TakeWriter {
	readonly #folder: FileSystemDirectoryHandle;
	readonly #take: NewTake;
	readonly #sampleRate: number;
	readonly #file: SyncFile;
	readonly #peaks = new PeakTracker();
	#dataBytes = 0;

	private constructor(folder: FileSystemDirectoryHandle, take: NewTake, sampleRate: number, file: SyncFile) {
		this.#folder = folder;
		this.#take = take;
		this.#sampleRate = sampleRate;
		this.#file = file;
	}

	static async start(folder: FileSystemDirectoryHandle, take: NewTake, sampleRate: number): Promise<TakeWriter> {
		let file: SyncFile | undefined;
		try {
			await writeInfo(folder, take.id, { name: take.name, startedAt: take.startedAt });
			file = await openFile(folder, wavName(take.id), true);
			file.write(writeWavHeader(sampleRate, 0), { at: 0 });
			return new TakeWriter(folder, take, sampleRate, file);
		} catch (error) {
			file?.close();
			await removeTake(folder, take.id);
			throw error;
		}
	}

	/** Adds samples, left before right. Returns why it could not, and then the take has to be finished. */
	add(samples: Int16Array): CutShort | undefined {
		if (this.#dataBytes + samples.byteLength > MAX_DATA_BYTES) return 'long';
		try {
			const written = this.#file.write(samples, { at: WAV_HEADER_BYTES + this.#dataBytes });
			if (written < samples.byteLength) return 'full';
		} catch {
			return 'full';
		}
		this.#dataBytes += samples.byteLength;
		this.#peaks.add(samples);
		return undefined;
	}

	/** Closes the file. A take with no sound in it is removed. */
	async finish(): Promise<Take | undefined> {
		const { id, name, startedAt } = this.#take;
		try {
			this.#file.truncate(WAV_HEADER_BYTES + this.#dataBytes);
			this.#file.write(writeWavHeader(this.#sampleRate, this.#dataBytes), { at: 0 });
			this.#file.flush();
		} finally {
			this.#file.close();
		}
		if (this.#dataBytes === 0) {
			await removeTake(this.#folder, id);
			return undefined;
		}
		const peaks = this.#peaks.bars();
		try {
			await writeInfo(this.#folder, id, { name, startedAt, peaks });
		} catch {
			// With no room left, the next visit measures the take again.
		}
		return describe(this.#take, this.#sampleRate, this.#dataBytes, peaks);
	}
}

const describe = (
	take: NewTake,
	sampleRate: number,
	dataBytes: number,
	peaks: readonly number[],
	notes: readonly PlayedNote[] = []
): Take => ({
	...take,
	seconds: dataBytes / FRAME_BYTES / sampleRate,
	size: WAV_HEADER_BYTES + dataBytes,
	peaks,
	notes
});

/** Every take, the newest first. One that was cut off when its page closed is mended. */
export async function listTakes(folder: FileSystemDirectoryHandle): Promise<Take[]> {
	const ids: string[] = [];
	for await (const name of folder.keys()) if (name.endsWith('.wav')) ids.push(name.slice(0, -'.wav'.length));
	// A take that cannot be read, or that another tab removes now, does not hide the rest.
	const takes = await Promise.all(ids.map((id) => readTake(folder, id).catch(() => undefined)));
	return takes.filter((take) => take !== undefined).sort((one, two) => two.startedAt - one.startedAt);
}

async function readTake(folder: FileSystemDirectoryHandle, id: string): Promise<Take | undefined> {
	const file = await (await folder.getFileHandle(wavName(id))).getFile();
	// Another tab is about to record it, or it has no sound.
	if (file.size <= WAV_HEADER_BYTES) return undefined;
	const { name = 'Take', startedAt = file.lastModified, peaks, notes } = await readInfo(folder, id);
	const take = { id, name, startedAt };
	if (!peaks) return mendTake(folder, take, notes);
	const { sampleRate, dataBytes } = readWavHeader(new Uint8Array(await file.slice(0, WAV_HEADER_BYTES).arrayBuffer()));
	return describe(take, sampleRate, dataBytes, peaks, notes);
}

/** Writes what the end of a recording would have written. `undefined` when it cannot be opened. */
async function mendTake(
	folder: FileSystemDirectoryHandle,
	take: NewTake,
	notes: readonly PlayedNote[] | undefined
): Promise<Take | undefined> {
	let file: SyncFile;
	try {
		file = await openFile(folder, wavName(take.id));
	} catch {
		// Another tab is recording it.
		return undefined;
	}
	const peaks = new PeakTracker();
	let sampleRate: number;
	let dataBytes: number;
	try {
		dataBytes = Math.floor((file.getSize() - WAV_HEADER_BYTES) / FRAME_BYTES) * FRAME_BYTES;
		const header = new Uint8Array(WAV_HEADER_BYTES);
		file.read(header, { at: 0 });
		({ sampleRate } = readWavHeader(header));
		const samples = new Int16Array(READ_BYTES / Int16Array.BYTES_PER_ELEMENT);
		for (let at = 0; at < dataBytes; at += READ_BYTES) {
			file.read(samples, { at: WAV_HEADER_BYTES + at });
			// Lets a take that starts meanwhile be written.
			await new Promise((resolve) => setTimeout(resolve));
			peaks.add(samples.subarray(0, Math.min(READ_BYTES, dataBytes - at) / Int16Array.BYTES_PER_ELEMENT));
		}
		file.truncate(WAV_HEADER_BYTES + dataBytes);
		file.write(writeWavHeader(sampleRate, dataBytes), { at: 0 });
	} finally {
		file.close();
	}
	const bars = peaks.bars();
	try {
		await writeInfo(folder, take.id, { name: take.name, startedAt: take.startedAt, peaks: bars, notes });
	} catch {
		// With no room left, the next visit measures the take again.
	}
	return describe(take, sampleRate, dataBytes, bars, notes);
}

export async function renameTake(folder: FileSystemDirectoryHandle, id: string, name: string): Promise<void> {
	await writeInfo(folder, id, { ...(await readInfo(folder, id)), name });
}

/** Keeps the notes that were played with a take. */
export async function addNotes(
	folder: FileSystemDirectoryHandle,
	id: string,
	notes: readonly PlayedNote[]
): Promise<void> {
	await writeInfo(folder, id, { ...(await readInfo(folder, id)), notes });
}

export async function removeTake(folder: FileSystemDirectoryHandle, id: string): Promise<void> {
	for (const name of [wavName(id), infoName(id)]) {
		try {
			await folder.removeEntry(name);
		} catch (error) {
			// Another tab may have removed it.
			if ((error as Error).name !== 'NotFoundError') throw error;
		}
	}
}
