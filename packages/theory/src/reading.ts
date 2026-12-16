import { parseChordSymbol, PROGRESSIONS, type ProgressionName } from './chords';
import { SCALES, type ScaleName } from './scales';

const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'];

/** Words split on spaces and hyphens, lowercase, with `♯` and `♭` as `#` and `b`. */
const words = (text: string): string[] =>
	text
		.trim()
		.toLowerCase()
		.replaceAll('♯', '#')
		.replaceAll('♭', 'b')
		.split(/[\s\-–—]+/)
		.filter(Boolean);

/** A note name from the start of `words`, such as `f#`, `Bb` or `f sharp`, and how many words it took. */
const readRoot = (list: readonly string[]): { root: number; used: number } | undefined => {
	const [first = '', second] = list;
	const accidental = second === 'sharp' ? '#' : second === 'flat' ? 'b' : '';
	const symbol = first.toUpperCase().slice(0, 1) + first.slice(1) + accidental;
	if (!/^[A-G][#b]?$/.test(symbol)) return undefined;
	return { root: parseChordSymbol(symbol).root, used: accidental ? 2 : 1 };
};

/** A progression with consecutive repeats of a chord made one, as people say it: "ii V I", not "ii V I I". */
const spoken = (degrees: readonly number[]): number[] =>
	degrees.filter((degree, index) => index === 0 || degree !== degrees[index - 1]);

/**
 * Read a progression someone typed: degrees as roman numerals or digits, in any case, such as `ii V I`, `ii-V-I` or
 * `1 5 6 4`, or the twelve-bar blues as `12 bar blues`. A key may follow, as `in G`.
 *
 * @example parseProgression('2 5 1 in Bb') // { progression: '251', key: 10 }
 */
export const parseProgression = (text: string): { progression: ProgressionName; key?: number } | undefined => {
	let list = words(text);
	let key: number | undefined;
	const at = list.indexOf('in');
	if (at !== -1) {
		const root = readRoot(list.slice(at + 1));
		if (!root || at + 1 + root.used !== list.length) return undefined;
		key = root.root;
		list = list.slice(0, at);
	}
	const said = list.join(' ');
	if (/^(12|twelve) ?bar( blues)?$|^blues progression$/.test(said)) return { progression: 'blues', key };
	const degrees = list.map((word) => (/^[1-7]$/.test(word) ? Number(word) - 1 : ROMAN.indexOf(word)));
	if (degrees.length < 2 || degrees.includes(-1)) return undefined;
	const progression = (Object.keys(PROGRESSIONS) as ProgressionName[]).find(
		(name) => spoken(PROGRESSIONS[name]).join() === degrees.join()
	);
	return progression && { progression, key };
};

/** Every name a scale answers to: its name and the one in brackets, such as "natural minor" and "aeolian". */
const scaleNames = (name: ScaleName): string[] => {
	const [main, other] = SCALES[name].name.toLowerCase().split(/\s*\(|\)/);
	return [main, ...(other ? [other] : []), ...(name === 'minor' ? ['minor'] : [])].map((each) => words(each).join(' '));
};

/**
 * Read a scale with a root, such as `D dorian`, `f# minor pentatonic` or `A aeolian`. The word "scale" may follow.
 *
 * @example parseScale('Bb major scale') // { root: 10, scale: 'major' }
 */
export const parseScale = (text: string): { root: number; scale: ScaleName } | undefined => {
	const list = words(text);
	const root = readRoot(list);
	if (!root) return undefined;
	const rest = list
		.slice(root.used)
		.filter((word, index, all) => !(word === 'scale' && index === all.length - 1))
		.join(' ');
	const scale = (Object.keys(SCALES) as ScaleName[]).find((name) => scaleNames(name).includes(rest));
	return scale && { root: root.root, scale };
};
