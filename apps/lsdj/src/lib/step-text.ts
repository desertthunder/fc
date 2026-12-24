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

/** How often to press, such as `, twice`. Empty for one press. */
export const timesLabel = ({ times = 1 }: Press): string =>
	times === 1 ? '' : `, ${times === 2 ? 'twice' : `${times} times`}`;

/** A press in words, such as `A + Right, twice`. */
export const pressLabel = (press: Press): string =>
	`${press.hold ? `${press.hold} + ` : ''}${press.button}${timesLabel(press)}`;

/** A press as an instruction, such as `Hold Select and press Right`. */
export const pressSentence = (press: Press): string =>
	`${press.hold ? `Hold ${press.hold} and press` : 'Press'} ${press.button}${timesLabel(press)}`;

export const plainText = (text: StepText): string =>
	text.map((part) => (typeof part === 'string' ? part : pressLabel(part))).join('');
