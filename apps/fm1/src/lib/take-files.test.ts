import { beforeEach, describe, expect, it } from 'vitest';
import { listTakes, removeTake, renameTake, TakeWriter } from './take-files';
import { FakeFolder } from './testing/file-storage';
import { readWavHeader, WAV_HEADER_BYTES } from './wav';

const RATE = 44_100;

let storage: FakeFolder;
let folder: FileSystemDirectoryHandle;
beforeEach(() => {
	storage = new FakeFolder();
	folder = storage.handle;
});

const newTake = (id: string, startedAt = 1000) => ({ id, name: `Take ${id}`, startedAt });
/** A second of sound at half of full scale on the left, and a quarter on the right. */
const second = () => Int16Array.from({ length: 2 * RATE }, (_, at) => (at % 2 === 0 ? 0x4000 : -0x2000));
const wavOf = (id: string) => storage.files.get(`${id}.wav`)!.bytes;

describe('TakeWriter', () => {
	it('puts the samples in storage as they come, and leaves a WAV file of them', async () => {
		const writer = await TakeWriter.start(folder, newTake('1'), RATE);
		writer.add(second());
		expect(wavOf('1')).toHaveLength(WAV_HEADER_BYTES + 4 * RATE);
		writer.add(second());
		const take = await writer.finish();
		expect(take).toMatchObject({ name: 'Take 1', seconds: 2, size: WAV_HEADER_BYTES + 8 * RATE });
		expect(new Set(take?.peaks)).toEqual(new Set([0.5]));
		expect(readWavHeader(wavOf('1'))).toEqual({ sampleRate: RATE, dataBytes: 8 * RATE });
		expect(await listTakes(folder)).toEqual([take]);
	});

	it('leaves nothing of a take with no sound', async () => {
		const writer = await TakeWriter.start(folder, newTake('1'), RATE);
		expect(await writer.finish()).toBeUndefined();
		expect(storage.files.size).toBe(0);
	});

	it('keeps what fits when there is no more room', async () => {
		storage.room = 5 * RATE;
		const writer = await TakeWriter.start(folder, newTake('1'), RATE);
		expect(writer.add(second())).toBeUndefined();
		expect(writer.add(second())).toBe('full');
		expect(await writer.finish()).toMatchObject({ seconds: 1 });
		expect(await listTakes(folder)).toMatchObject([{ name: 'Take 1', seconds: 1 }]);
	});
});

describe('listTakes', () => {
	it('puts the newest first', async () => {
		for (const [id, startedAt] of [
			['1', 1000],
			['2', 3000],
			['3', 2000]
		] as const) {
			const writer = await TakeWriter.start(folder, newTake(id, startedAt), RATE);
			writer.add(second());
			await writer.finish();
		}
		expect((await listTakes(folder)).map(({ id }) => id)).toEqual(['2', '3', '1']);
	});

	it('leaves out a take another tab records, and mends it once that tab has closed', async () => {
		const writer = await TakeWriter.start(folder, newTake('1'), RATE);
		writer.add(second());
		expect(await listTakes(folder)).toEqual([]);

		const file = storage.files.get('1.wav')!;
		file.isOpen = false;
		// Half a frame, as a closing page can leave.
		file.bytes = new Uint8Array([...file.bytes, 1, 2]);
		const mended = await listTakes(folder);
		expect(mended).toMatchObject([{ name: 'Take 1', startedAt: 1000, seconds: 1 }]);
		expect(new Set(mended[0].peaks)).toEqual(new Set([0.5]));
		expect(readWavHeader(wavOf('1'))).toEqual({ sampleRate: RATE, dataBytes: 4 * RATE });
		expect(wavOf('1')).toHaveLength(WAV_HEADER_BYTES + 4 * RATE);
		expect(await listTakes(folder)).toEqual(mended);
	});
});

it('renames and removes a take', async () => {
	const writer = await TakeWriter.start(folder, newTake('1'), RATE);
	writer.add(second());
	const take = await writer.finish();
	await renameTake(folder, '1', 'Pads');
	expect(await listTakes(folder)).toEqual([{ ...take, name: 'Pads' }]);
	await removeTake(folder, '1');
	expect(storage.files.size).toBe(0);
	await expect(removeTake(folder, '1')).resolves.toBeUndefined();
});
