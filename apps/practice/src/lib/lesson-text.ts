import type { LookupPage } from './lookup-concepts';

/**
 * A run of plain text, a link to another page by its id, or a link to a lookup page with something picked. `heading`
 * is set when the link points at a heading inside that page. `query` is the lookup page's address after its `?`.
 */
export type TextPart = { text: string } | { lesson: string; heading?: string } | { lookup: LookupPage; query: string };

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
const LINK = new RegExp(String.raw`\[\[(?:(chords|progressions|scales)\?([^\]\s]+)|(${SLUG})(?:#(${SLUG}))?)\]\]`, 'g');

/**
 * The form of a heading that a link names after `#`: lowercase, with every run of other characters made one hyphen.
 *
 * @example headingSlug('Palm muting') // 'palm-muting'
 */
export const headingSlug = (heading: string): string =>
	heading
		.normalize('NFD')
		.replaceAll(/\p{M}/gu, '')
		.toLowerCase()
		.replaceAll(/[^a-z0-9]+/g, '-')
		.replaceAll(/^-|-$/g, '');

/**
 * Split a paragraph into plain text and links. A link is written as an id in double brackets, such as
 * `[[chords-in-a-key]]`, or with a heading inside that page, such as `[[power-chords#palm-muting]]`. The page shows
 * the linked title in its place. A lookup page is linked by its name and its address's search part, such as
 * `[[chords?root=C&type=7]]`, and shows what it picks: "C dominant seventh".
 *
 * @example textParts('See [[chords-in-a-key]].') // [{ text: 'See ' }, { lesson: 'chords-in-a-key' }, { text: '.' }]
 */
export const textParts = (text: string): TextPart[] => {
	const parts: TextPart[] = [];
	let last = 0;
	for (const match of text.matchAll(LINK)) {
		if (match.index > last) parts.push({ text: text.slice(last, match.index) });
		const [, lookup, query, lesson, heading] = match;
		if (lookup) parts.push({ lookup: lookup as LookupPage, query });
		else parts.push(heading ? { lesson, heading } : { lesson });
		last = match.index + match[0].length;
	}
	if (last < text.length) parts.push({ text: text.slice(last) });
	return parts;
};

/** The ids a paragraph links to, in order, without their headings. */
export const linkedLessons = (text: string): string[] =>
	textParts(text).flatMap((part) => ('lesson' in part ? [part.lesson] : []));
