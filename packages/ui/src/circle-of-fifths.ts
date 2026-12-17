import { spokenNote } from './lattice';
import { describeKey } from './staff-figure';

/** A major key on the circle of fifths, with its relative minor and its key signature. */
export type CircleKey = {
	/** The major key as written, such as "B♭". */
	major: string;
	/** Its relative minor as written, such as "Gm". */
	minor: string;
	/** How many sharps (above 0) or flats (below 0) both keys have. */
	key: number;
};

/**
 * The twelve major keys clockwise from C at the top, each a fifth above the one before. The bottom of the circle
 * writes F♯ with six sharps, which is the same key as G♭ with six flats.
 */
export const CIRCLE_KEYS: readonly CircleKey[] = [
	{ major: 'C', minor: 'Am', key: 0 },
	{ major: 'G', minor: 'Em', key: 1 },
	{ major: 'D', minor: 'Bm', key: 2 },
	{ major: 'A', minor: 'F♯m', key: 3 },
	{ major: 'E', minor: 'C♯m', key: 4 },
	{ major: 'B', minor: 'G♯m', key: 5 },
	{ major: 'F♯', minor: 'D♯m', key: 6 },
	{ major: 'D♭', minor: 'B♭m', key: -5 },
	{ major: 'A♭', minor: 'Fm', key: -4 },
	{ major: 'E♭', minor: 'Cm', key: -3 },
	{ major: 'B♭', minor: 'Gm', key: -2 },
	{ major: 'F', minor: 'Dm', key: -1 }
];

/** Where a major key sits on the circle, counted clockwise from C. -1 for a name the circle does not write. */
export const circleIndex = (major: string): number => CIRCLE_KEYS.findIndex((entry) => entry.major === major);

/** The two keys beside one on the circle, a fifth below and a fifth above, as indexes. */
export const circleNeighbors = (index: number): [number, number] => [(index + 11) % 12, (index + 1) % 12];

/** The step a key moves to with an arrow key: right and down go clockwise, left and up go back. */
export const circleStep = (index: number, arrow: string): number | undefined => {
	if (arrow === 'ArrowRight' || arrow === 'ArrowDown') return (index + 1) % 12;
	if (arrow === 'ArrowLeft' || arrow === 'ArrowUp') return (index + 11) % 12;
	if (arrow === 'Home') return 0;
	if (arrow === 'End') return 11;
	return undefined;
};

/** A major key as said, such as "B flat major". */
export const spokenMajor = (entry: CircleKey): string => `${spokenNote(entry.major)} major`;

/** A minor key as said, such as "G minor". */
export const spokenMinor = (entry: CircleKey): string => `${spokenNote(entry.minor.slice(0, -1))} minor`;

/** A key signature in short, as the inner ring writes it: "0", "3♯" or "2♭". */
export const writtenSignature = (key: number): string => (key === 0 ? '0' : `${Math.abs(key)}${key > 0 ? '♯' : '♭'}`);

/** One key as said when it has the focus, such as "D major, 2 sharps, F sharp and C sharp. Relative minor B minor." */
export const describeCircleKey = (entry: CircleKey): string =>
	`${spokenMajor(entry)}, ${describeKey(entry.key)}. Relative minor ${spokenMinor(entry)}.`;

/**
 * What the picked key is, such as "G major is picked: 1 sharp, F sharp. Its relative minor is E minor. Its closest
 * keys are C major and D major."
 */
export const describePicked = (index: number): string => {
	const entry = CIRCLE_KEYS[index];
	const [below, above] = circleNeighbors(index).map((neighbor) => spokenMajor(CIRCLE_KEYS[neighbor]));
	return (
		`${spokenMajor(entry)} is picked: ${describeKey(entry.key)}. ` +
		`Its relative minor is ${spokenMinor(entry)}. Its closest keys are ${below} and ${above}.`
	);
};

/** The circle read as text: what it holds, then the picked key, its relative minor and its closest keys. */
export const describeCircle = (picked?: number): string => {
	const head =
		'Circle of fifths: the twelve major keys a fifth apart, each with its relative minor and its sharps or flats.';
	return picked === undefined ? head : `${head} ${describePicked(picked)}`;
};
