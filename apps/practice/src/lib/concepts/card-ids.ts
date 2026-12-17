/** The id of a generated card: its deck, then the inputs it was made from, such as `gen:interval:m3:E`. */
export const generatedId = (deck: string, ...inputs: readonly (string | number)[]): string =>
	['gen', deck, ...inputs].join(':');
