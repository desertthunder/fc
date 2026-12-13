/** What a piece of code is, for coloring. `plain` is everything else, such as punctuation and spaces. */
export type TokenKind = 'comment' | 'string' | 'note' | 'number' | 'call' | 'plain';

export type Token = { readonly kind: TokenKind; readonly text: string };

const PATTERN = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("[^"]*"|`[^`]*`)|(\d+(?:\.\d+)?)|([A-Za-z_$][\w$]*)(?=\()/g;
const NOTE = /[a-g](?:b|#)?-?\d/g;

/** A string split so the mini-notation's note names stand out from its brackets. */
const stringTokens = (text: string): Token[] => {
	const tokens: Token[] = [];
	let at = 0;
	for (const match of text.matchAll(NOTE)) {
		if (match.index > at) tokens.push({ kind: 'string', text: text.slice(at, match.index) });
		tokens.push({ kind: 'note', text: match[0] });
		at = match.index + match[0].length;
	}
	if (at < text.length) tokens.push({ kind: 'string', text: text.slice(at) });
	return tokens;
};

/**
 * Split the code panel's Strudel into tokens to color: comments, strings with their note names, numbers and
 * called functions. It reads only what the panel writes, not any JavaScript.
 */
export const highlight = (code: string): Token[] => {
	const tokens: Token[] = [];
	let at = 0;
	for (const match of code.matchAll(PATTERN)) {
		if (match.index > at) tokens.push({ kind: 'plain', text: code.slice(at, match.index) });
		const [text, comment, string, number] = match;
		if (comment) tokens.push({ kind: 'comment', text });
		else if (string) tokens.push(...stringTokens(text));
		else if (number) tokens.push({ kind: 'number', text });
		else tokens.push({ kind: 'call', text });
		at = match.index + text.length;
	}
	if (at < code.length) tokens.push({ kind: 'plain', text: code.slice(at) });
	return tokens;
};
