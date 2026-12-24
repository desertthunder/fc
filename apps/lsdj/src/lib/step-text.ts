export type Button = 'A' | 'B' | 'Up' | 'Down' | 'Left' | 'Right' | 'Select' | 'Start';

/** A button to press, once or several times, while another one may be held. */
export type Press = { readonly button: Button; readonly hold?: Button; readonly times?: number };

/** A line of text in which a button is its own part, so a page can draw it as a key. */
export type StepText = readonly (string | Press)[];

/** Builds a line from a template. A press between the words stays a part of its own. */
export const line = (words: TemplateStringsArray, ...values: readonly (string | number | Press)[]): StepText => {
	const parts: (string | Press)[] = [];
	const add = (part: string | Press) => {
		const last = parts.at(-1);
		if (typeof part === 'string' && typeof last === 'string') parts[parts.length - 1] = last + part;
		else if (part !== '') parts.push(part);
	};
	for (const [index, word] of words.entries()) {
		add(word);
		const value = values[index];
		if (value !== undefined) add(typeof value === 'number' ? String(value) : value);
	}
	return parts;
};

/** A press in words, such as `A + Right, twice`. */
export const pressLabel = ({ button, hold, times = 1 }: Press): string => {
	const name = hold ? `${hold} + ${button}` : button;
	if (times === 1) return name;
	return `${name}, ${times === 2 ? 'twice' : `${times} times`}`;
};

export const plainText = (text: StepText): string =>
	text.map((part) => (typeof part === 'string' ? part : pressLabel(part))).join('');
