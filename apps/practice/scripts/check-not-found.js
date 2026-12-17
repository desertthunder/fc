// Checks the built site the way Cloudflare Pages serves it: a file for every page, at its address with or without
// `.html`, and `404.html` with a 404 status for anything else.
//
// Run after `vite build`. It fails the build when a made-up or old address does not get the not-found page, or when
// a page that was built does not load at its own address.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = join(dirname(fileURLToPath(import.meta.url)), '..', 'build');
/** The not-found page's heading, whatever class Svelte gives it. */
const NOT_FOUND = /<h1[^>]*>Page not found<\/h1>/;
/** Addresses that are not pages: one made up, and one the site used to have. */
const MISSING = ['/no-such-page', '/lessons', '/concepts/no-such-concept'];

/** The file Pages sends for an address, or `undefined` when it would send `404.html`. */
const fileFor = (path) =>
	[path, `${path}.html`, join(path, 'index.html')]
		.map((candidate) => join(build, candidate))
		.find((file) => existsSync(file) && statSync(file).isFile());

const server = createServer((request, response) => {
	const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
	const file = fileFor(path);
	response.writeHead(file ? 200 : 404, { 'content-type': 'text/html' });
	response.end(readFileSync(file ?? join(build, '404.html')));
});

/** Every page that was built, as the address it is served at. */
const pages = (folder = build) =>
	readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
		const path = join(folder, entry.name);
		if (entry.isDirectory()) return entry.name === '_app' ? [] : pages(path);
		if (!entry.name.endsWith('.html') || entry.name === '404.html') return [];
		const address = `/${relative(build, path)}`.replace(/(index)?\.html$/, '');
		return [address.length > 1 ? address.replace(/\/$/, '') : '/'];
	});

await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;
const problems = [];
try {
	for (const path of MISSING) {
		const response = await fetch(base + path);
		const body = await response.text();
		if (response.status !== 404 || !NOT_FOUND.test(body))
			problems.push(`${path} gave ${response.status} without the not-found page`);
	}
	for (const path of pages()) {
		const response = await fetch(base + path);
		if (response.status !== 200) problems.push(`${path} gave ${response.status}`);
	}
} finally {
	server.close();
}

if (problems.length) {
	console.error(`The built site is not served as expected:\n${problems.join('\n')}`);
	process.exit(1);
}
console.log('Not-found page and every built page check out.');
