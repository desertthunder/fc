import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type Browser, chromium } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const RATE = 48_000;
/** The open A string, 20 cents flat. */
const FLAT_A = 110 * 2 ** (-20 / 1200);

/** A second of a steady note as a 16-bit mono WAV file, which Chromium plays round and round as its microphone. */
const wav = (frequency: number) => {
	// Whole turns of the wave, so it does not click where it starts again.
	const length = Math.round((Math.round(frequency) * RATE) / frequency);
	const data = Buffer.alloc(44 + 2 * length);
	data.write('RIFF', 0);
	data.writeUInt32LE(36 + 2 * length, 4);
	data.write('WAVEfmt ', 8);
	data.writeUInt32LE(16, 16);
	data.writeUInt16LE(1, 20);
	data.writeUInt16LE(1, 22);
	data.writeUInt32LE(RATE, 24);
	data.writeUInt32LE(2 * RATE, 28);
	data.writeUInt16LE(2, 32);
	data.writeUInt16LE(16, 34);
	data.write('data', 36);
	data.writeUInt32LE(2 * length, 40);
	for (let n = 0; n < length; n++) {
		const phase = (2 * Math.PI * frequency * n) / RATE;
		data.writeInt16LE(Math.round(8000 * (Math.sin(phase) + Math.sin(2 * phase))), 44 + 2 * n);
	}
	return data;
};

let folder: string;
let server: PreviewServer;
let browser: Browser;
let site: string;

beforeAll(async () => {
	folder = await mkdtemp(join(tmpdir(), 'tuner-'));
	const sound = join(folder, 'flat-a.wav');
	await writeFile(sound, wav(FLAT_A));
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

/** Open a guitar drill, and count how often the page asks for the microphone and how many inputs it holds open. */
const openDrill = async (drill: string, allowed: boolean) => {
	const context = await browser.newContext({ permissions: allowed ? ['microphone'] : [] });
	const page = await context.newPage();
	await page.addInitScript(() => {
		const counts = { asked: 0, open: 0 };
		Object.assign(window, { counts });
		const ask = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
		navigator.mediaDevices.getUserMedia = async (constraints) => {
			counts.asked++;
			const stream = await ask(constraints);
			for (const track of stream.getTracks()) {
				counts.open++;
				const stop = track.stop.bind(track);
				track.stop = () => {
					counts.open--;
					stop();
				};
			}
			return stream;
		};
	});
	await page.goto(`${site}play?drill=${drill}`);
	const tune = page.getByRole('button', { name: 'Tune', exact: true }).first();
	await tune.waitFor();
	const counts = () => page.evaluate(() => (window as unknown as { counts: { asked: number; open: number } }).counts);
	return { page, tune, counts };
};

it('listens only while it is open, and shows how far off the string it hears is', async () => {
	const { page, tune, counts } = await openDrill('power-chords/palm-muted-eighths', true);
	expect(await counts()).toEqual({ asked: 0, open: 0 });

	await tune.click();
	const reading = page.getByRole('region', { name: 'String 5' });
	await reading.getByText('20 cents flat', { exact: true }).waitFor();
	expect(await reading.getByText('Tighten the string a little.').isVisible()).toBe(true);
	expect(await page.getByRole('button', { name: /^String 5/ }).getAttribute('aria-pressed')).toBe('true');
	expect(await counts()).toEqual({ asked: 1, open: 1 });

	await page.getByRole('button', { name: /^String 4/ }).click();
	await page.getByRole('region', { name: 'String 4' }).getByText('5 half steps flat', { exact: true }).waitFor();
	expect(await page.getByText('This is nearer to string 5.').isVisible(), 'warns about the wrong string').toBe(true);

	await page.goBack();
	await tune.waitFor();
	expect(await counts()).toEqual({ asked: 1, open: 0 });
	expect(await tune.evaluate((button) => button === document.activeElement)).toBe(true);
});

it('opens on the tuning of the drill, says when the microphone is refused, and asks again', async () => {
	const { page, tune, counts } = await openDrill('power-chords/drop-d', false);
	await tune.click();
	expect(await page.getByRole('button', { name: /^String 6/ }).textContent()).toContain('D2');
	await page.getByRole('alert').getByText('The microphone is blocked').waitFor();
	await page.context().grantPermissions(['microphone']);
	await page.getByRole('button', { name: 'Try again' }).click();
	await page.getByRole('region', { name: 'String 5' }).getByText('20 cents flat', { exact: true }).waitFor();
	expect(await page.getByRole('alert').count()).toBe(0);
	expect((await counts()).asked).toBe(2);
});
