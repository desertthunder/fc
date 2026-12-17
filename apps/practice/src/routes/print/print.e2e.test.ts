import { fileURLToPath } from 'node:url';
import { type Browser, chromium } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { conceptFigures } from '#lib/concept-export.js';
import type { Figure } from '#lib/concepts/content.js';
import { CONCEPTS } from '#lib/concepts/index.js';
import { libraryTopics } from '#lib/library.js';
import { SITE } from '#lib/print.js';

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

it('prints the book in the Library order, each tag before its concepts, then the sources, with a page number for every title', async () => {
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
		]),
		'sources'
	]);
	const slots = await page
		.locator('.contents [data-page-of]')
		.evaluateAll((numbers) => numbers.map((number) => (number as HTMLElement).dataset.pageOf));
	expect(slots).toEqual(marks.slice(1));
	const unlinked = await page
		.locator('main a[href^="#"]')
		.evaluateAll((links) =>
			links.map((link) => link.getAttribute('href')!.slice(1)).filter((id) => !document.getElementById(id))
		);
	expect(unlinked).toEqual([]);
	expect(await page.locator('.concept h2', { hasText: /^Sources$/ }).count()).toBe(0);
	const citations = await page
		.locator('.concept sup a')
		.evaluateAll((links) => links.map((link) => link.getAttribute('href')));
	expect(citations.length).toBeGreaterThan(0);
	expect(citations.filter((href) => !href?.startsWith('#book-source-'))).toEqual([]);
	expect(await page.locator('button:not([inert] button)').count()).toBe(0);
});

/** The first figure of each kind in the registry, as the concept and position a print address names it by. */
const firstOfEach = (): { kind: Figure['kind']; id: string; position: number }[] => {
	const found = new Map<Figure['kind'], { kind: Figure['kind']; id: string; position: number }>();
	for (const concept of CONCEPTS)
		conceptFigures(concept).forEach((figure, i) => {
			if (!found.has(figure.kind)) found.set(figure.kind, { kind: figure.kind, id: concept.id, position: i + 1 });
		});
	return [...found.values()];
};

/** What a figure drawn alone looks like in the browser: its figures, the page's width and the root's background. */
const drawn = async (address: string) => {
	const page = await browser.newPage();
	await page.goto(`${site}${address}`);
	await page.locator('main.alone').waitFor();
	return {
		page,
		figures: await page.locator('main figure').count(),
		headings: await page.locator('h1').count(),
		width: await page.locator('main').evaluate((main) => main.getBoundingClientRect().width),
		background: await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor),
		scheme: await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)
	};
};

it.each(firstOfEach())('draws a $kind figure alone at the width asked, on white', async ({ id, position }) => {
	const { figures, headings, width, background, scheme } = await drawn(
		`print/${id}?figure=${position}&width=432&theme=paper`
	);
	expect({ figures, headings, width, background, scheme }).toEqual({
		figures: 1,
		headings: 0,
		width: 432,
		background: 'rgb(255, 255, 255)',
		scheme: 'light'
	});
});

it("draws a figure alone on the site's dark page", async () => {
	const { id, position } = firstOfEach().find((figure) => figure.kind === 'circle')!;
	const { figures, background, scheme } = await drawn(`print/${id}?figure=${position}&width=432&theme=dark`);
	expect({ figures, background, scheme }).toEqual({ figures: 1, background: 'rgb(22, 22, 22)', scheme: 'dark' });
});

it('draws a keyboard figure with the key height asked for', async () => {
	const { id, position } = firstOfEach().find((figure) => figure.kind === 'keyboard')!;
	const { page } = await drawn(`print/${id}?figure=${position}&keyHeight=9.5rem`);
	expect(await page.locator('.keys').evaluate((keys) => keys.getBoundingClientRect().height)).toBe(9.5 * 16);
});

it('shows the not-found page for a figure the concept does not have', async () => {
	const page = await browser.newPage();
	await page.goto(`${site}print/inversions?figure=999`);
	await expect.poll(() => page.getByRole('heading', { name: 'Page not found' }).isVisible()).toBe(true);
	expect(await page.locator('main.alone').count()).toBe(0);
});
