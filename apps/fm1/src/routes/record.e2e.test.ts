import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readMidiFile, secondsAt } from '@fc/midi-file';
import { type Browser, type BrowserContext, chromium, type Page } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { readWavHeader, WAV_HEADER_BYTES, writeWavHeader } from '#lib/wav.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const RATE = 48_000;
const TONE = 441;
/** The loudest sample on the left and on the right. The left is about -12 dB. */
const LEVELS = [0.25, 0.1];

/** A second of the tone, which Chromium plays round and round as its microphone. It is whole turns long. */
const toneFile = () => {
	const samples = Int16Array.from({ length: 2 * RATE }, (_, at) =>
		Math.round(LEVELS[at % 2] * 0x8000 * Math.sin((2 * Math.PI * TONE * Math.floor(at / 2)) / RATE))
	);
	return Buffer.concat([writeWavHeader(RATE, samples.byteLength), Buffer.from(samples.buffer)]);
};

let folder: string;
let server: PreviewServer;
let browser: Browser;
let site: string;

beforeAll(async () => {
	folder = await mkdtemp(join(tmpdir(), 'fm1-record-'));
	const sound = join(folder, 'tone.wav');
	await writeFile(sound, toneFile());
	server = await preview({ root, logLevel: 'warn', preview: { host: '127.0.0.1', port: 0 } });
	site = server.resolvedUrls?.local[0] ?? '';
	browser = await chromium.launch({
		// The headless shell Playwright starts by default gives a page no microphone.
		channel: 'chromium',
		args: ['--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${sound}`]
	});
});

afterAll(async () => {
	await browser?.close();
	await server?.close();
	await rm(folder, { recursive: true, force: true });
});

const allowed = (options: Parameters<Browser['newContext']>[0] = {}) =>
	browser.newContext({ permissions: ['microphone'], ...options });

type FakePort = { name: string; state: string; onmidimessage?: (event: object) => void };

/** Opens the Record tab. `midi` is the name of the MIDI device that is plugged in, or `null` for a browser with no MIDI. */
const openRecord = async (context: BrowserContext, midi?: string | null): Promise<Page> => {
	const page = await context.newPage();
	if (midi !== undefined)
		await page.addInitScript((name) => {
			const port = { name, state: 'connected' };
			Object.assign(window, { fakeFm1: port });
			const value = name === null ? undefined : () => Promise.resolve({ inputs: new Map([['1', port]]) });
			Object.defineProperty(Navigator.prototype, 'requestMIDIAccess', { value });
		}, midi);
	await page.addInitScript(() => {
		const opened: MediaStreamTrack[] = [];
		Object.assign(window, { opened });
		const ask = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
		navigator.mediaDevices.getUserMedia = async (constraints) => {
			const stream = await ask(constraints);
			opened.push(...stream.getTracks());
			return stream;
		};
	});
	await page.goto(`${site}record`);
	return page;
};

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const takes = (page: Page) => page.getByRole('region', { name: 'Takes' }).getByRole('listitem');
const liveTracks = (page: Page) =>
	page.evaluate(
		() =>
			(window as unknown as { opened: MediaStreamTrack[] }).opened.filter(({ readyState }) => readyState === 'live')
				.length
	);
const recordFor = async (page: Page, length: string) => {
	await button(page, 'Record').click();
	await page.getByRole('timer').getByText(length).waitFor();
	await button(page, 'Stop').click();
};
/** Sends MIDI messages from the device, each `at` milliseconds from now. */
const sendMidi = (page: Page, ...messages: { data: number[]; at: number }[]) =>
	page.evaluate((sent) => {
		const { fakeFm1 } = window as unknown as { fakeFm1: FakePort };
		const now = performance.now();
		for (const { data, at } of sent) fakeFm1.onmidimessage?.({ data, timeStamp: now + at });
	}, messages);
const notesToggle = (page: Page) => page.getByRole('switch', { name: 'Also record the notes I play' });
/** The size of the take that is being recorded, in bytes. */
const sizeInStorage = (page: Page) =>
	page.evaluate(async () => {
		const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('takes');
		for await (const [name, handle] of folder.entries())
			if (name.endsWith('.wav')) return (await (handle as FileSystemFileHandle).getFile()).size;
		return 0;
	});

it('records a tone, and saves it as a WAV file with its length and level', async () => {
	const context = await allowed();
	const page = await openRecord(context);
	await expect.poll(() => page.getByRole('meter', { name: 'Level' }).getAttribute('aria-valuetext')).toBe('−12 dB');
	await recordFor(page, '0:02');
	await takes(page).getByText('Take 1').waitFor();
	expect(await takes(page).textContent()).toMatch(/0:0[23] · Today/);

	const saving = page.waitForEvent('download');
	await button(page, 'Save WAV').click();
	const download = await saving;
	expect(download.suggestedFilename()).toBe('Take 1.wav');
	const file = await readFile(await download.path());
	const { sampleRate, dataBytes } = readWavHeader(file);
	expect(file.length).toBe(WAV_HEADER_BYTES + dataBytes);
	const seconds = dataBytes / 4 / sampleRate;
	expect(seconds).toBeGreaterThanOrEqual(2);
	expect(seconds).toBeLessThan(4);

	const channel = (offset: number) =>
		Array.from(
			{ length: dataBytes / 4 },
			(_, frame) => file.readInt16LE(WAV_HEADER_BYTES + 4 * frame + offset) / 0x8000
		);
	for (const [index, samples] of [channel(0), channel(2)].entries()) {
		expect(Math.max(...samples.slice(0, sampleRate))).toBeCloseTo(LEVELS[index], 2);
		const rising = samples.filter((sample, at) => at > 0 && samples[at - 1] < 0 && sample >= 0).length;
		expect(rising / seconds / TONE).toBeCloseTo(1, 1);
	}
	await context.close();
});

it('records the notes of a linked FM-1, and saves them as a MIDI file', async () => {
	const context = await allowed();
	const page = await openRecord(context, 'FM-1');
	expect(await notesToggle(page).isChecked()).toBe(false);
	await button(page, 'Link the FM-1').click();
	await expect.poll(() => notesToggle(page).isChecked()).toBe(true);

	await button(page, 'Record').click();
	await page.getByRole('timer').getByText('0:01').waitFor();
	await sendMidi(page, { data: [0x90, 60, 100], at: -400 }, { data: [0x80, 60, 0], at: -150 });
	// This one is still held at the end.
	await sendMidi(page, { data: [0x92, 67, 40], at: 0 });
	await page.getByRole('timer').getByText('0:02').waitFor();
	await button(page, 'Stop').click();
	await takes(page).getByText('2 notes').waitFor();
	await page.reload();
	await takes(page).getByText('2 notes').waitFor();

	const save = async (name: string) => {
		const saving = page.waitForEvent('download');
		await button(page, name).click();
		const download = await saving;
		return { name: download.suggestedFilename(), bytes: await readFile(await download.path()) };
	};
	const { sampleRate, dataBytes } = readWavHeader((await save('Save WAV')).bytes);
	const midi = await save('Save MIDI');
	expect(midi.name).toBe('Take 1.mid');
	const file = readMidiFile(midi.bytes, midi.name);
	if (!file.ok) throw new Error(file.refusal.title);
	const [first, held] = file.song.tracks.flatMap(({ notes }) =>
		notes.map(({ pitch, channel, start, length }) => ({
			pitch,
			channel,
			start: secondsAt(file.song, start),
			end: secondsAt(file.song, start + length)
		}))
	);
	expect(first).toMatchObject({ pitch: 60, channel: 0 });
	expect(first.end - first.start).toBeCloseTo(0.25, 2);
	expect(first.start).toBeGreaterThan(0.5);
	expect(held).toMatchObject({ pitch: 67, channel: 2 });
	expect(held.start - first.start).toBeCloseTo(0.4, 1);
	expect(held.end).toBeCloseTo(dataBytes / 4 / sampleRate, 2);
	await context.close();
});

it('keeps no notes when that is switched off', async () => {
	const context = await allowed();
	const page = await openRecord(context, 'FM-1');
	await button(page, 'Link the FM-1').click();
	await notesToggle(page).uncheck({ force: true });
	await button(page, 'Record').click();
	await sendMidi(page, { data: [0x90, 60, 100], at: 0 });
	await page.getByRole('timer').getByText('0:01').waitFor();
	await button(page, 'Stop').click();
	await takes(page).getByText('no notes').waitFor();
	expect(await button(page, 'Save MIDI').count()).toBe(0);
	await context.close();
});

it('records with no notes in a browser with no MIDI, and says why', async () => {
	const context = await allowed();
	const page = await openRecord(context, null);
	await page.getByText('This browser has no MIDI.').waitFor();
	expect(await notesToggle(page).isDisabled()).toBe(true);
	expect(await notesToggle(page).isChecked()).toBe(false);
	await recordFor(page, '0:01');
	await takes(page).getByText('no notes').waitFor();
	expect(await button(page, 'Save MIDI').count()).toBe(0);
	await context.close();
});

it('writes to storage as it records, and keeps the take when its tab closes', async () => {
	const context = await allowed();
	const page = await openRecord(context);
	await button(page, 'Record').click();
	await page.getByRole('timer').getByText('0:01').waitFor();
	const early = await sizeInStorage(page);
	expect(early).toBeGreaterThan(0);
	await page.getByRole('timer').getByText('0:02').waitFor();
	const late = await sizeInStorage(page);
	expect(late).toBeGreaterThan(early);
	await page.close();

	const next = await openRecord(context);
	await takes(next).getByText('Take 1').waitFor();
	expect(await takes(next).textContent()).toMatch(/0:0[23]/);
	expect(await sizeInStorage(next)).toBeGreaterThanOrEqual(late);
	await context.close();
});

it('saves the take and lets go of the input when another tab of the site opens', async () => {
	const context = await allowed();
	const page = await openRecord(context);
	await button(page, 'Record').click();
	await page.getByRole('timer').getByText('0:01').waitFor();
	expect(await liveTracks(page)).toBe(1);
	await page.getByRole('link', { name: 'Play along' }).click();
	await expect.poll(() => liveTracks(page)).toBe(0);
	await page.getByRole('link', { name: 'Record' }).click();
	await takes(page).getByText('Take 1').waitFor();
	await context.close();
});

it('plays, renames and deletes a take', async () => {
	const context = await allowed();
	const page = await openRecord(context);
	await recordFor(page, '0:01');
	await button(page, 'Play').click();
	await button(page, 'Stop').waitFor();
	// It goes back to Play when the take ends.
	await button(page, 'Play').waitFor();

	await button(page, 'Rename').click();
	await page.getByRole('textbox', { name: 'Name' }).fill('Pad idea');
	await page.keyboard.press('Enter');
	await takes(page).getByText('Pad idea').waitFor();
	await page.reload();
	await takes(page).getByText('Pad idea').waitFor();

	await button(page, 'Delete').click();
	await page.getByRole('dialog', { name: 'Delete Pad idea?' }).getByRole('button', { name: 'Delete' }).click();
	await page.getByText('No takes yet.').waitFor();
	expect(await sizeInStorage(page)).toBe(0);
	await context.close();
});

it('asks for the microphone only on a press, and says when it is blocked', async () => {
	const context = await browser.newContext();
	const page = await openRecord(context);
	await page.getByText('Allow the microphone to record').waitFor();
	expect(await button(page, 'Record').isDisabled()).toBe(true);
	expect(await liveTracks(page)).toBe(0);
	await button(page, 'Allow').click();
	await page.getByRole('alert').getByText('The microphone is blocked').waitFor();
	await context.grantPermissions(['microphone']);
	await button(page, 'Try again').click();
	await expect.poll(() => button(page, 'Record').evaluate((record) => record === document.activeElement)).toBe(true);
	expect(await button(page, 'Record').isEnabled()).toBe(true);
	await context.close();
});

it.each([320, 390, 1280])('cuts nothing off at a width of %i', async (width) => {
	const context = await allowed({ viewport: { width, height: 800 } });
	const page = await openRecord(context);
	await recordFor(page, '0:01');
	await takes(page).waitFor();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
	await context.close();
});
