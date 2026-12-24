import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Answer, Recorded, Request } from './take-worker';
import { FakeFolder } from './testing/file-storage';

const RATE = 44_100;

let storage: FakeFolder;
let openFolder: () => void;
let worker: { onmessage?: (event: { data: Request }) => void; postMessage: (answer: Answer) => void };
let answers: Answer[];

beforeEach(async () => {
	storage = new FakeFolder();
	answers = [];
	const opened = new Promise<void>((resolve) => (openFolder = resolve));
	worker = { postMessage: (answer) => answers.push(answer) };
	vi.stubGlobal('self', worker);
	vi.stubGlobal('navigator', {
		storage: { getDirectory: () => opened.then(() => ({ getDirectoryHandle: () => storage.handle })) }
	});
	vi.resetModules();
	await import('./take-worker');
	return () => vi.unstubAllGlobals();
});

let sound: MessageChannel;
afterEach(() => sound.port2.close());

const record = () => {
	sound = new MessageChannel();
	const take = { id: '1', name: 'Take 1', startedAt: 1000 };
	const ask = { take, sampleRate: RATE, sound: sound.port1 as unknown as MessagePort };
	worker.onmessage?.({ data: { number: 1, kind: 'record', ask } });
};
/** Half a second of sound. */
const half = () => new Int16Array(RATE).fill(1000);
const recorded = async () => {
	await vi.waitFor(() => expect(answers.some(({ number }) => number === 1)).toBe(true));
	return answers.find(({ number }) => number === 1)?.answer as Recorded;
};

it('records what came before the file was open, up to the end the audio thread sends', async () => {
	record();
	sound.port2.postMessage(half());
	openFolder();
	sound.port2.postMessage(half());
	sound.port2.postMessage(null);
	expect((await recorded()).take?.seconds).toBe(1);
});

it('writes the sound that waits before it ends a take the page finishes', async () => {
	record();
	sound.port2.postMessage(half());
	sound.port2.postMessage(half());
	worker.onmessage?.({ data: { number: 2, kind: 'finish', ask: undefined } });
	openFolder();
	expect((await recorded()).take?.seconds).toBe(1);
});

it('ends the take and says so when there is no more room', async () => {
	storage.room = 3 * RATE;
	record();
	openFolder();
	sound.port2.postMessage(half());
	sound.port2.postMessage(half());
	expect(await recorded()).toMatchObject({ cutShort: 'full', take: { seconds: 0.5 } });
});
