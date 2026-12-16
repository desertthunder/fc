const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'];

/** What may follow a note name and a `b` in a chord symbol, so `Ebm7` reads as E flat and "abbey" does not. */
const CHORD_REST = /^(?:(?:m|maj|min|dim|aug|sus|add|\d)[a-z0-9]*)?$/;

/** One word, already lowercase, as the words search compares. */
const readWord = (word: string): string[] => {
	const roman = /^(b?)(vii|vi|v|iv|iii|ii|i)(\d*)$/.exec(word);
	if (roman)
		return [...(roman[1] ? ['flat'] : []), String(ROMAN.indexOf(roman[2]) + 1), ...(roman[3] ? [roman[3]] : [])];
	const note = /^([a-g])b(.*)$/.exec(word);
	if (note && CHORD_REST.test(note[2])) return [note[1], 'flat', ...(note[2] ? readWord(note[2]) : [])];
	return word.split(/(?<=\d)b(?=\d)/).flatMap((part, index) => (index === 0 ? [part] : ['flat', part]));
};

/**
 * The words of a text as search compares them, both when the index is built and when someone types. Case and accents
 * are ignored; `#`, `♯` and "sharp" are one word, and so are `♭`, `b` after a note letter and "flat"; roman numerals
 * are digits; hyphens and other marks are spaces.
 *
 * @example searchWords('ii–V–I in B♭') // ['2', '5', '1', 'in', 'b', 'flat']
 */
export const searchWords = (text: string): string[] =>
	text
		.normalize('NFD')
		.replaceAll(/\p{M}/gu, '')
		.replaceAll(/[#♯]/g, ' sharp ')
		.replaceAll('♭', ' flat ')
		.toLowerCase()
		.split(/[^\p{L}\p{N}]+/u)
		.filter(Boolean)
		.flatMap(readWord);

/** A run of a matched line, marked when it holds a word that matched. */
export type LinePart = { text: string; marked: boolean };

/**
 * Split a line into runs, marking each word whose search words include a matched one. Spaces stay with the runs
 * around them, so joining the runs gives back the line.
 */
export const markLine = (line: string, matched: ReadonlySet<string>): LinePart[] => {
	const parts: LinePart[] = [];
	for (const piece of line.split(/(\s+)/)) {
		const marked = piece.trim() !== '' && searchWords(piece).some((word) => matched.has(word));
		const last = parts.at(-1);
		if (last && last.marked === marked) last.text += piece;
		else if (piece) parts.push({ text: piece, marked });
	}
	return parts;
};
