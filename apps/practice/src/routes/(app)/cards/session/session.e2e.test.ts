import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { type Browser, chromium } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { STORAGE_KEY } from '#lib/progress-store.js';

const root = fileURLToPath(new URL('../../../../..', import.meta.url));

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

it('shows an answer under the card, saves a grade from the keyboard and ends on the result', async () => {
	const page = await browser.newPage();
	await page.goto(`${site}cards/session?concept=intervals`);
	await page.getByRole('heading', { name: /^Card 1 of / }).waitFor();

	await page.keyboard.press('2');
	expect(await page.getByRole('region', { name: 'Answer' }).count(), 'grade keys wait for the answer').toBe(0);

	await page.keyboard.press('Space');
	const answer = page.getByRole('region', { name: 'Answer' });
	await answer.waitFor();
	await expect.poll(() => answer.evaluate((node) => node === document.activeElement)).toBe(true);
	expect(await page.locator('article').getByRole('paragraph').first().isVisible(), 'the front stays').toBe(true);

	await page.getByRole('button', { name: /Got it/ }).click();
	await page.getByRole('heading', { name: /^Card 2 of / }).waitFor();
	const saved = await page.evaluate((key) => localStorage.getItem(key) ?? '{}', STORAGE_KEY);
	expect((JSON.parse(saved) as { reviews?: unknown[] }).reviews).toEqual([expect.objectContaining({ grade: 3 })]);

	await page.keyboard.press('Escape');
	await page.getByRole('heading', { name: '1 of 1' }).waitFor();
	expect(await page.getByText('1 card: 1 got, 0 missed.').isVisible()).toBe(true);
	expect(await page.getByRole('link', { name: 'Back to Cards' }).isVisible()).toBe(true);
});
