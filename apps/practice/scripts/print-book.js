// Prints the book of every concept, `/print/book`, to `build/pdf/functional-music-theory.pdf`.
//
// The contents give the page each tag and concept starts on, which is known only once the book is printed. So the
// book is printed twice: the first print says where each title lands, the page fills in those numbers, and the
// second print is the one kept. Each number has room for three digits and the contents fit one page, so filling
// them in moves nothing; the second print is read too, and the build fails if anything moved.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNull, PDFNumber, PDFRef, PDFString } from 'pdf-lib';

/** The book's file name, as `/print/book` and the Library's button name it. */
export const BOOK = 'functional-music-theory';
/** The most a file can weigh on Cloudflare Pages. */
const MOST_BYTES = 25 * 1024 * 1024;

/**
 * Waits until a print page is ready to print: hydrated, which the page marks on `main`, and a frame later, once the
 * figures that size themselves to their width have measured it. Printed before then, a rhythm figure still has the
 * rows it is built with for a phone.
 *
 * @param {import('playwright').Page} page
 */
export const settle = async (page) => {
	await page.waitForSelector('main[data-ready]');
	await page.evaluate(async () => {
		await document.fonts.ready;
		await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
	});
};

/** The text of a PDF string. */
const text = (value) => (value instanceof PDFString || value instanceof PDFHexString ? value.decodeText() : '');

/** Runs of spaces and line breaks read as one space. */
const squeeze = (value) => value.replace(/\s+/g, ' ').trim();

/**
 * Whether a bookmark is for a title. Chromium builds a bookmark's title from the lines it drew, so it can drop the
 * space at a line break and repeat a line, as in "ContentsContents": each of the title's words is in it.
 */
const namesTitle = (bookmark, title) =>
	squeeze(title)
		.split(' ')
		.every((word) => bookmark.includes(word));

/**
 * The top-level bookmarks Chromium writes, one for each `h1`, in reading order, each with the page it points at,
 * counted from 1.
 *
 * @param {Uint8Array} bytes
 */
const topBookmarks = async (bytes) => {
	const pdf = await PDFDocument.load(bytes);
	const pageOf = new Map(pdf.getPages().map((page, i) => [page.ref.toString(), i + 1]));
	const named = pdf.catalog.lookupMaybe(PDFName.of('Dests'), PDFDict);
	const destination = (item) => {
		let dest = item.lookup(PDFName.of('Dest'));
		if (dest instanceof PDFName) dest = named?.lookup(dest);
		if (dest instanceof PDFString || dest instanceof PDFHexString) dest = named?.lookup(PDFName.of(dest.decodeText()));
		if (dest instanceof PDFDict) dest = dest.lookup(PDFName.of('D'));
		const target = dest instanceof PDFArray ? dest.get(0) : undefined;
		return target instanceof PDFRef ? pageOf.get(target.toString()) : undefined;
	};
	const marks = [];
	const outlines = pdf.catalog.lookupMaybe(PDFName.of('Outlines'), PDFDict);
	for (let item = outlines?.lookupMaybe(PDFName.of('First'), PDFDict); item;) {
		marks.push({ title: text(item.lookup(PDFName.of('Title'))), page: destination(item) });
		item = item.lookupMaybe(PDFName.of('Next'), PDFDict);
	}
	return marks;
};

/**
 * Where the contents, each tag and each concept start, in reading order: the page's `h1` titles that carry a mark,
 * matched to the PDF's top-level bookmarks, which Chromium writes one for each `h1`.
 *
 * @returns {Promise<{ mark: string, title: string, page: number }[]>}
 */
const starts = async (page, bytes) => {
	const titles = await page.evaluate(() =>
		[...document.querySelectorAll('main h1')].map((heading) => ({
			mark: heading.dataset.mark ?? '',
			title: heading.textContent ?? ''
		}))
	);
	const bookmarks = await topBookmarks(bytes);
	if (bookmarks.length !== titles.length) {
		throw new Error(`The book has ${titles.length} titles but its PDF has ${bookmarks.length} top-level bookmarks.`);
	}
	return titles.flatMap(({ mark, title }, i) => {
		if (!mark) return [];
		const bookmark = bookmarks[i];
		if (!namesTitle(bookmark.title, title) || !bookmark.page) {
			throw new Error(`The book's bookmark ${i + 1} is "${bookmark.title}", not "${squeeze(title)}".`);
		}
		return [{ mark, title: squeeze(title), page: bookmark.page }];
	});
};

