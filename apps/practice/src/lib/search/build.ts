import MiniSearch, { type AsPlainObject, type Options } from 'minisearch';
import { CONCEPTS, findConcept } from '../concepts';
import { type Concept, PART_INSTRUMENTS, type PartInstrument, type Tag } from '../concepts/types';
import { textParts } from '../lesson-text';
import { findLesson } from '../lessons';
import { lookupLink } from '../lookup-concepts';
import type { Block, Section } from '../lessons/types';
import { searchWords } from './text';

/**
 * One entry of the index: a concept's names and summary, one section of its text, or one drill. Each field holds the
 * text as written, so a result can show the line that matched.
 */
export type SearchDoc = {
	id: number;
	concept: string;
	/** The part the text or drill is in. Left out for the concept's names and its idea. */
	instrument?: PartInstrument;
	/** The title and other names, one to a line. */
	names?: string;
	heading?: string;
	summary?: string;
	drill?: string;
	body?: string;
};

/** What a result needs of a concept without the concept's text. */
export type ConceptCard = { id: string; title: string; summary: string; tags: Tag[]; instruments: PartInstrument[] };

/** The static file the site serves: the concepts' cards and the MiniSearch index. */
export type SearchFile = { concepts: ConceptCard[]; index: AsPlainObject };

/** The path of the built file, under the site's base. */
export const SEARCH_FILE = '/search-index.json';

const FIELDS = ['names', 'heading', 'summary', 'drill', 'body'] as const;

/** Text must be written and read the same way, so the built file and the browser share these options. */
export const SEARCH_OPTIONS: Options<SearchDoc> = {
	fields: [...FIELDS],
	storeFields: ['concept', 'instrument', ...FIELDS],
	tokenize: searchWords,
	processTerm: (term) => term,
	searchOptions: {
		boost: { names: 10, heading: 6, summary: 4, drill: 3, body: 1 },
		// A lone note letter or a number is a whole word, so "F#" finds F♯ and not "five" or "first".
		prefix: (term) => term.length > 1 && /\p{L}/u.test(term),
		fuzzy: (term) => (term.length >= 5 ? 1 : false),
		combineWith: 'AND'
	}
};

/** A paragraph with each `[[id]]` link written as the title it shows. */
const plainText = (text: string): string =>
	textParts(text)
		.map((part) =>
			'text' in part
				? part.text
				: 'lookup' in part
					? lookupLink(part.lookup, part.query).label
					: (findConcept(part.lesson)?.title ?? findLesson(part.lesson)?.title ?? part.lesson)
		)
		.join('');

/** The words a block puts on the page: a paragraph, or a figure's caption, title and note. */
const blockText = (block: Block): string[] =>
	'text' in block
		? [plainText(block.text)]
		: [
				'caption' in block ? block.caption : '',
				'title' in block ? `${block.title}. ${block.detail}` : '',
				'note' in block ? (block.note ?? '') : ''
			].filter(Boolean);

/**
 * Every entry for one concept: names and summary, then each section and drill of the idea and of each part, then the
 * ear drills, which belong to no part.
 */
const conceptDocs = (concept: Concept): Omit<SearchDoc, 'id'>[] => {
	const section = (part: Section, instrument?: PartInstrument) => ({
		concept: concept.id,
		instrument,
		heading: part.heading,
		body: part.blocks.flatMap(blockText).join('\n')
	});
	return [
		{ concept: concept.id, names: [concept.title, ...concept.aka].join('\n'), summary: concept.summary },
		...concept.sections.map((part) => section(part)),
		...PART_INSTRUMENTS.flatMap((instrument) => [
			...(concept.parts[instrument]?.sections ?? []).map((part) => section(part, instrument)),
			...(concept.parts[instrument]?.drills ?? []).map((drill) => ({
				concept: concept.id,
				instrument,
				drill: drill.title,
				body: drill.note
			}))
		]),
		...concept.ear.map((drill) => ({ concept: concept.id, drill: drill.title, body: drill.note }))
	];
};

/** Build the file the site serves from the concept registry. */
export const buildSearchFile = (concepts: readonly Concept[] = CONCEPTS): SearchFile => {
	const index = new MiniSearch<SearchDoc>(SEARCH_OPTIONS);
	index.addAll(concepts.flatMap(conceptDocs).map((doc, id) => ({ ...doc, id })));
	return {
		concepts: concepts.map(({ id, title, summary, tags, parts }) => ({
			id,
			title,
			summary,
			tags,
			instruments: PART_INSTRUMENTS.filter((instrument) => parts[instrument])
		})),
		index: index.toJSON()
	};
};
