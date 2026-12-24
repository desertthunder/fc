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

const openPage = async (options: Parameters<Browser['newPage']>[0] = {}): Promise<Page> => {
	const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, ...options });
	await page.goto(site, { waitUntil: 'networkidle' });
	return page;
};

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const keys = (page: Page) => page.getByRole('img', { name: /^The FM-1's 27 keys/ });
const fallingNotes = (page: Page) => page.getByRole('img', { name: /^Notes falling/ }).locator('.note');

const pick = async (page: Page, label: string, option: string) => {
	await page.getByRole('combobox', { name: label }).click();
	await page.getByRole('option', { name: option, exact: true }).click();
};

it('plays the example, lights its first key and clears it on Stop', async () => {
	const page = await openPage();
	await page.getByText('Next: E, then E.').waitFor();
	expect(await keys(page).getAttribute('aria-label')).not.toContain('Press');

	await page.getByRole('switch', { name: 'Count in one bar' }).uncheck({ force: true });
	await button(page, 'Play').click();
	await expect.poll(() => keys(page).getAttribute('aria-label')).toContain('Press E (key 12).');
	await button(page, 'Stop').click();
	expect(await keys(page).getAttribute('aria-label')).not.toContain('Press');
	await button(page, 'Play').waitFor();
	await page.close();
});

it('starts and stops from the keyboard, and clears the keys when it goes back', async () => {
	const page = await openPage({ viewport: { width: 390, height: 844 } });
	await button(page, 'Play').press('Space');
	// The count-in comes first.
	await expect.poll(() => keys(page).getAttribute('aria-label'), { timeout: 6000 }).toContain('Press');
	await button(page, 'Back to bar 1').click();
	expect(await keys(page).getAttribute('aria-label')).not.toContain('Press');
	for (const part of [keys(page), button(page, 'Stop')]) {
		const box = await part.boundingBox();
		expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(844);
	}
	await button(page, 'Stop').focus();
	await page.keyboard.press('Space');
	await button(page, 'Play').waitFor();
	await page.keyboard.press('Space');
	await button(page, 'Stop').waitFor();
	await page.close();
});

it('spreads the notes out at a lower speed', async () => {
	const page = await openPage();
	const heightOfFirst = async () => (await fallingNotes(page).first().boundingBox())?.height ?? 0;
	const before = await heightOfFirst();
	await page.getByRole('slider', { name: 'Speed' }).press('Home');
	await page.getByText('25%').waitFor();
	expect(await heightOfFirst()).toBeGreaterThan(before * 2);
	await page.close();
});

it('loops from the bar that is picked, and goes back to it', async () => {
	const page = await openPage();
	await pick(page, 'Loop from bar', '5');
	await button(page, 'Back to bar 5').waitFor();
	expect(await page.getByRole('combobox', { name: 'To bar' }).textContent()).toContain('8');
	await page.getByText('Bar 5 of 16').waitFor();
	await pick(page, 'Loop from bar', 'No loop');
	await button(page, 'Back to bar 1').click();
	await page.getByText('Bar 1 of 16').waitFor();
	await page.close();
});

it('moves the notes in steps when less motion is asked for', async () => {
	const page = await openPage({ reducedMotion: 'reduce' });
	await page.getByRole('switch', { name: 'Count in one bar' }).uncheck({ force: true });
	await button(page, 'Play').click();
	const moves = await page.evaluate(async () => {
		const sheet = document.querySelector<HTMLElement>('.sheet');
		const seen = new Set<string>();
		for (const start = performance.now(); performance.now() - start < 1500;) {
			await new Promise(requestAnimationFrame);
			seen.add(sheet?.style.translate ?? '');
		}
		return seen.size;
	});
	// The example has a beat, and a note, every 0.58 seconds.
	expect(moves).toBeGreaterThan(1);
	expect(moves).toBeLessThan(6);
	await page.close();
});

/** A MIDI file of one track with one quarter note for each pitch. */
const midiFile = (name: string, pitches: number[]) => {
	const track = [...pitches.flatMap((pitch) => [0, 0x90, pitch, 100, 96, 0x80, pitch, 0]), 0, 0xff, 0x2f, 0];
	const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, 0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, track.length];
	return { name, mimeType: 'audio/midi', buffer: Buffer.from([...header, ...track]) };
};

it('adds a MIDI file, and says why another file was refused', async () => {
	const page = await openPage();
	const picker = page.locator('input[type=file]');
	await picker.setInputFiles({ name: 'notes.mid', mimeType: 'audio/midi', buffer: Buffer.from('not a MIDI file') });
	const notice = page.getByRole('alert');
	await notice.getByText('It is not a MIDI file.').waitFor();

	// The high C needs OCT +, and no octave reaches the last note.
	await picker.setInputFiles(midiFile('High notes.mid', [60, 60, 96, 96, 127]));
	await expect.poll(() => page.getByRole('combobox', { name: 'Song' }).textContent()).toContain('High notes');
	expect(await page.getByRole('combobox', { name: 'You play' }).textContent()).toContain('Right hand');
	await page.getByText(/Press OCT \+ .*in bar 1\./).waitFor();
	expect(await notice.allTextContents()).toEqual([expect.stringContaining('1 note is out of reach')]);
	await page.close();
});

it.each([320, 390, 1280])(
	'keeps Play and the keys on screen, with nothing cut off, at a width of %i',
	async (width) => {
		const page = await openPage({ viewport: { width, height: 800 } });
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		for (const part of [keys(page), button(page, 'Play')]) {
			const box = await part.boundingBox();
			expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(800);
		}
		const settings = await page.getByRole('region', { name: 'Settings' }).boundingBox();
		const playBox = await button(page, 'Play').boundingBox();
		expect((settings?.y ?? 0) > (playBox?.y ?? 0)).toBe(width < 900);
		await page.close();
	}
);
