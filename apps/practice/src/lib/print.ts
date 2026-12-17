import type { Block, ExampleFigure, ExampleStep, Figure, Paragraph, Source } from './concepts/content';
import type { Concept } from './concepts/types';
import { isFigure } from './figures';

/** The address of the site, which a printed page names and links to. */
export const SITE = 'https://practice.functionalcomposer.dev';

/** The book of every concept, printed at build to `BOOK_HREF`. */
export const BOOK_TITLE = 'Functional Music Theory';

/** An address as printed: whole, but without the scheme every one of them has. */
export const shownAddress = (url: string): string => url.replace(/^https?:\/\//, '');

/** Who wrote the book, as its cover and the foot of each page name him. */
export const BOOK_AUTHOR = 'Owais Jamil';

/** The functional composer home page, which the book's cover and the foot of each page name. */
export const HOME = 'https://functionalcomposer.dev';

/**
 * A source the book cites, with the concepts that cite it, in the order the book prints them. `number` counts from 1
 * through the whole list, and is the number a concept's text cites it by.
 */
export type CitedSource = { source: Source; concepts: string[]; number: number };

/** The sources one publisher holds, by title. */
export type SourceGroup = { publisher: string; sources: CitedSource[] };

/**
 * Every source the concepts cite, once each, for the book's closing list: grouped by publisher, publishers and titles
 * in alphabetical order. A source is the same source wherever its address is the same.
 */
export const bookSources = (concepts: readonly Concept[]): SourceGroup[] => {
	const byUrl = new Map<string, Omit<CitedSource, 'number'>>();
	for (const concept of concepts) {
		for (const source of concept.sources) {
			const cited = byUrl.get(source.url) ?? { source, concepts: [] };
			if (!cited.concepts.includes(concept.id)) cited.concepts.push(concept.id);
			byUrl.set(source.url, cited);
		}
	}
	const groups = new Map<string, Omit<CitedSource, 'number'>[]>();
	for (const cited of byUrl.values()) {
		groups.set(cited.source.publisher, [...(groups.get(cited.source.publisher) ?? []), cited]);
	}
	const byName = (a: string, b: string) => a.localeCompare(b, 'en');
	let number = 0;
	return [...groups]
		.sort(([a], [b]) => byName(a, b))
		.map(([publisher, sources]) => ({
			publisher,
			sources: sources
				.sort((a, b) => byName(a.source.title, b.source.title))
				.map((cited) => ({ ...cited, number: ++number }))
		}));
};

/** Where the build writes the book. It does not exist in development or during the prerender. */
export const BOOK_HREF = '/pdf/functional-music-theory.pdf';

/** The width of the printed column: a US Letter page less 0.6 in each side, at 96 CSS pixels to the inch. */
export const PRINT_COLUMN = 7.3 * 96;

/** The most figures a printed row packs side by side. */
const MOST_ACROSS = 4;

/** A run of the same small figure, printed side by side. */
export type FigurePack = { kind: 'pack'; figures: Figure[]; across: number };

/** What a printed section is made of, in reading order. */
export type PrintBlock = Paragraph | Figure | FigurePack;

/** Staffs and chord diagrams are small enough to share a row with others of their kind. */
const packs = (block: Block): block is Figure => isFigure(block) && (block.kind === 'staff' || block.kind === 'chords');

/**
 * A section's blocks for print: staff figures that follow each other, or chord figures that follow each other, become
 * one row of two to four across, so a page is not one small figure a box.
 */
export const printBlocks = (blocks: readonly Block[]): PrintBlock[] => {
	const out: PrintBlock[] = [];
	let run: Figure[] = [];
	const flush = () => {
		if (run.length > 1) out.push({ kind: 'pack', figures: run, across: Math.min(MOST_ACROSS, run.length) });
		else out.push(...run);
		run = [];
	};
	for (const block of blocks) {
		if (packs(block) && (run.length === 0 || run[0].kind === block.kind)) {
			run.push(block);
			continue;
		}
		flush();
		if (packs(block)) run.push(block);
		else out.push(block);
	}
	flush();
	return out;
};

const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

/** How many letters a spelling uses twice for these pitch classes, as A♯ and A in one scale. */
const clashes = (names: readonly string[], classes: ReadonlySet<number>): number => {
	const letters = [...classes].map((pc) => names[pc][0]);
	return letters.length - new Set(letters).size;
};

/**
 * Sharps or flats for an example's notes: whichever spells its notes with fewer repeated letters, so B♭ major reads
 * B♭ C D E♭ and not A♯ C D D♯. On a tie, flats when the title has a flat in it.
 */
const spellingFor = (example: ExampleFigure): readonly string[] => {
	const classes = new Set(example.steps.flatMap((step) => step.notes ?? []).map((midi) => midi % 12));
	const sharp = clashes(SHARPS, classes);
	const flat = clashes(FLATS, classes);
	if (flat !== sharp) return flat < sharp ? FLATS : SHARPS;
	return example.title.includes('♭') ? FLATS : SHARPS;
};

const FRACTIONS: readonly [number, string][] = [
	[1 / 4, '¼'],
	[1 / 3, '⅓'],
	[1 / 2, '½'],
	[2 / 3, '⅔'],
	[3 / 4, '¾']
];

/** A length in beats as a musician writes it, such as 1½ or ⅔. */
export const beatsText = (beats: number): string => {
	const whole = Math.floor(beats + 1e-6);
	const rest = beats - whole;
	if (rest < 1e-6) return String(whole);
	const fraction = FRACTIONS.find(([value]) => Math.abs(value - rest) < 1e-6)?.[1];
	if (!fraction) return String(Math.round(beats * 100) / 100);
	return whole > 0 ? `${whole}${fraction}` : fraction;
};

/** One step of a drum example: its length, or "rest" and its length. */
const hitText = (step: ExampleStep): string => (step.hit ? beatsText(step.beats) : `rest ${beatsText(step.beats)}`);

/** Steps that repeat at least this many times in a row are written once with a count, as "8 × ½". */
const SHORTEST_RUN = 3;

/**
 * What an example plays, written out for paper in place of its Play button: note names, chords split by arrows, as
 * "C4 E4 G4 → C4 F4 A4", or for a drum example the length of each hit in beats.
 */
export const exampleText = (example: ExampleFigure): string => {
	if (example.steps.some((step) => step.hit)) {
		const parts: string[] = [];
		for (let i = 0; i < example.steps.length;) {
			const text = hitText(example.steps[i]);
			let end = i + 1;
			while (end < example.steps.length && hitText(example.steps[end]) === text) end += 1;
			const count = end - i;
			parts.push(...(count >= SHORTEST_RUN ? [`${count} × ${text}`] : Array.from({ length: count }, () => text)));
			i = end;
		}
		return `Hits, in beats: ${parts.join(', ')}`;
	}
	const names = spellingFor(example);
	const name = (midi: number) => `${names[midi % 12]}${Math.floor(midi / 12) - 1}`;
	const steps = example.steps.map((step) =>
		step.notes?.length
			? [...step.notes]
					.sort((a, b) => a - b)
					.map(name)
					.join(' ')
			: 'rest'
	);
	const chords = example.steps.some((step) => (step.notes?.length ?? 0) > 1);
	return steps.join(chords ? ' → ' : ' ');
};

/** A string for a CSS `content` value, safe to put inside a `<style>` element. */
export const cssString = (text: string): string =>
	`"${text.replaceAll('\\', '\\\\').replaceAll('"', '\\"').replaceAll('<', '\\3c ').replaceAll('\n', ' ')}"`;

/** The colors a figure drawn alone takes: the site's dark page, or dark on white for paper. */
export type FigureTheme = 'dark' | 'paper';

/** One figure of a concept drawn alone on its print page, as its address asks for it. */
export type FigureRequest = {
	/** Counts from 1 in the order of `conceptFigures`. */
	position: number;
	/** In CSS pixels. */
	width: number;
	theme: FigureTheme;
	/** A keyboard's key height as a CSS length. A keyboard keeps the site's height without it. */
	keyHeight?: string;
};

/** A key height the print page accepts: a number of `rem` or `px`, so the address cannot inject other CSS. */
const KEY_HEIGHT = /^\d+(\.\d+)?(rem|px)$/;

const positiveNumber = (text: string): number | undefined => {
	if (!/^\d+(\.\d+)?$/.test(text)) return undefined;
	const value = Number(text);
	return value > 0 ? value : undefined;
};

/**
 * What a print address asks for: `undefined` without `figure`, so the page prints the whole concept, and `'invalid'`
 * when any parameter cannot be read, which the page answers as not found rather than drawing something else.
 * `width` defaults to the printed column and `theme` to paper.
 *
 * @example figureRequest(new URLSearchParams('figure=2&width=432&theme=paper'))
 * // { position: 2, width: 432, theme: 'paper' }
 */
export const figureRequest = (params: URLSearchParams): FigureRequest | 'invalid' | undefined => {
	const figure = params.get('figure');
	if (figure === null) return undefined;
	const position = positiveNumber(figure);
	if (position === undefined || !Number.isInteger(position)) return 'invalid';

	const widthText = params.get('width');
	const width = widthText === null ? PRINT_COLUMN : positiveNumber(widthText);
	if (width === undefined) return 'invalid';

	const theme = params.get('theme') ?? 'paper';
	if (theme !== 'dark' && theme !== 'paper') return 'invalid';

	const keyHeight = params.get('keyHeight') ?? undefined;
	if (keyHeight !== undefined && !KEY_HEIGHT.test(keyHeight)) return 'invalid';

	return { position, width, theme, ...(keyHeight === undefined ? {} : { keyHeight }) };
};
