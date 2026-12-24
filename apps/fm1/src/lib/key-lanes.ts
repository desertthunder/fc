import { KEY_COUNT } from './note-map';

/** Letters from F, the FM-1's lowest key. The black key above a letter is its sharp. */
const LETTERS = ['F', 'F', 'G', 'G', 'A', 'A', 'B', 'C', 'C', 'D', 'D', 'E'];

export type KeyLane = {
	/** From 0 at the lowest. */
	readonly key: number;
	readonly letter: string;
	readonly isBlack: boolean;
	/** Where the middle of the key is, in widths of a white key from the left. */
	readonly position: number;
};

/** Each key and its place across the keyboard, from the lowest. */
export const KEY_LANES: readonly KeyLane[] = Array.from({ length: KEY_COUNT }, (_, key) => key).map((key) => {
	const letterOf = (index: number) => LETTERS[index % 12];
	const isBlack = key > 0 && letterOf(key) === letterOf(key - 1);
	const whitesBelow = Array.from({ length: key }, (_, below) => below).filter(
		(below) => below === 0 || letterOf(below) !== letterOf(below - 1)
	).length;
	return { key, letter: letterOf(key), isBlack, position: isBlack ? whitesBelow : whitesBelow + 0.5 };
});

export const WHITE_KEY_COUNT = KEY_LANES.filter(({ isBlack }) => !isBlack).length;

/** A key's name as it is written, such as F♯. */
export const writtenKey = (key: number): string => {
	const { letter, isBlack } = KEY_LANES[key];
	return isBlack ? `${letter}♯` : letter;
};
