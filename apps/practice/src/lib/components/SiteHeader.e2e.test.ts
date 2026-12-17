import { fileURLToPath } from 'node:url';
import { type Browser, chromium } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../..', import.meta.url));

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

it('opens a page from a group menu with the keyboard, and marks it in the tab row', async () => {
	const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
	await page.goto(`${site}library`);
	const reference = page.getByRole('button', { name: 'Reference' });
	const chords = page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name: 'Chords' });

	// A key pressed before the page hydrates does nothing, so it is pressed until the menu opens.
	await expect
		.poll(async () => {
			await reference.focus();
			await page.keyboard.press('ArrowDown');
			return reference.getAttribute('aria-expanded');
		})
		.toBe('true');
	await expect.poll(() => chords.evaluate((link) => link === document.activeElement)).toBe(true);
	await page.keyboard.press('End');
	await page.keyboard.press('Enter');

	await page.waitForURL(/\/reference\/scales/);
	const tabs = page.getByRole('navigation', { name: 'Reference' });
	await expect.poll(() => tabs.getByRole('link', { name: 'Scales' }).getAttribute('aria-current')).toBe('page');
	expect(await reference.getAttribute('aria-expanded')).toBe('false');
});

it('closes a group menu on Escape and returns to its button', async () => {
	const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
	await page.goto(`${site}oblique`);
	const cards = page.getByRole('button', { name: 'Cards' });
	await cards.click();
	expect(await cards.getAttribute('aria-expanded')).toBe('true');

	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Escape');
	expect(await cards.getAttribute('aria-expanded')).toBe('false');
	expect(await cards.evaluate((button) => button === document.activeElement)).toBe(true);
	const tabs = page.getByRole('navigation', { name: 'Cards' });
	expect(await tabs.getByRole('link', { name: 'Oblique' }).getAttribute('aria-current')).toBe('page');
});
