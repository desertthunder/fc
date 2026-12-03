export type ScalePattern = {
	/** Display name. */
	name: string;
	/** Scale steps to play, counting from 0, for a scale with `size` notes. Steps can be negative. */
	steps: (size: number) => number[];
};

export type PatternName = 'upDown1' | 'upDown2' | 'thirds' | 'sequenceDown' | 'sequenceUpThirds' | 'chordTones';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** The 1-3-5-3 phrase that the sequence patterns move around. */
const PHRASE = [0, 2, 4, 2];

const thirds = (size: number) => {
	const up = range(size).flatMap((i) => [i, i + 2]);
	const down = range(size - 1).flatMap((i) => [size - i, size - i - 2]);
	return [...up, size, ...down];
};

/** Ways to run through a scale. */
export const PATTERNS: Readonly<Record<PatternName, ScalePattern>> = {
	upDown1: { name: 'Up and down, one octave', steps: (size) => [...range(size + 1), ...range(size).reverse()] },
	upDown2: {
		name: 'Up and down, two octaves',
		steps: (size) => [...range(2 * size + 1), ...range(2 * size).reverse()]
	},
	thirds: { name: 'In thirds', steps: thirds },
	sequenceDown: {
		name: '1-3-5-3 sequence, down by step',
		steps: () => [0, -1, -2, -3].flatMap((start) => PHRASE.map((step) => step + start))
	},
	sequenceUpThirds: {
		name: '1-3-5-3 sequence, up by thirds',
		steps: () => [0, 2, 4, 6].flatMap((start) => PHRASE.map((step) => step + start))
	},
	chordTones: {
		name: 'Chord tones on the beat, passing tones between',
		steps: () => [0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1, 0]
	}
};
