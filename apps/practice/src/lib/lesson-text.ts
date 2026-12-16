/** A run of plain text, or a link to another lesson by its id. */
export type TextPart = { text: string } | { lesson: string };

const LESSON_LINK = /\[\[([a-z0-9]+(?:-[a-z0-9]+)*)\]\]/g;

/**
 * Split a paragraph into plain text and links to other lessons. A link is written as the lesson's id in double
 * brackets, such as `[[chords-in-a-key]]`, and the page shows the lesson's title in its place.
 *
 * @example textParts('See [[chords-in-a-key]].') // [{ text: 'See ' }, { lesson: 'chords-in-a-key' }, { text: '.' }]
 */
export const textParts = (text: string): TextPart[] => {
	const parts: TextPart[] = [];
	let last = 0;
	for (const match of text.matchAll(LESSON_LINK)) {
		if (match.index > last) parts.push({ text: text.slice(last, match.index) });
		parts.push({ lesson: match[1] });
		last = match.index + match[0].length;
	}
	if (last < text.length) parts.push({ text: text.slice(last) });
	return parts;
};

/** The ids of the lessons a paragraph links to, in order. */
export const linkedLessons = (text: string): string[] =>
	textParts(text).flatMap((part) => ('lesson' in part ? [part.lesson] : []));
