/** A piece of Strudel code the apps can load, play and export. */
export type Sketch = {
	readonly name: string;
	readonly code: string;
	/** Who wrote it, shown wherever the sketch is listed. */
	readonly author?: string;
	/** Where it came from, for example a gist URL. */
	readonly source?: string;
};

/** Build a sketch, trimming the surrounding whitespace editors tend to leave behind. */
export const sketch = (
	name: string,
	code: string,
	meta: Pick<Sketch, 'author' | 'source'> = {}
): Sketch => ({
	name: name.trim(),
	code: code.trim(),
	...meta
});
