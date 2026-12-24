import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { type Browser, chromium, type Page } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { bigScreenRow, mirrorFill, mirrorMessage } from '../lib/testing/screen-messages.ts';

const root = fileURLToPath(new URL('../..', import.meta.url));

let server: PreviewServer;
let browser: Browser;
let site: string;

beforeAll(async () => {
	server = await preview({ root, logLevel: 'warn', preview: { host: '127.0.0.1', port: 0 } });
	site = server.resolvedUrls?.local[0] ?? '';
	browser = await chromium.launch();
});

afterAll(async () => {
	await browser?.close();
	await server?.close();
});

/** The left half red and the right half blue. */
const BIG_SCREEN = Array.from({ length: 240 }, (_, y) =>
	bigScreenRow(y, 0, [
		[120, 0xf800],
		[120, 0x001f]
	])
);
const MIRROR = [
	mirrorFill({ x: 0, y: 0, width: 120, height: 240 }, 0, 0xf800),
	mirrorFill({ x: 120, y: 0, width: 120, height: 240 }, 1, 0x001f)
];

type FakeWindow = { asks: number[][]; locks: number };

/**
 * Opens the Screen tab with an FM-1 that sends `messages` when it is asked for all of its screen in their format.
 * `change` runs in the page before the site does.
 */
async function openPage(messages?: number[][], width = 1280, change?: () => void): Promise<Page> {
	const page = await browser.newPage({ viewport: { width, height: 800 } });
	await page.addInitScript((screen) => {
		const fake = Object.assign(window as unknown as FakeWindow, { asks: [], locks: 0 });
		const inputs: { name: string; state: string; onmidimessage?: (event: object) => void }[] = [];
		const send = (message: Uint8Array) => {
			const ask = [...message];
			fake.asks.push(ask);
			const isWhole = ask[1] === 0x7d ? ask[4] === 1 : ask[8] === 1;
			if (!isWhole || screen?.[0][1] !== ask[1]) return;
			for (const input of inputs)
				for (const bytes of screen) input.onmidimessage?.({ data: Uint8Array.from(bytes), timeStamp: 1 });
		};
		const requestMIDIAccess = () => {
			const input = { name: 'FM-1', state: 'connected' };
			inputs.push(input);
			return Promise.resolve({
				inputs: new Map([['1', input]]),
				outputs: new Map([['1', { name: 'FM-1', state: 'connected', send }]])
			});
		};
		Object.defineProperty(Navigator.prototype, 'requestMIDIAccess', { value: requestMIDIAccess, configurable: true });
		// As a browser does, this lets go of every lock when the page is hidden.
		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'hidden') fake.locks = 0;
		});
		Object.defineProperty(Navigator.prototype, 'wakeLock', {
			value: {
				request: () => {
					fake.locks++;
					return Promise.resolve({ release: () => Promise.resolve(void fake.locks--) });
				}
			}
		});
	}, messages);
	if (change) await page.addInitScript(change);
	await page.goto(new URL('screen', site).href, { waitUntil: 'networkidle' });
	return page;
}

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const askCount = (page: Page) => page.evaluate(() => (window as unknown as FakeWindow).asks.length);
const lockCount = (page: Page) => page.evaluate(() => (window as unknown as FakeWindow).locks);
const picture = (page: Page) => page.getByRole('img', { name: "The FM-1's screen", exact: true });

/** The colors at the left and the right of the canvas. */
const colors = (page: Page) =>
	page.evaluate(() => {
		const context = document.querySelector('canvas')?.getContext('2d');
		return [10, 230].map((x) => [...(context?.getImageData(x, 120, 1, 1).data ?? [])].join());
	});

it.each([
	['FM-1 Big Screen', BIG_SCREEN],
	['fm1-base', MIRROR]
])('shows a screen sent in the %s format', async (_, messages) => {
	const page = await openPage(messages);
	expect(await button(page, 'Save a picture').isDisabled()).toBe(true);
	await button(page, 'Allow').click();
	await picture(page).waitFor();
	await expect.poll(() => colors(page)).toEqual(['255,0,0,255', '0,0,255,255']);
	await page.close();
});

