import { fileURLToPath } from 'node:url';
import { type Browser, chromium, type Page } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';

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

type FakePort = { name: string; state: string; onmidimessage?: (event: object) => void };
type FakeWindow = { fakeFm1: FakePort };

/** Opens the site in a browser whose MIDI devices are one with this name, or in one with no MIDI at all. */
const openPage = async (device?: string, width = 1280): Promise<Page> => {
	const page = await browser.newPage({ viewport: { width, height: 800 } });
	await page.addInitScript((name) => {
		const port = { name: name ?? '', state: 'connected' };
		Object.assign(window, { fakeFm1: port });
		const value = name === undefined ? undefined : () => Promise.resolve({ inputs: new Map([['1', port]]) });
		Object.defineProperty(Navigator.prototype, 'requestMIDIAccess', { value });
	}, device);
	await page.goto(site, { waitUntil: 'networkidle' });
	return page;
};

const press = (page: Page, pitch: number) =>
	page.evaluate((note) => {
		const { fakeFm1 } = window as unknown as FakeWindow;
		fakeFm1.onmidimessage?.({ data: [0x90, note, 100], timeStamp: performance.now() });
	}, pitch);

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const mode = (page: Page, name: string) => page.getByRole('radio', { name, exact: true });
const notes = (page: Page) => page.getByRole('list', { name: 'Your notes' });

it('links the FM-1 and calls notes played on time right', async () => {
	const page = await openPage('FM-1');
	expect(await mode(page, 'Play along').isDisabled()).toBe(true);
	await button(page, 'Link the FM-1').click();
	await page.getByText('Keys set up for M-VAVE stock (V16).').waitFor();
	await mode(page, 'Play along').click();
	await page.getByRole('switch', { name: 'Count in one bar' }).uncheck({ force: true });

	// Plays each key as it lights. A slow machine may be late for one of them, so this asks only for one right note.
	await page.evaluate(() => {
		const { fakeFm1 } = window as unknown as FakeWindow;
		const keys = document.querySelector('.keys');
		if (!keys) return;
		new MutationObserver(() => {
			const key = /Press [^(]*\(key (\d+)\)/.exec(keys.getAttribute('aria-label') ?? '')?.[1];
			if (key) fakeFm1.onmidimessage?.({ data: [0x90, 52 + Number(key), 100], timeStamp: performance.now() });
		}).observe(keys, { attributeFilter: ['aria-label'] });
	});
	await button(page, 'Play').click();
	await expect.poll(() => notes(page).textContent(), { timeout: 5000 }).toMatch(/Right [1-9]/);
	await page.close();
});

it('waits at each note until it is played', async () => {
	const page = await openPage('FM-1');
	await button(page, 'Link the FM-1').click();
	await mode(page, 'Wait for me').click();
	await page.getByRole('switch', { name: 'Count in one bar' }).uncheck({ force: true });
	await button(page, 'Play').click();
	await page.getByRole('img', { name: /Press E \(key 12\)\./ }).waitFor();
	await page.waitForTimeout(700);
	await page.getByText('Next: E, then E.').waitFor();
	await press(page, 65);
	await page.getByText('Wrong key', { exact: true }).waitFor();
	await press(page, 64);
	await expect.poll(() => notes(page).textContent()).toMatch(/Right 1\s*Wrong keys 1/);
	await page.close();
});

it('sets up the keys of another firmware, and remembers them', async () => {
	const page = await openPage('Groovebox');
	await button(page, 'Link the FM-1').click();
	await page.getByText('Is this the FM-1?').waitFor();
	expect(await mode(page, 'Play along').isDisabled()).toBe(true);

	await page.locator('.side').getByRole('button', { name: 'Set up keys' }).click();
	const dialog = page.getByRole('dialog', { name: 'Set up keys' });
	await dialog.getByRole('img', { name: /Press F \(key 1\)\./ }).waitFor();
	await press(page, 48);
	await dialog.getByText('Heard C3 from Groovebox.', { exact: true }).waitFor();
	await press(page, 70);
	await dialog
		.getByRole('status')
		.getByText(/should send D5/)
		.waitFor();
	await press(page, 74);
	await press(page, 48);
	await dialog
		.getByRole('status')
		.getByText(/The octave buttons do not move the notes/)
		.waitFor();
	await button(page, 'Done').click();
	await dialog.waitFor({ state: 'hidden' });
	const focused = () => page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
	await expect.poll(focused).toBe('Link to the FM-1');
	await page.getByText('Keys set up. The lowest key sends C3.').waitFor();
	expect(await page.getByText('Octave now').count()).toBe(0);
	expect(await mode(page, 'Play along').isEnabled()).toBe(true);

	await page.reload();
	await button(page, 'Link the FM-1').click();
	await page.getByText('Keys set up. The lowest key sends C3.').waitFor();
	await page.close();
});

it('picks a layout in place of the presses', async () => {
	const page = await openPage('Groovebox', 390);
	await button(page, 'Link the FM-1').click();
	await button(page, 'Set up keys').first().click();
	await page.getByRole('combobox', { name: 'Or pick a layout' }).click();
	await page.getByRole('option', { name: 'Backline' }).click();
	await button(page, 'Done').click();
	await page.getByRole('group', { name: 'Link to the FM-1' }).getByText('Keys set up for Backline.').waitFor();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
	await page.close();
});

it('still plays in a browser with no Web MIDI, and says why the other two are off', async () => {
	const page = await openPage();
	await page.getByRole('alert').getByText('This browser cannot read the FM-1').waitFor();
	expect(await button(page, 'Link the FM-1').count()).toBe(0);
	for (const name of ['Play along', 'Wait for me']) expect(await mode(page, name).isDisabled()).toBe(true);
	await page.getByText('they need a browser that can read the FM-1.').waitFor();
	await page.getByRole('switch', { name: 'Count in one bar' }).uncheck({ force: true });
	await button(page, 'Play').click();
	await page.getByRole('img', { name: /Press E \(key 12\)\./ }).waitFor();
	await page.close();
});
