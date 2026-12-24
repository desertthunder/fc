import { readFile } from 'node:fs/promises';
import { type Browser, type BrowserContext, chromium, type Page } from 'playwright';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from 'vitest';
import { midiBytes } from '../lib/testing/midi-bytes.ts';
import { serveCopy } from '../lib/testing/serve-copy.ts';

let browser: Browser;
let context: BrowserContext;
let page: Page;
let site: Awaited<ReturnType<typeof serveCopy>>;

beforeAll(async () => {
	browser = await chromium.launch();
});

afterAll(async () => {
	await browser?.close();
});

beforeEach(async () => {
	site = await serveCopy();
	context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
	page = await context.newPage();
	await page.goto(site.url);
});

afterEach(async () => {
	await context?.close();
	await site?.close();
});

const button = (name: string) => page.getByRole('button', { name, exact: true });
const box = (name: string) => page.getByRole('combobox', { name });
const pick = async (label: string, option: string) => {
	await box(label).click();
	await page.getByRole('option', { name: option, exact: true }).click();
};
const addSong = async (name: string, pitches: number[]) => {
	const file = { name: `${name}.mid`, mimeType: 'audio/midi', buffer: Buffer.from(midiBytes(pitches)) };
	await page.locator('input[accept*=midi]').setInputFiles(file);
	await expect.poll(() => box('Song').textContent()).toContain(name);
};

const SCALE = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74];

it('opens the last song as it was left, also with no connection', async () => {
	await addSong('Scale', SCALE);
	await pick('You play', 'Left hand (below middle C)');
	await pick('The page plays', 'Nothing');
	await pick('Loop from bar', '2');
	await pick('To bar', '3');
	await page.getByRole('slider', { name: 'Speed' }).press('Home');
	await page.getByRole('switch', { name: 'Click' }).check({ force: true });
	await page.getByRole('status').filter({ hasText: '1 song is saved on this device.' }).waitFor();
	await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
	await site.goOffline();

	await page.reload();
	await expect.poll(() => box('Song').textContent()).toContain('Scale');
	expect(await box('You play').textContent()).toContain('Left hand');
	expect(await box('The page plays').textContent()).toContain('Nothing');
	expect(await box('To bar').textContent()).toContain('3');
	await button('Back to bar 2').waitFor();
	await page.getByText('25%').waitFor();
	expect(await page.getByRole('switch', { name: 'Click' }).isChecked()).toBe(true);
});

it('removes a song only after a confirmation, and keeps the focus', async () => {
	expect(await button('Remove').count()).toBe(0);
	await addSong('Scale', SCALE);
	await button('Remove').click();
	await page.getByRole('dialog', { name: 'Remove Scale?' }).getByRole('button', { name: 'Cancel' }).click();
	await page.getByRole('dialog').waitFor({ state: 'detached' });
	expect(await box('Song').textContent()).toContain('Scale');

	await button('Remove').click();
	await page.getByRole('dialog').getByRole('button', { name: 'Remove' }).click();
	await expect.poll(() => box('Song').textContent()).toContain('Example');
	await page.getByRole('dialog').waitFor({ state: 'detached' });
	expect(await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe('Songs');
	await page.reload();
	await box('Song').click();
	expect(await page.getByRole('option').count()).toBe(1);
});

it('fits a narrow screen, however long the name of a song is', async () => {
	await page.setViewportSize({ width: 320, height: 800 });
	const name = 'a_song_name_with_no_spaces_'.repeat(4);
	await addSong(name, SCALE);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
	const play = await button('Play').boundingBox();
	expect((play?.y ?? 0) + (play?.height ?? 0)).toBeLessThanOrEqual(800);
	await button('Remove').click();
	const dialog = page.getByRole('dialog');
	expect(await dialog.evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth)).toBe(0);
});

it('exports to a file that imports in another browser, and refuses other files', async () => {
	await addSong('Scale', SCALE);
	await button('Your data').click();
	const [download] = await Promise.all([page.waitForEvent('download'), button('Export').click()]);
	expect(download.suggestedFilename()).toMatch(/^fm1-songs-[\d-]+\.json$/);
	const buffer = await readFile(await download.path());

	const other = await browser.newContext();
	page = await other.newPage();
	await page.goto(site.url);
	await button('Your data').click();
	const picker = page.locator('input[accept*=json]');
	await picker.setInputFiles({ name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
	await page.getByText('This file could not be imported. It was not exported from this page.').waitFor();
	await picker.setInputFiles({ name: 'songs.json', mimeType: 'application/json', buffer });
	await page.getByText('Added 1 song.').waitFor();
	await picker.setInputFiles({ name: 'songs.json', mimeType: 'application/json', buffer });
	await page.getByText('Nothing to add. These songs are here already.').waitFor();
	await button('Close').click();
	await pick('Song', 'Scale');
	await button('Remove').waitFor();
	await other.close();
});
