import { CONCEPTS, mainTag } from './concepts';
import { type Concept, PART_INSTRUMENTS, type PartInstrument, TAGS, type Tag } from './concepts/types';

/** What the Library's address holds: the search text and the two filters. */
export type LibraryAddress = {
	q: string;
	/** Left out for All. */
	tag?: Tag;
	/** Left out for Any. */
	on?: PartInstrument;
};

const isTag = (value: string | null): value is Tag => TAGS.some((tag) => tag.id === value);
const isInstrument = (value: string | null): value is PartInstrument =>
	PART_INSTRUMENTS.some((instrument) => instrument === value);

/** Read `?q=`, `?tag=` and `?on=`, ignoring a tag or an instrument the site does not have. */
export const readLibraryAddress = (params: Pick<URLSearchParams, 'get'>): LibraryAddress => {
	const tag = params.get('tag');
	const on = params.get('on');
	return { q: params.get('q') ?? '', ...(isTag(tag) && { tag }), ...(isInstrument(on) && { on }) };
};

/**
 * The search part of a Library address, with only what is set, or `''` when nothing is.
 *
 * @example librarySearch({ q: 'minor', on: 'guitar' }) // '?q=minor&on=guitar'
 */
export const librarySearch = ({ q, tag, on }: LibraryAddress): string => {
	const params = new URLSearchParams();
	if (q) params.set('q', q);
	if (tag) params.set('tag', tag);
	if (on) params.set('on', on);
	const search = params.toString();
	return search ? `?${search}` : '';
};

/** One section of the Library. */
export type Topic = { tag: Tag; name: string; concepts: Concept[] };

/**
 * The Library's sections, in the order of `TAGS`, each concept in registry order. With no tag picked a concept sits
 * under its main tag. With one picked there is one section, holding every concept with that tag among its tags.
 * With an instrument picked only concepts with a part for it are kept, and concepts with no part at all, whose idea
 * holds on any instrument. Sections left empty are dropped.
 */
export const libraryTopics = (
	{ tag, on }: Omit<LibraryAddress, 'q'>,
	concepts: readonly Concept[] = CONCEPTS
): Topic[] => {
	const kept = on
		? concepts.filter((concept) => concept.parts[on] || Object.keys(concept.parts).length === 0)
		: concepts;
	return TAGS.filter((each) => !tag || each.id === tag)
		.map((each) => ({
			tag: each.id,
			name: each.name,
			concepts: kept.filter((concept) => (tag ? concept.tags.includes(tag) : mainTag(concept) === each.id))
		}))
		.filter((topic) => topic.concepts.length > 0);
};

/** `1 concept` or `8 concepts`. */
export const countConcepts = (count: number): string => `${count} ${count === 1 ? 'concept' : 'concepts'}`;

/** `1 result` or `4 results`. */
export const countResults = (count: number): string => `${count} ${count === 1 ? 'result' : 'results'}`;
