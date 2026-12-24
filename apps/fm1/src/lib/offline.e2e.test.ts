import { type Browser, type BrowserContext, chromium, type Page } from 'playwright';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from 'vitest';
import { serveCopy } from './testing/serve-copy.ts';

let browser: Browser;
let context: BrowserContext;
let page: Page;
let site: Awaited<ReturnType<typeof serveCopy>>;

beforeAll(async () => {
	// The headless shell Playwright starts by default never runs the install check, so it reports no error on any site.
	browser = await chromium.launch({ channel: 'chromium' });
});

afterAll(async () => {
	await browser?.close();
});

beforeEach(async () => {
	site = await serveCopy();
	context = await browser.newContext();
	page = await context.newPage();
});

afterEach(async () => {
	await context?.close();
	await site?.close();
});

/** Opens the site and waits until it is kept on the device. On a first visit the started app asks for the worker. */
async function open(tab: Page) {
	await tab.goto(site.url);
	await tab.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
}

const shownVersion = (tab: Page) => tab.evaluate(() => document.documentElement.dataset.version);
const lookForUpdate = (tab: Page) => tab.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const reloadButton = (tab: Page) => tab.getByRole('button', { name: 'Reload' });

it('opens every tool with no connection', async () => {
	await open(page);
	await site.goOffline();

	await page.reload();
	for (const [path, name] of [
		['', 'Play along'],
		['record', 'Record'],
		['screen?from=link', 'Screen']
	]) {
		await page.goto(site.url + path);
		expect(await page.getByRole('heading', { level: 1 }).textContent()).toBe(name);
	}
	await page.getByRole('navigation', { name: 'Tools' }).getByRole('link', { name: 'Record' }).click();
	await page.getByRole('heading', { level: 1, name: 'Record' }).waitFor();
	expect(await page.evaluate(() => document.fonts.load('1rem Geist').then((fonts) => fonts.length))).toBeGreaterThan(0);
});

it('changes to a new version only when Reload is pressed', async () => {
	await open(page);
	expect(await reloadButton(page).count()).toBe(0);

	await page.evaluate(() => (document.body.dataset.opened = 'before'));
	await site.release('second');
	await lookForUpdate(page);
	await page.getByRole('status').filter({ hasText: 'A new version is ready' }).waitFor();
	expect(await page.evaluate(() => document.body.dataset.opened)).toBe('before');

	await Promise.all([page.waitForEvent('load'), reloadButton(page).click()]);
	expect(await shownVersion(page)).toBe('second');
	await page.waitForFunction(async () => (await caches.keys()).join() === 'site-second');
	expect(await reloadButton(page).count()).toBe(0);
});

it('waits for Reload after a hard reload too', async () => {
	await open(page);
	const devtools = await context.newCDPSession(page);
	await Promise.all([page.waitForEvent('load'), devtools.send('Page.reload', { ignoreCache: true })]);
	await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

	await site.release('second');
	await lookForUpdate(page);
	await reloadButton(page).waitFor();
	expect(await page.evaluate(() => caches.keys())).toHaveLength(2);
});

it('keeps the version it has when a release is only half there', async () => {
	await open(page);
	const kept = await page.evaluate(() => caches.keys());
	await site.release('second', ['service-worker.js']);
	const state = await page.evaluate(async () => {
		const registration = await navigator.serviceWorker.ready;
		await registration.update();
		const worker = registration.installing;
		await new Promise<void>((done) => {
			if (worker) worker.onstatechange = () => done();
		});
		return worker?.state;
	});
	expect(state).toBe('redundant');
	expect(await page.evaluate(() => caches.keys())).toEqual(kept);
	expect(await reloadButton(page).count()).toBe(0);
});

it('leaves another open page alone until its own Reload', async () => {
	await open(page);
	const other = await context.newPage();
	await open(other);

	await site.release('second');
	await lookForUpdate(page);
	await reloadButton(other).waitFor();
	await Promise.all([page.waitForEvent('load'), reloadButton(page).click()]);
	expect(await shownVersion(page)).toBe('second');

	expect(await shownVersion(other)).toBeUndefined();
	// The old version's files stay for as long as a page may still load them.
	expect(await other.evaluate(() => caches.keys())).toHaveLength(2);
	await Promise.all([other.waitForEvent('load'), reloadButton(other).click()]);
	expect(await shownVersion(other)).toBe('second');
});

it('passes the install check of Chrome', async () => {
	await open(page);
	const devtools = await context.newCDPSession(page);
	const { errors } = await devtools.send('Page.getAppManifest');
	expect(errors).toEqual([]);
	const { installabilityErrors } = await devtools.send('Page.getInstallabilityErrors');
	// A test's own context counts as a private window, where Chrome installs nothing. Any other error would be the site's.
	expect(installabilityErrors.map(({ errorId }) => errorId)).toEqual(['in-incognito']);
});

it('offers to install when the browser does', async () => {
	await open(page);
	const install = page.getByRole('contentinfo').getByRole('button', { name: 'Install this app' });
	expect(await install.count()).toBe(0);

	const isBarHeld = await page.evaluate(() => {
		const offer = new Event('beforeinstallprompt', { cancelable: true });
		Object.assign(offer, { prompt: () => Promise.resolve((document.body.dataset.asked = 'yes')) });
		dispatchEvent(offer);
		return offer.defaultPrevented;
	});
	expect(isBarHeld).toBe(true);
	await install.click();
	expect(await page.evaluate(() => document.body.dataset.asked)).toBe('yes');
	expect(await install.count()).toBe(0);
});

it('keeps an install offer that comes before the app starts', async () => {
	await page.addInitScript(() => {
		document.addEventListener('readystatechange', () => {
			if (document.readyState === 'interactive') dispatchEvent(new Event('beforeinstallprompt', { cancelable: true }));
		});
	});
	await page.goto(site.url);
	await page.getByRole('contentinfo').getByRole('button', { name: 'Install this app' }).waitFor();
});

it('says how to install on an iPhone', async () => {
	const phone = await browser.newContext({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)' });
	const tab = await phone.newPage();
	await tab.goto(site.url);
	await tab.getByRole('contentinfo').getByText('tap Share, then Add to Home Screen.').waitFor();
	await phone.close();
});

it('asks to keep its storage once it is installed', async () => {
	const keep = () => {
		navigator.storage.persist = () => Promise.resolve(Boolean((document.documentElement.dataset.kept = 'yes')));
	};
	await page.addInitScript(keep);
	await open(page);
	expect(await page.evaluate(() => document.documentElement.dataset.kept)).toBeUndefined();
	await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
	await page.waitForFunction(() => document.documentElement.dataset.kept === 'yes');

	const app = await context.newPage();
	await app.addInitScript(keep);
	await app.addInitScript(() => {
		const match = window.matchMedia.bind(window);
		window.matchMedia = (query) => match(query === '(display-mode: standalone)' ? 'all' : query);
	});
	await app.goto(site.url);
	await app.waitForFunction(() => document.documentElement.dataset.kept === 'yes');
});
