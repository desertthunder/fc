import type { PlayedNote } from '@fc/midi-file';
import { keepStorage } from './storage';
import { type CutShort, type Take, TAKES_FOLDER, wavName } from './take-files';
import { nextTakeName } from './take-text';
import type { Answer, Recorded, TakeRequests } from './take-worker';
import TakeWorker from './take-worker.ts?worker';

/**
 * What went wrong with the takes. `storage` when the browser gives the site no room at all, `no-room` when a take could
 * not start for lack of it, `notes` when its notes are only in this page.
 */
export type TakeProblem = CutShort | 'storage' | 'no-room' | 'notes' | 'record' | 'open' | 'rename' | 'remove';

type Waiting = { readonly resolve: (answer: never) => void; readonly reject: (error: Error) => void };

/** The takes kept in this browser. */
export class TakeLibrary {
	#takes = $state.raw<readonly Take[]>();
	#problem = $state.raw<TakeProblem>();
	#worker: Worker | undefined;
	#lastNumber = 0;
	#loading: Promise<void> | undefined;
	/** The questions the worker has not answered, by number. */
	#waiting: Record<number, Waiting> = {};

	/** The newest first. `undefined` until they are read. */
	get takes(): readonly Take[] | undefined {
		return this.#takes;
	}

	get problem(): TakeProblem | undefined {
		return this.#problem;
	}

	/** Reads the list again, as another tab may have changed it. */
	load(): Promise<void> {
		this.#loading ??= this.#load().finally(() => (this.#loading = undefined));
		return this.#loading;
	}

	async #load(): Promise<void> {
		try {
			const before = this.#takes;
			const takes = await this.#ask('list', undefined);
			// A take that was added, renamed or removed meanwhile may be missing from the answer.
			if (before !== this.#takes) return await this.#load();
			this.#takes = takes;
			this.#problem = undefined;
		} catch {
			this.#problem = 'storage';
		}
	}

	/**
	 * Records what comes through the port until it ends, and adds it to the list. When it has ended, `notesOf` gives the
	 * notes played in that many seconds. Never rejects.
	 */
	async record(
		sampleRate: number,
		sound: MessagePort,
		notesOf: (seconds: number) => readonly PlayedNote[]
	): Promise<void> {
		this.#problem = undefined;
		const take = { id: crypto.randomUUID(), name: nextTakeName(this.#takes ?? []), startedAt: Date.now() };
		let recorded: Recorded;
		try {
			recorded = await this.#ask('record', { take, sampleRate, sound }, [sound]);
		} catch (error) {
			this.#problem = (error as Error).message === 'QuotaExceededError' ? 'no-room' : 'record';
			return;
		}
		this.#problem = recorded.cutShort;
		if (!recorded.take) return;
		const { id, seconds } = recorded.take;
		const notes = notesOf(seconds);
		if (notes.length > 0) {
			try {
				await this.#ask('addNotes', { id, notes });
			} catch {
				this.#problem = 'notes';
			}
		}
		this.#takes = [{ ...recorded.take, notes }, ...(this.#takes ?? []).filter((each) => each.id !== id)];
		void keepStorage();
	}

	/** Ends the take that is recorded, whether or not its sound came to an end. */
	async finish(): Promise<void> {
		await this.#ask('finish', undefined);
	}

	async rename(id: string, name: string): Promise<void> {
		if (!(await this.#try('rename', () => this.#ask('rename', { id, name })))) return;
		this.#takes = this.#takes?.map((take) => (take.id === id ? { ...take, name } : take));
	}

	async remove(id: string): Promise<void> {
		if (!(await this.#try('remove', () => this.#ask('remove', { id })))) return;
		this.#takes = this.#takes?.filter((take) => take.id !== id);
	}

	/** The WAV file of a take. `undefined` when it is gone. */
	async open(id: string): Promise<File | undefined> {
		let file: File | undefined;
		await this.#try('open', async () => {
			const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle(TAKES_FOLDER);
			file = await (await folder.getFileHandle(wavName(id))).getFile();
		});
		return file;
	}

	/** Whether it worked. */
	async #try(problem: TakeProblem, act: () => Promise<void>): Promise<boolean> {
		try {
			await act();
			this.#problem = undefined;
			return true;
		} catch {
			this.#problem = problem;
			return false;
		}
	}

	#ask<Kind extends keyof TakeRequests>(
		kind: Kind,
		ask: TakeRequests[Kind]['ask'],
		transfer: Transferable[] = []
	): Promise<TakeRequests[Kind]['answer']> {
		this.#worker ??= this.#startWorker();
		const number = ++this.#lastNumber;
		const answer = new Promise<TakeRequests[Kind]['answer']>((resolve, reject) => {
			this.#waiting[number] = { resolve, reject };
		});
		this.#worker.postMessage({ number, kind, ask }, transfer);
		return answer;
	}

	#startWorker(): Worker {
		const worker = new TakeWorker();
		worker.onmessage = ({ data }: MessageEvent<Answer>) => {
			const { resolve, reject } = this.#waiting[data.number];
			delete this.#waiting[data.number];
			if (data.error === undefined) resolve(data.answer as never);
			else reject(new Error(data.error));
		};
		// Its script did not load.
		worker.onerror = () => {
			for (const { reject } of Object.values(this.#waiting)) reject(new Error('NetworkError'));
			this.#waiting = {};
			worker.terminate();
			this.#worker = undefined;
		};
		return worker;
	}
}

/** The site's takes. They outlive the page, so a take that ends as another tab opens is still added. */
export const library = new TakeLibrary();
