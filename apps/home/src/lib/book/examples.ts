import source from './examples.json';

/** One Strudel example from the book, played at `/book/<id>`. */
export type BookExample = {
	/** `<chapter>-<n>`, where `n` counts the chapter's examples from 1. The book prints it in its address. */
	id: string;
	chapter: number;
	title: string;
	code: string;
};

/** The book the examples come from. */
export const BOOK_TITLE = 'Functional Music';

/** Every example, in the order of `examples.json`, which the book's build writes. */
export const examples: readonly BookExample[] = source;

const FIELDS = { id: 'string', chapter: 'number', title: 'string', code: 'string' } as const;
/** `<chapter>-<n>`, both counted from 1 and written without leading zeros. */
const ID = /^([1-9]\d*)-([1-9]\d*)$/;

/** What is wrong with a list of examples, one line each. An empty list means it can be used. */
export function exampleProblems(entries: readonly unknown[]): string[] {
	const problems: string[] = [];
	const seen = new Set<string>();
	entries.forEach((entry, index) => {
		const at = `Entry ${index + 1}`;
		if (typeof entry !== 'object' || entry === null) {
			problems.push(`${at} is not an object.`);
			return;
		}
		const fields = entry as Record<string, unknown>;
		for (const [field, type] of Object.entries(FIELDS)) {
			const value = fields[field];
			if (typeof value !== type || value === '') problems.push(`${at} has no ${type} \`${field}\`.`);
		}
		const { id, chapter } = fields;
		if (typeof id !== 'string') return;
		const match = ID.exec(id);
		if (!match) problems.push(`${at} has the id "${id}", which is not <chapter>-<n>.`);
		else if (Number(match[1]) !== chapter)
			problems.push(`${at} has the id "${id}" but is in chapter ${String(chapter)}.`);
		if (seen.has(id)) problems.push(`${at} has the id "${id}", which an earlier entry has.`);
		seen.add(id);
	});
	return problems;
}

/** How the book numbers an example: "21.3" for `21-3`. */
export const exampleNumber = (example: BookExample) => example.id.replace('-', '.');

/** The examples grouped by chapter, chapters and examples in order. */
export function byChapter(list: readonly BookExample[]): { chapter: number; examples: BookExample[] }[] {
	const order = (example: BookExample) => Number(example.id.split('-')[1]);
	const chapters = [...new Set(list.map((example) => example.chapter))].sort((a, b) => a - b);
	return chapters.map((chapter) => ({
		chapter,
		examples: list.filter((example) => example.chapter === chapter).sort((a, b) => order(a) - order(b))
	}));
}