/** The contents as bookmarks: the contents page, then each tag with its concepts under it. */
const bookmarkTree = (list) => {
	const tree = [];
	for (const { mark, title, page } of list) {
		if (mark.startsWith('concept:')) tree.at(-1)?.children.push({ title, page });
		else tree.push({ title, page, children: [] });
	}
	return tree;
};

/**
 * Replaces the bookmarks Chromium writes, one for every heading, with the contents: the contents page, then each tag
 * with its concepts under it.
 *
 * @param {PDFDocument} pdf
 * @param {{ title: string, page: number, children?: { title: string, page: number }[] }[]} entries
 */
const setBookmarks = (pdf, entries) => {
	const { context } = pdf;
	const pages = pdf.getPages();
	const root = context.nextRef();
	const add = (list, parent) => {
		const refs = list.map(() => context.nextRef());
		let shown = 0;
		list.forEach((entry, i) => {
			const item = context.obj({});
			item.set(PDFName.of('Title'), PDFHexString.fromText(entry.title));
			item.set(PDFName.of('Parent'), parent);
			item.set(
				PDFName.of('Dest'),
				context.obj([pages[entry.page - 1].ref, PDFName.of('XYZ'), PDFNull, PDFNull, PDFNull])
			);
			if (i > 0) item.set(PDFName.of('Prev'), refs[i - 1]);
			if (i < list.length - 1) item.set(PDFName.of('Next'), refs[i + 1]);
			const below = entry.children?.length ? add(entry.children, refs[i]) : undefined;
			if (below) {
				item.set(PDFName.of('First'), below.first);
				item.set(PDFName.of('Last'), below.last);
				item.set(PDFName.of('Count'), PDFNumber.of(below.shown));
				shown += below.shown;
			}
			context.assign(refs[i], item);
			shown += 1;
		});
		return { first: refs[0], last: refs.at(-1), shown };
	};
	const top = add(entries, root);
	context.assign(
		root,
		context.obj({ Type: 'Outlines', First: top.first, Last: top.last, Count: PDFNumber.of(top.shown) })
	);
	pdf.catalog.set(PDFName.of('Outlines'), root);
	pdf.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
};

/**
 * Prints the book into `out` and writes `<BOOK>.json` beside it with its page count, for the Library. Returns what
 * is wrong with it.
 *
 * @param {import('playwright').Browser} browser
 * @param {string} base The address the built site is served at.
 * @param {string} out
 * @param {(pdf: Buffer) => string[]} fontsOf The fonts a PDF embeds that the site does not ship.
 */
export const printBook = async (browser, base, out, fontsOf) => {
	const page = await browser.newPage();
	await page.emulateMedia({ media: 'print' });
	await page.goto(`${base}/print/book`, { waitUntil: 'load' });
	await settle(page);
	const print = () => page.pdf({ preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });

	const first = await starts(page, await print());
	await page.evaluate(
		(numbers) => {
			for (const number of document.querySelectorAll('[data-page-of]')) {
				number.textContent = String(numbers[number.dataset.pageOf] ?? '');
			}
		},
		Object.fromEntries(first.map(({ mark, page: at }) => [mark, at]))
	);
	const bytes = await print();
	const second = await starts(page, bytes);
	await page.close();

	const moved = new Map(second.map(({ mark, page: at }) => [mark, at]));
	const problems = first
		.filter(({ mark, page: at }) => moved.get(mark) !== at)
		.map(({ mark, page: at }) => `book: ${mark} starts on page ${moved.get(mark)} once the numbers are in, not ${at}`);
	const opener = second.find(({ mark }) => mark.startsWith('tag:'));
	if (opener?.page !== 3) problems.push('book: the contents do not fit on page 2');

	const pdf = await PDFDocument.load(bytes);
	setBookmarks(pdf, bookmarkTree(second));
	const saved = Buffer.from(await pdf.save());
	problems.push(...fontsOf(saved).map((font) => `book: the PDF embeds the font ${font}`));
	if (saved.length > MOST_BYTES) {
		problems.push(`book: the PDF is ${(saved.length / 1024 / 1024).toFixed(1)} MiB, past the 25 MiB a file can be`);
	}
	writeFileSync(join(out, `${BOOK}.pdf`), saved);
	writeFileSync(join(out, `${BOOK}.json`), JSON.stringify({ pages: pdf.getPageCount() }));
	return { problems, pages: pdf.getPageCount() };
};
