import { fileURLToPath } from 'node:url';
import { type Browser, chromium } from 'playwright';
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

it.each([320, 390, 1280])('opens each tool from its tab and fits a width of %i', async (width) => {
	const page = await browser.newPage({ viewport: { width, height: 800 } });
	await page.goto(site, { waitUntil: 'networkidle' });
	const tools = page.getByRole('navigation', { name: 'Tools' });

	for (const [name, path] of [
		['Record', '/record'],
		['Screen', '/screen'],
		['Play along', '/']
	]) {
		await tools.getByRole('link', { name }).click();
		await page.getByRole('heading', { level: 1, name }).waitFor();
		expect(new URL(page.url()).pathname).toBe(path);
		expect(await tools.locator('[aria-current=page]').allTextContents()).toEqual([name]);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
	}
	await page.close();
});

it('opens a tool from its own address', async () => {
	const page = await browser.newPage();
	await page.goto(new URL('record', site).href);
	expect(await page.getByRole('heading', { level: 1 }).textContent()).toBe('Record');
	expect(await page.locator('nav [aria-current=page]').allTextContents()).toEqual(['Record']);
	await page.close();
});
