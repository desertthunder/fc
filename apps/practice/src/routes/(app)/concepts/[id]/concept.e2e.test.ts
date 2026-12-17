import { fileURLToPath } from 'node:url';
import { type Browser, chromium } from 'playwright';
import { preview, type PreviewServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../../../..', import.meta.url));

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

it('studies the cards of the concept the page is about', async () => {
	const page = await browser.newPage();
	await page.goto(`${site}concepts/triads`);
	const cards = page.getByRole('region', { name: 'Cards' });
	await cards.getByText(/^0 of \d+ known$/).waitFor();

	await cards.getByRole('link', { name: 'Study these cards' }).click();
	await page.getByRole('heading', { name: /^Card 1 of / }).waitFor();
	expect(new URL(page.url()).searchParams.get('concept')).toBe('triads');
	expect(await page.locator('article').getByRole('link', { name: 'Triads' }).isVisible()).toBe(true);
});

it('shows no Cards row on a concept that has no cards', async () => {
	const page = await browser.newPage();
	await page.goto(`${site}concepts/strumming`);
	await page.getByRole('heading', { name: 'Drills' }).waitFor();
	expect(await page.getByRole('heading', { name: 'Cards' }).count()).toBe(0);
});
