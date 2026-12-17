import { fileURLToPath } from 'node:url';
import { type Browser, chromium } from 'playwright';
import { build, preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { libraryTopics } from '#lib/library.js';
import { SITE } from '#lib/print.js';

const root = fileURLToPath(new URL('../../..', import.meta.url));

let server: PreviewServer;
let browser: Browser;
let site: string;

beforeAll(async () => {
	await build({ root, logLevel: 'warn' });
	server = await preview({ root, logLevel: 'warn', preview: { host: '127.0.0.1', port: 0 } });
	site = server.resolvedUrls?.local[0] ?? '';
	browser = await chromium.launch();
});

afterAll(async () => {
	await browser?.close();
	await server?.close();
});

it('prints every part of a concept on white, with its examples written out and nothing to press', async () => {
	const page = await browser.newPage();
	await page.goto(`${site}print/inversions`);
	await page.emulateMedia({ media: 'print' });

	expect(await page.locator('meta[name="robots"]').getAttribute('content')).toBe('noindex');
	expect(await page.locator('button:not([inert] button)').count()).toBe(0);
	expect(await page.locator('h2.part').allTextContents()).toEqual(['Keys', 'Guitar']);
	await expect.poll(() => page.getByText('C4 E4 G4 → E4 G4 C5 → G4 C5 E5 → C5 E5 G5').first().isVisible()).toBe(true);

	const link = page.locator('main p a[href*="/concepts/"]').first();
	expect(await link.getAttribute('href')).toMatch(new RegExp(`^${SITE}/concepts/`));
	expect(await page.locator('.address').textContent()).toBe('practice.functionalcomposer.dev/concepts/inversions');
	expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe(
		'rgb(255, 255, 255)'
	);
});

it('prints the book in the Library order, each tag before its concepts, with a page number for every title', async () => {
	const page = await browser.newPage();
	await page.goto(`${site}print/book`);
	await page.emulateMedia({ media: 'print' });

	expect(await page.locator('meta[name="robots"]').getAttribute('content')).toBe('noindex');
	const marks = await page
		.locator('main h1[data-mark]')
		.evaluateAll((titles) => titles.map((title) => (title as HTMLElement).dataset.mark));
	expect(marks).toEqual([
		'contents',
		...libraryTopics({}).flatMap((topic) => [
			`tag:${topic.tag}`,
			...topic.concepts.map((concept) => `concept:${concept.id}`)
		])
	]);
	const slots = await page
		.locator('.contents [data-page-of]')
		.evaluateAll((numbers) => numbers.map((number) => (number as HTMLElement).dataset.pageOf));
	expect(slots).toEqual(marks.slice(1));
	expect(await page.locator('button:not([inert] button)').count()).toBe(0);
});
