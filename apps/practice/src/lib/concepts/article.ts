import { marked, type Token, type Tokens } from 'marked';
import type { Block, ExampleFigure, ExampleStep, Section, Source, TableFigure } from './content';
import { type Concept, type Tag, TAGS } from './types.ts';

/** Front matter an article may have. Each is one line, and `aka`, `tags` and `buildsOn` are lists split at commas. */
const FIELDS = ['title', 'summary', 'aka', 'tags', 'buildsOn'];

const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n/;
const FOOTNOTE = /^\[\^([^\]\s]+)\]: *(.+)$/gm;
const SOURCE = /^\[(.+)\]\((https:\/\/\S+)\)(?:, by (.+?))?\. _(.+)_$/;
/** The footnote marks that end a paragraph. */
const CITES = /(?:\s*\[\^[^\]\s]+\])+$/;
const CAPTION = 'Table: ';

const NOTE = /^([A-G])([#b♯♭]?)(\d)$/;
const SEMITONES: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

const list = (text = ''): string[] =>
	text
		.split(',')
		.map((item) => item.trim())
		.filter(Boolean);

const readTags = (text: string): Tag[] =>
	list(text).map((name) => {
		const tag = TAGS.find((other) => other.id === name);
		if (!tag) throw new Error(`"${name}" is not a tag: use ${TAGS.map((other) => other.id).join(', ')}`);
		return tag.id;
	});

/** Lines of `key: value`, as in front matter and in an example. */
const readFields = (text: string, allowed: readonly string[]): Record<string, string> => {
	const fields: Record<string, string> = {};
	for (const line of text.split('\n').filter((other) => other.trim())) {
		const colon = line.indexOf(':');
		const key = line.slice(0, colon).trim();
		if (colon < 0 || !allowed.includes(key))
			throw new Error(`"${line}" is not one of ${allowed.map((field) => `${field}:`).join(', ')}`);
		fields[key] = line.slice(colon + 1).trim();
	}
	return fields;
};

const required = (fields: Record<string, string>, key: string): string => {
	if (!fields[key]) throw new Error(`${key}: is missing`);
	return fields[key];
};

const midiOf = (name: string): number => {
	const match = NOTE.exec(name);
	if (!match) throw new Error(`"${name}" is not a note like C4, F#4 or Bb3`);
	const [, letter, sign, octave] = match;
	const alter = sign === '' ? 0 : sign === '#' || sign === '♯' ? 1 : -1;
	return 12 * (Number(octave) + 1) + SEMITONES[letter] + alter;
};

/**
 * An example's notes in order: `C4` a note, `C4+E4+G4` a chord and `-` a rest. A length in beats after a colon, as in
 * `C4:2`, replaces the example's own.
 */
const readSteps = (notes: string, beats: number): ExampleStep[] =>
	notes.split(/\s+/).map((step) => {
		const [names, length] = step.split(':');
		const lasts = length === undefined ? beats : Number(length);
		return names === '-' ? { beats: lasts } : { beats: lasts, notes: names.split('+').map(midiOf) };
	});

const readExample = (text: string): ExampleFigure => {
	const fields = readFields(text, ['title', 'detail', 'notes', 'beats', 'bpm']);
	return {
		kind: 'example',
		title: required(fields, 'title'),
		detail: required(fields, 'detail'),
		steps: readSteps(required(fields, 'notes'), Number(fields.beats ?? 1)),
		...(fields.bpm ? { bpm: Number(fields.bpm) } : {})
	};
};

/** The text of a line, with its links kept as written. Markdown the site cannot draw yet stops the build. */
const inlineText = (tokens: readonly Token[]): string =>
	tokens
		.map((token) => {
			if (token.type === 'text') return token.raw;
			if (token.type === 'escape') return (token as Tokens.Escape).text;
			if (token.type === 'link' && /^\[[^[\]]+\]\(https:\/\/[^\s)]+\)$/.test(token.raw)) return token.raw;
			throw new Error(`"${token.raw}" cannot be drawn: a line can have plain text, [[concept-id]] and https links`);
		})
		.join('')
		.replaceAll(/\s*\n\s*/g, ' ');

const lineOf = (text: string): string =>
	inlineText(marked.lexer(text).flatMap((token) => (token as Tokens.Paragraph).tokens));

const readTable = (token: Tokens.Table): TableFigure => ({
	kind: 'table',
	caption: '',
	head: token.header.map((cell) => inlineText(cell.tokens)),
	rows: token.rows.map((row) => row.map((cell) => inlineText(cell.tokens)))
});

const readSource = (name: string, text: string): Source => {
	const match = SOURCE.exec(text);
	if (!match) throw new Error(`source ${name} is not written as [Title](https://…), by Author. _Publisher, year_`);
	const [, title, url, author, publisher] = match;
	return { title, ...(author ? { author } : {}), publisher, url };
};

/**
 * A concept from an article in Markdown. `id` is the file's name. Sources are footnotes, numbered in the order the
 * text first cites them. Throws on anything the site would drop or draw wrong.
 */
export const readArticle = (id: string, markdown: string): Concept => {
	const text = markdown.replaceAll('\r\n', '\n');
	const front = FRONT_MATTER.exec(text);
	if (!front) throw new Error('an article starts with front matter between two lines of ---');
	const fields = readFields(front[1], FIELDS);

	const notes = new Map<string, Source>();
	const body = text.slice(front[0].length).replaceAll(FOOTNOTE, (_, name: string, source: string) => {
		if (notes.has(name)) throw new Error(`source ${name} is written twice`);
		notes.set(name, readSource(name, source.trim()));
		return '';
	});

	const cited: string[] = [];
	const cite = (name: string): number => {
		if (!notes.has(name)) throw new Error(`source ${name} is cited but not listed`);
		if (!cited.includes(name)) cited.push(name);
		return cited.indexOf(name) + 1;
	};

	const sections: Section[] = [];
	const add = (block: Block) => {
		if (sections.length === 0) sections.push({ blocks: [] });
		sections.at(-1)!.blocks.push(block);
	};

	for (const token of marked.lexer(body)) {
		if (token.type === 'space') continue;
		if (token.type === 'heading' && token.depth === 2) {
			sections.push({ heading: inlineText(token.tokens ?? []), blocks: [] });
		} else if (token.type === 'table') {
			add(readTable(token as Tokens.Table));
		} else if (token.type === 'code' && token.lang === 'example') {
			add(readExample((token as Tokens.Code).text));
		} else if (token.type === 'paragraph') {
			const { text: written } = token as Tokens.Paragraph;
			const previous = sections.at(-1)?.blocks.at(-1);
			if (written.startsWith(CAPTION) && previous && 'kind' in previous && previous.kind === 'table') {
				previous.caption = lineOf(written.slice(CAPTION.length));
				continue;
			}
			const marks = CITES.exec(written)?.[0] ?? '';
			const line = lineOf(written.slice(0, written.length - marks.length));
			if (line.includes('[^')) throw new Error(`"${line}": sources go at the end of the paragraph`);
			const cites = [...marks.matchAll(/\[\^([^\]]+)\]/g)].map(([, name]) => cite(name));
			add({ text: line, ...(cites.length > 0 ? { cites } : {}) });
		} else {
			throw new Error(`"${token.raw.trim()}" cannot be drawn: use paragraphs, ## headings, tables and examples`);
		}
	}

	for (const name of notes.keys()) if (!cited.includes(name)) throw new Error(`source ${name} is never cited`);

	return {
		id,
		title: required(fields, 'title'),
		aka: list(fields.aka),
		summary: required(fields, 'summary'),
		tags: readTags(required(fields, 'tags')),
		buildsOn: list(fields.buildsOn),
		sections,
		parts: {},
		ear: [],
		cards: [],
		sources: cited.map((name) => notes.get(name)!)
	};
};
