// Prints every concept's print page to `build/pdf/<id>.pdf`, for the PDF button on its concept page, and the book
// of every concept beside them (see `print-book.js`).
//
// Run after `vite build`. It serves `build/` and prints in Chromium, so a PDF holds what the site shows. It fails the
// build when a figure does not fit the printed column or a page, or a PDF embeds a font the site does not ship: either
// means a reader gets a page that is cut off or set in a fallback font.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { printBook, settle } from './print-book.js';

const build = join(dirname(fileURLToPath(import.meta.url)), '..', 'build');
const out = join(build, 'pdf');
/** Pages printed at once. */
const TABS = 4;
/** CSS pixels in an inch. */
const INCH = 96;
/** The column and page box of `print.css`: US Letter less its 0.6in sides, 0.6in top and 0.75in foot. */
const COLUMN = { width: (8.5 - 2 * 0.6) * INCH, height: (11 - 0.6 - 0.75) * INCH };
/** The font families the site ships, as a PDF names them before the style, such as `GeistMono` in `GeistMono-Regular`. */
const FONTS = new Set(['Geist', 'GeistMono', 'GeistPixel', 'NotoMusic']);

const TYPES = {
	'.html': 'text/html',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.woff2': 'font/woff2'
};

/** The file served for an address, as Cloudflare Pages finds it, or `undefined`. */
const fileFor = (path) =>
	[path, `${path}.html`, join(path, 'index.html')]
		.map((candidate) => join(build, candidate))
		.find((file) => existsSync(file) && statSync(file).isFile());

const server = createServer((request, response) => {
	const file = fileFor(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
	if (!file) {
		response.writeHead(404).end();
		return;
	}
	response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
	response.end(readFileSync(file));
});

/**
 * The figures on a print page that do not fit, each named by its place on the page and its caption or label. Runs in
 * the page.
 *
 * @param {{ width: number, height: number }} column
 */
const misfits = (column) => {
	const right = document.querySelector('main').getBoundingClientRect().left + column.width;
	return [...document.querySelectorAll('main figure')].flatMap((figure, i) => {
		const box = figure.getBoundingClientRect();
		const label =
			figure.querySelector('figcaption')?.textContent ??
			figure.querySelector('[aria-label]')?.getAttribute('aria-label') ??
			figure.querySelector('.title')?.textContent ??
			'';
		const name = `figure ${i + 1}${label ? ` ("${label.trim().slice(0, 60)}")` : ''}`;
		const widest = Math.max(
			box.right,
			...[...figure.querySelectorAll('*')].map((el) => el.getBoundingClientRect().right)
		);
		return [
			...(widest > right + 0.5 || figure.scrollWidth > figure.clientWidth + 0.5
				? [
						`${name} is ${Math.round(Math.max(widest - box.left, figure.scrollWidth))}px wide, past the ${Math.round(column.width)}px column`
					]
				: []),
			...(box.height > column.height
				? [`${name} is ${Math.round(box.height)}px tall, past the ${Math.round(column.height)}px page`]
				: [])
		];
	});
};

/** The fonts a PDF embeds that the site does not ship, by the name the PDF gives them. */
const strangeFonts = (pdf) =>
	[...new Set(pdf.toString('latin1').match(/\/FontName\s*\/[^\s/<>[\]()]+/g) ?? [])]
		.map((entry) => entry.replace(/^\/FontName\s*\/(?:[A-Z]{6}\+)?/, ''))
		.filter((name) => !FONTS.has(name.split('-')[0]));

const ids = readdirSync(join(build, 'print'))
	.filter((name) => name.endsWith('.html') && name !== 'book.html')
	.map((name) => name.slice(0, -'.html'.length));

await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;
mkdirSync(out, { recursive: true });
const started = performance.now();
const browser = await chromium.launch();
const problems = [];
let book;
try {
	const queue = [...ids];
	await Promise.all([
		printBook(browser, base, out, strangeFonts).then((printed) => {
			book = printed;
			problems.push(...printed.problems);
		}),
		...Array.from({ length: TABS }, async () => {
			const page = await browser.newPage();
			await page.emulateMedia({ media: 'print' });
			for (let id = queue.shift(); id; id = queue.shift()) {
				await page.goto(`${base}/print/${id}`, { waitUntil: 'load' });
				await settle(page);
				for (const misfit of await page.evaluate(misfits, COLUMN)) problems.push(`${id}: ${misfit}`);
				const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
				for (const font of strangeFonts(pdf)) problems.push(`${id}: the PDF embeds the font ${font}`);
				writeFileSync(join(out, `${id}.pdf`), pdf);
			}
			await page.close();
		})
	]);
} finally {
	await browser.close();
	server.close();
}

if (problems.length) {
	console.error(`The PDFs do not print as they should:\n${problems.join('\n')}`);
	process.exit(1);
}
console.log(
	`Printed ${ids.length} concept PDFs and the ${book.pages}-page book in ${((performance.now() - started) / 1000).toFixed(1)} s.`
);
