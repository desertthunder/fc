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
	await expect.poll(() => page.locator('#step-title').textContent()).toBe(title);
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
	expect((await page.locator('#step-title').boundingBox())?.y).toBeGreaterThan(0);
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

const pick = async (page: Page, label: string, option: string) => {
	await page.getByRole('combobox', { name: label }).click();
	await page.getByRole('option', { name: option, exact: true }).click();
};

it('fits the song again when a setting changes, and clears the done marks', async () => {
	const page = await openPage(1280);
	const chains = page.getByRole('button', { name: /^Chain/ });
	const before = await chains.count();
	await page.getByRole('button', { name: 'Done, next' }).click();
	await expect.poll(() => page.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('1');

	await pick(page, 'Drums, 160 notes', 'Not played');
	await expect.poll(() => page.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0');
	expect(await page.getByRole('columnheader', { name: 'NOI' }).count()).toBe(0);
	expect(await chains.count()).toBeLessThan(before);
	expect(await page.getByText('78 of 94 notes fit.').count()).toBe(1);
	await page.close();
});

it('takes a bar number when it is finished, and puts one outside the song back inside', async () => {
	const page = await openPage(1280);
	const last = page.getByRole('spinbutton', { name: 'Last bar' });
	await last.fill('4');
	expect(await page.getByRole('cell', { name: '13 to 16' }).count()).toBe(1);
	await last.press('Enter');
	await expect.poll(() => page.getByRole('cell', { name: '13 to 16' }).count()).toBe(0);
	for (const [typed, shown] of [
		['99', '16'],
		['99', '16'],
		['', '16']
	] as const) {
		await last.fill(typed);
		await last.blur();
		await expect.poll(() => last.inputValue()).toBe(shown);
	}
	await page.close();
});

it('goes from a chain in the song table to its step', async () => {
	const page = await openPage(390, 700);
	await page.getByRole('button', { name: /go to song row 01 on WAV/ }).click();
	const heading = page.locator('#step-title');
	await expect.poll(() => heading.textContent()).toContain('Song row 01, WAV');
	const top = (await heading.boundingBox())?.y ?? -1;
	expect(top).toBeGreaterThan(0);
	expect(top).toBeLessThan(700);
	expect(await heading.evaluate((element) => element === document.activeElement)).toBe(true);
	await page.close();
});

it.each([320, 390])('stacks the panels with nothing cut off at a width of %i', async (width) => {
	const page = await openPage(width);
	const panels = await page
		.locator('.cards > section')
		.evaluateAll((sections) =>
			sections.map((section) => ({
				left: section.getBoundingClientRect().left,
				hidden: section.scrollWidth - section.clientWidth
			}))
		);
	expect(new Set(panels.map(({ left }) => left)).size).toBe(1);
	expect(panels.every(({ hidden }) => hidden <= 0)).toBe(true);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
	await page.close();
});

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

it('plays a bar and the whole song, and stops when the step or the fit changes', async () => {
	const page = await openPage(1280);
	expect(await button(page, 'Play bar 1').count()).toBe(0);
	await goToStep(page, 'Phrase 00: PU1, bar 1');

	// A bar ends by itself.
	await button(page, 'Play bar 1').click();
	await button(page, 'Stop').waitFor();
	await button(page, 'Play bar 1').waitFor({ timeout: 6000 });

	const changes: (() => Promise<unknown>)[] = [
		() => button(page, 'Stop').click(),
		() => button(page, 'Skip').click(),
		() => pick(page, 'Drums, 160 notes', 'Not played')
	];
	for (const change of changes) {
		await button(page, 'Play the song').click();
		await button(page, 'Stop').waitFor();
		await change();
		await button(page, 'Play the song').waitFor();
		expect(await button(page, 'Stop').count()).toBe(0);
	}
	expect(await page.getByRole('alert').count()).toBe(0);
	await page.close();
});
