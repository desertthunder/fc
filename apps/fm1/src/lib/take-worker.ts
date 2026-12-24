/** Keeps the takes in the browser's file storage. Only a worker can write a file there in place, in every browser. */
import type { PlayedNote } from '@fc/midi-file';
import {
	addNotes,
	type CutShort,
	listTakes,
	type NewTake,
	removeTake,
	renameTake,
	type Take,
	TAKES_FOLDER,
	TakeWriter
} from './take-files';

/** The sound of a take, as the worklet sends it: samples, then `null` at the end. */
export type SoundMessage = Int16Array | null;

export type Recorded = {
	/** `undefined` when no sound came. */
	readonly take: Take | undefined;
	/** Why it ended before Stop, if it did. */
	readonly cutShort: CutShort | undefined;
};

/** What the page can ask for, and what it gets back. */
export type TakeRequests = {
	list: { ask: undefined; answer: Take[] };
	/** Answers when the take ends. */
	record: { ask: { take: NewTake; sampleRate: number; sound: MessagePort }; answer: Recorded };
	/** Ends the take after the sound that has come, for when the worklet cannot. */
	finish: { ask: undefined; answer: void };
	/** Keeps the notes of a take that ended. */
	addNotes: { ask: { id: string; notes: readonly PlayedNote[] }; answer: void };
	rename: { ask: { id: string; name: string }; answer: void };
	remove: { ask: { id: string }; answer: void };
};

export type Request = {
	[Kind in keyof TakeRequests]: {
		readonly number: number;
		readonly kind: Kind;
		readonly ask: TakeRequests[Kind]['ask'];
	};
}[keyof TakeRequests];

export type Answer = { readonly number: number; readonly answer?: unknown; readonly error?: string };

/** How long no sound comes, in milliseconds, before a take that was asked to finish counts as over. */
const QUIET = 100;

let isFinishAsked = false;
/** Ends the take once the sound that is still on its way has been written. */
let endSoon: (() => void) | undefined;

async function openFolder(): Promise<FileSystemDirectoryHandle> {
	const root = await navigator.storage.getDirectory();
	return root.getDirectoryHandle(TAKES_FOLDER, { create: true });
}

async function record({ take, sampleRate, sound }: TakeRequests['record']['ask']): Promise<Recorded> {
	isFinishAsked = false;
	const writer = await TakeWriter.start(await openFolder(), take, sampleRate);
	const cutShort = await new Promise<CutShort | undefined>((resolve) => {
		let quiet: ReturnType<typeof setTimeout> | undefined;
		endSoon = () => {
			clearTimeout(quiet);
			quiet = setTimeout(() => resolve(undefined), QUIET);
		};
		if (isFinishAsked) endSoon();
		// What the worklet sent while the file was opened waits in the port.
		sound.onmessage = ({ data }: MessageEvent<SoundMessage>) => {
			const cut = data ? writer.add(data) : undefined;
			if (!data || cut) resolve(cut);
			else if (isFinishAsked) endSoon?.();
			if (cut) sound.onmessage = null;
		};
	});
	endSoon = undefined;
	sound.close();
	return { take: await writer.finish(), cutShort };
}

async function answer(request: Request): Promise<unknown> {
	switch (request.kind) {
		case 'list':
			return listTakes(await openFolder());
		case 'record':
			return record(request.ask);
		case 'finish':
			isFinishAsked = true;
			return endSoon?.();
		case 'addNotes':
			return addNotes(await openFolder(), request.ask.id, request.ask.notes);
		case 'rename':
			return renameTake(await openFolder(), request.ask.id, request.ask.name);
		case 'remove':
			return removeTake(await openFolder(), request.ask.id);
	}
}

self.onmessage = async ({ data }: MessageEvent<Request>) => {
	const { number } = data;
	let reply: Answer;
	try {
		reply = { number, answer: await answer(data) };
	} catch (error) {
		reply = { number, error: (error as Error).name };
	}
	self.postMessage(reply);
};
