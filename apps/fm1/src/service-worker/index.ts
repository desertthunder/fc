/** Keeps the built site on the device, so it opens with no connection. */
import { version } from '$app/env';
import { assets, immutable, prerendered } from '$app/manifest';
import { resolve } from '$app/paths';
import { self } from '$app/service-worker';

const PREFIX = 'site-';
const CACHE = PREFIX + version;

/** Files that only other sites and crawlers read. */
const NOT_KEPT: readonly string[] = ['og.png', 'robots.txt'];

const kept = [...prerendered, ...assets].map(({ path }) => path).filter((path) => !NOT_KEPT.includes(path));

/** Pages keep their address between versions, so the browser's own cache could hand back an older one. */
const requests = [
	...kept.map((path) => new Request(resolve('/') + path, { cache: 'reload' })),
	...immutable.map(({ path }) => new Request(resolve('/') + path))
];

self.addEventListener('install', (event) => {
	event.waitUntil(keepSite());
});

self.addEventListener('activate', (event) => {
	event.waitUntil(takeOver());
});

self.addEventListener('message', (event) => {
	if (event.data === 'activate') event.waitUntil(self.skipWaiting());
	if (event.data === 'claim') event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
	const { method, url } = event.request;
	if (method === 'GET' && new URL(url).origin === self.location.origin) event.respondWith(answer(event.request));
});

async function keepSite() {
	const cache = await caches.open(CACHE);
	try {
		await cache.addAll(requests);
		await checkPages(cache);
	} catch (error) {
		await caches.delete(CACHE);
		throw error;
	}
}

/** A release during the install can mix two versions. The browser tries a failed install again later. */
async function checkPages(cache: Cache) {
	for (const { path } of prerendered) {
		const page = await cache.match(resolve('/') + path);
		if (!(await page?.text())?.includes(version)) throw new Error(`/${path} is from another version`);
	}
}

async function takeOver() {
	const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
	// Another open page may still be on the old version, and loads the rest of its files from that version's cache.
	if (pages.length <= 1) {
		const old = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE);
		await Promise.all(old.map((name) => caches.delete(name)));
	}
}

/** The kept file, whatever the address has after `?`, or else the network. */
async function answer(request: Request): Promise<Response> {
	const { pathname } = new URL(request.url);
	const cache = await caches.open(CACHE);
	return (await cache.match(pathname)) ?? (await caches.match(pathname)) ?? fetch(request);
}
