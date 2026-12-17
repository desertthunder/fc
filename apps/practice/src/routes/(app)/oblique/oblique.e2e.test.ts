import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { type Browser, chromium } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { cardBySlug, cardLabel } from '#lib/oblique/deck.js';

const root = fileURLToPath(new URL('../../../..', import.meta.url));

let server: PreviewServer;
let browser: Browser;
let site: string;

/**
 * Builds the site with Vite's own command. Built inside the Vitest process, from a clean checkout, SvelteKit never
 * writes the entry files its client build reads, and the build fails.
 */
const buildSite = async () => {
	const vite = join(dirname(createRequire(import.meta.url).resolve('vite/package.json')), 'bin', 'vite.js');
	await promisify(execFile)(process.execPath, [vite, 'build', '--logLevel', 'warn'], { cwd: root });
};

beforeAll(async () => {
	await buildSite();
	server = await preview({ root, logLevel: 'warn', preview: { host: '127.0.0.1', port: 0 } });
	site = server.resolvedUrls?.local[0] ?? '';
	browser = await chromium.launch();
});

afterAll(async () => {
	await browser?.close();
	await server?.close();
});

it('draws a card with the keyboard, names it in the address and reads it out', async () => {
	const page = await browser.newPage();
	await page.goto(`${site}oblique`);
	const draw = page.getByRole('button', { name: 'Draw a card' });
	await expect.poll(() => draw.evaluate((button) => button === document.activeElement)).toBe(true);
	const entries = await page.evaluate(() => history.length);

	await page.keyboard.press('Enter');
	await page.waitForURL(/\?card=/);
	const slug = new URL(page.url()).searchParams.get('card');
	const card = cardBySlug(slug);
	expect(card, `the address names a card: ${slug}`).toBeDefined();

	const said = page.locator('[aria-live="polite"]');
	await expect.poll(() => said.ariaSnapshot()).toContain(cardLabel(card!));
	expect(await page.evaluate(() => history.length)).toBe(entries);
});