it('stops asking when another tab of the site opens or the page is hidden', async () => {
	const page = await openPage(MIRROR);
	await button(page, 'Allow').click();
	await picture(page).waitFor();
	await expect.poll(() => lockCount(page)).toBe(1);
	const setVisible = (state: string) =>
		page.evaluate((value) => {
			Object.defineProperty(document, 'visibilityState', { value, configurable: true });
			document.dispatchEvent(new Event('visibilitychange'));
		}, state);

	await setVisible('hidden');
	const whenHidden = await askCount(page);
	await page.waitForTimeout(1500);
	expect(await askCount(page)).toBe(whenHidden);
	await setVisible('visible');
	await expect.poll(() => askCount(page)).toBeGreaterThan(whenHidden);

	await page.getByRole('link', { name: 'Record' }).click();
	await page.getByRole('heading', { level: 1, name: 'Record' }).waitFor();
	const whenLeft = await askCount(page);
	await page.waitForTimeout(1500);
	expect(await askCount(page)).toBe(whenLeft);
	expect(await lockCount(page)).toBe(0);
	await page.close();
});

it('saves a picture at 240 by 240 or as large as shown, and remembers the settings', async () => {
	const page = await openPage(BIG_SCREEN);
	const pick = async (label: string, option: string) => {
		await page.getByRole('combobox', { name: label, exact: true }).click();
		await page.getByRole('option', { name: option, exact: true }).click();
	};
	/** The width and height a PNG says it has. */
	const save = async () => {
		const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Save a picture').click()]);
		expect(download.suggestedFilename()).toMatch(/^fm1-screen-\d{4}-\d\d-\d\d-\d{6}\.png$/);
		const file = await readFile(await download.path());
		return [file.readUInt32BE(16), file.readUInt32BE(20)];
	};
	await button(page, 'Allow').click();
	await picture(page).waitFor();
	await pick('Size', '2x');
	expect(await save()).toEqual([240, 240]);
	await pick('Size of a saved picture', 'The size shown');
	expect(await save()).toEqual([480, 480]);

	await page.reload();
	await expect.poll(() => page.locator('canvas').evaluate((canvas) => canvas.clientWidth)).toBe(480);
	await page.close();
});

it('fills the display with the screen', async () => {
	const page = await openPage(BIG_SCREEN);
	await button(page, 'Allow').click();
	await button(page, 'Full screen').click();
	await expect.poll(() => page.evaluate(() => document.fullscreenElement?.className)).toContain('stage');
	const [width, height, shown] = await page.evaluate(() => [
		innerWidth,
		innerHeight,
		document.querySelector('canvas')?.clientWidth
	]);
	expect(shown).toBe(Math.min(width ?? 0, height ?? 0));
	await page.close();
});

it('offers Allow when the browser allowed SysEx before, but not the rest of MIDI', async () => {
	const page = await openPage(BIG_SCREEN, 1280, () => {
		Permissions.prototype.query = (permission: PermissionDescriptor & { sysex?: boolean }) =>
			Promise.resolve({ state: permission.sysex ? 'granted' : 'prompt' } as PermissionStatus);
	});
	await button(page, 'Allow').click();
	await picture(page).waitFor();
	await page.close();
});

it('says when the browser has no Web MIDI', async () => {
	const page = await openPage(undefined, 1280, () => {
		Object.defineProperty(Navigator.prototype, 'requestMIDIAccess', { value: undefined });
	});
	await page.getByRole('alert').getByText('This browser cannot read the FM-1').waitFor();
	expect(await button(page, 'Allow').count()).toBe(0);
	await page.close();
});

it('says when the firmware answers but sends no picture', async () => {
	const page = await openPage([mirrorMessage(0x50, [5, 1, 239, 239])]);
	await button(page, 'Allow').click();
	await page.getByRole('status').getByText('No picture yet').waitFor();
	await page.close();
});

it('says when the firmware does not send its screen', async () => {
	const page = await openPage(undefined, 390);
	await button(page, 'Allow').click();
	await page.getByRole('alert').getByText('This firmware does not send its screen').waitFor();
	const before = await askCount(page);
	await button(page, 'Try again').click();
	await expect.poll(() => askCount(page)).toBeGreaterThan(before);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
	await page.close();
});
