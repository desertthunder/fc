/**
 * A run of plain text, or a link to another page by its id: a lesson's now, a concept's once concepts have pages.
 * `heading` is set when the link points at a heading inside that page.
 */
export type TextPart = { text: string } | { lesson: string; heading?: string };

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
const LINK = new RegExp(String.raw`\[\[(${SLUG})(?:#(${SLUG}))?\]\]`, 'g');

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
 * the linked title in its place.
 *
 * @example textParts('See [[chords-in-a-key]].') // [{ text: 'See ' }, { lesson: 'chords-in-a-key' }, { text: '.' }]
 */
export const textParts = (text: string): TextPart[] => {
	const parts: TextPart[] = [];
	let last = 0;
	for (const match of text.matchAll(LINK)) {
		if (match.index > last) parts.push({ text: text.slice(last, match.index) });
		parts.push(match[2] ? { lesson: match[1], heading: match[2] } : { lesson: match[1] });
		last = match.index + match[0].length;
	}
	if (last < text.length) parts.push({ text: text.slice(last) });
	return parts;
};

/** The ids a paragraph links to, in order, without their headings. */
export const linkedLessons = (text: string): string[] =>
	textParts(text).flatMap((part) => ('lesson' in part ? [part.lesson] : []));
