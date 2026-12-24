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

const openPage = async (width: number, height = 800): Promise<Page> => {
	const page = await browser.newPage({ viewport: { width, height } });
	await page.goto(site, { waitUntil: 'networkidle' });
	return page;
};

const screenRows = (page: Page) => page.getByRole('img', { name: /tempo \d+/ });

const goToStep = async (page: Page, title: string) => {
	await page.getByRole('combobox', { name: 'Go to a step' }).click();
	await page.getByRole('option', { name: title, exact: true }).click();
	await expect.poll(() => page.getByRole('heading', { level: 2 }).textContent()).toBe(title);
};

/** WCAG contrast of two computed colours, such as `rgb(0, 92, 92)`. */
const contrast = (a: string, b: string): number => {
	const [dark = 0, light = 0] = [a, b]
		.map((color) => {
			const [red = 0, green = 0, blue = 0] = (color.match(/\d+/g) ?? []).map((text) => {
				const value = Number(text) / 255;
				return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
		})
		.sort((x, y) => x - y);
	return (light + 0.05) / (dark + 0.05);
};

it.each([320, 390, 700, 840, 1280])('keeps the screen square and the page inside a width of %i', async (width) => {
	const page = await openPage(width);
	for (const title of ['Phrase 00: PU1, bar 1', 'Song row 00, PU1: new chain 00']) {
		await goToStep(page, title);
		const box = await page.locator('.screen').boundingBox();
		expect(Math.abs((box?.width ?? 0) - (box?.height ?? 1))).toBeLessThan(1);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		expect(await screenRows(page).evaluate((rows) => rows.scrollWidth - rows.clientWidth)).toBe(0);
	}
	await page.close();
});

it('opens a step with its row in view, and scrolls to every row with the arrow keys', async () => {
	const page = await openPage(390);
	const steps = page.getByRole('combobox', { name: 'Go to a step' });
	await steps.click();
	const chainRow = (await page.getByRole('option').allTextContents()).find((title) => /row 3: phrase/.test(title));
	await page.keyboard.press('Escape');
	for (const title of ['Phrase 00: PU1, bar 1', chainRow?.trim() ?? '']) {
		await goToStep(page, title);
		const isInView = await screenRows(page).evaluate((rows) => {
			const cursor = rows.querySelector('[data-cursor]')?.getBoundingClientRect();
			const { top, bottom } = rows.getBoundingClientRect();
			return cursor !== undefined && cursor.top >= top - 1 && cursor.bottom <= bottom + 1;
		});
		expect(isInView, title).toBe(true);
	}

	const rows = screenRows(page);
	await rows.focus();
	const isAtEnd = () =>
		rows.evaluate((el) => el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 1);
	expect(await isAtEnd()).toBe(false);
	await expect
		.poll(async () => {
			await page.keyboard.press('ArrowDown');
			return isAtEnd();
		})
		.toBe(true);
	await page.close();
});

it('marks a step done, and shows the start of the next one', async () => {
	const page = await openPage(390, 600);
	await goToStep(page, 'Phrase 00: PU1, bar 1');
	await page.getByRole('button', { name: 'Done, next' }).click();
	await expect.poll(() => page.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('1');
	expect((await page.getByRole('heading', { level: 2 }).boundingBox())?.y).toBeGreaterThan(0);
	await page.getByRole('combobox', { name: 'Go to a step' }).click();
	expect(await page.getByRole('option', { name: 'Phrase 00: PU1, bar 1 (done)' }).count()).toBe(1);
	await page.close();
});

it('shows why a file was refused, until a song opens', async () => {
	const page = await openPage(1280);
	const file = { name: 'notes.mid', mimeType: 'audio/midi', buffer: Buffer.from('not a MIDI file') };
	await page.locator('input[type=file]').setInputFiles(file);
	const notice = page.getByRole('alert');
	await notice.getByRole('button', { name: 'Choose another file' }).waitFor();

	// One track with one note, a quarter note long.
	const track = [0, 0x90, 60, 100, 96, 0x80, 60, 0, 0, 0xff, 0x2f, 0];
	const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, 0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, track.length];
	const buffer = Buffer.from([...header, ...track]);
	await page.locator('input[type=file]').setInputFiles({ ...file, name: 'one note.mid', buffer });
	await expect.poll(() => notice.count()).toBe(0);
	expect(await page.getByRole('combobox', { name: 'Song' }).textContent()).toContain('one note');
	await page.close();
});

it('gives the text and the buttons on the body enough contrast', async () => {
	const page = await openPage(1280);
	const colors = await page
		.locator('.body')
		.evaluate((body) => ({
			body: getComputedStyle(body).backgroundColor,
			text: getComputedStyle(body.querySelector('p') ?? body).color,
			edges: [...body.querySelectorAll('.key')].map((key) => getComputedStyle(key).borderTopColor),
			rings: [...body.querySelectorAll('.lit')].map((key) => getComputedStyle(key).outlineStyle)
		}));
	expect(colors.body).toBe('rgb(0, 92, 92)');
	expect(contrast(colors.text, colors.body)).toBeGreaterThanOrEqual(4.5);
	for (const edge of colors.edges) expect(contrast(edge, colors.body)).toBeGreaterThanOrEqual(3);
	expect(colors.rings).toEqual(['solid', 'solid']);
	await page.close();
});
