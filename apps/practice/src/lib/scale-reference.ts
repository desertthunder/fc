import {
	degreeLabel,
	KEY_NAMES,
	parseChordSymbol,
	pitchClass,
	SCALE_GROUPS,
	type ScaleGroup,
	type ScaleName,
	type ScalePosition,
	scalePositions,
	SCALES,
	TUNINGS
} from '@fc/theory';
import type { FretDot } from '@fc/ui';
import type { ExampleFigure } from './concepts/content';

/** How each root is written on the page and in its address. */
export const ROOT_NAMES = KEY_NAMES;

/** What the page shows: a scale from a root. */
export type PickedScale = { root: number; scale: ScaleName };

/** The page opens on C major. */
const DEFAULT: PickedScale = { root: 0, scale: 'major' };

/** Every scale, in the order `@fc/theory` lists them, which keeps each group together. */
export const SCALE_ORDER = Object.keys(SCALES) as ScaleName[];

/** The scales under each group's heading, in the order the page lists them. */
export const SCALE_LIST: readonly { group: ScaleGroup; name: string; scales: ScaleName[] }[] = (
	Object.entries(SCALE_GROUPS) as [ScaleGroup, string][]
).map(([group, name]) => ({ group, name, scales: SCALE_ORDER.filter((scale) => SCALES[scale].group === group) }));

/**
 * The scales `scalePositions` draws five positions for. The rest are drawn across the neck with no positions.
 *
 * TODO: positions for the modes of harmonic and melodic minor and the symmetric scales, once they are checked.
 */
const WITH_POSITIONS: ReadonlySet<ScaleName> = new Set([
	...SCALE_LIST.filter(({ group }) => group === 'major' || group === 'pentatonic').flatMap(({ scales }) => scales),
	'harmonicMinor',
	'melodicMinor'
]);

export const hasPositions = (scale: ScaleName): boolean => WITH_POSITIONS.has(scale);

/** The address of a scale, such as `?root=F%23&scale=dorian`. */
export const scaleSearch = ({ root, scale }: PickedScale): string =>
	`?${new URLSearchParams({ root: ROOT_NAMES[root].replace('♯', '#').replace('♭', 'b'), scale })}`;

/** The scale in an address. A root or a scale it does not know opens C, or major. */
export const readScale = (params: Pick<URLSearchParams, 'get'>): PickedScale => {
	let root = DEFAULT.root;
	try {
		root = parseChordSymbol(params.get('root') ?? 'C').root;
	} catch {
		// An address someone typed wrong opens on C.
	}
	const scale = SCALE_ORDER.find((name) => name === params.get('scale')) ?? DEFAULT.scale;
	return { root, scale };
};

/** The scale's name with its root, such as "D Dorian" or "A Natural minor (Aeolian)". */
export const scaleTitle = ({ root, scale }: PickedScale): string => `${ROOT_NAMES[root]} ${SCALES[scale].name}`;

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const LETTER_PITCHES = [0, 2, 4, 5, 7, 9, 11] as const;
const ACCIDENTALS: Readonly<Record<number, string>> = { [-2]: '𝄫', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪' };

/** One note of a scale: how it is written, its degree, and its distance from the root in semitones. */
export type ScaleNote = { name: string; degree: string; interval: number; pitchClass: number };

/**
 * The scale's notes from the root up, each written on the letter its degree names: the fourth of a scale is always
 * on the fourth letter from the root, so C Altered has an F♭ and C Ultralocrian a B𝄫.
 */
export const spellScale = ({ root, scale }: PickedScale): ScaleNote[] => {
	const first = LETTERS.indexOf(ROOT_NAMES[root][0] as (typeof LETTERS)[number]);
	return SCALES[scale].intervals.map((interval) => {
		const degree = degreeLabel(scale, interval);
		const number = Number(/\d+$/.exec(degree)?.[0] ?? 1);
		const letter = (first + number - 1) % 7;
		const pc = pitchClass(root + interval);
		const shift = pitchClass(pc - LETTER_PITCHES[letter]);
		const name = LETTERS[letter] + (ACCIDENTALS[shift > 6 ? shift - 12 : shift] ?? '');
		return { name, degree, interval, pitchClass: pc };
	});
};

/** What each scale is, in one line. */
const ABOUT: Readonly<Record<ScaleName, string>> = {
	major: 'Whole, whole, half, whole, whole, whole, half: the scale most melodies and chords are built from.',
	minor: 'The major scale with a lowered third, sixth and seventh: the usual minor scale.',
	dorian: 'A minor scale with a raised sixth.',
	phrygian: 'A minor scale with a lowered second.',
	lydian: 'A major scale with a raised fourth.',
	mixolydian: 'A major scale with a lowered seventh, which fits a dominant seventh chord.',
	locrian: 'A minor scale with a lowered second and fifth, built on a diminished triad.',
	majorPentatonic: 'The major scale without its fourth and seventh: five notes and no half steps.',
	minorPentatonic: 'Natural minor without its second and sixth: five notes and no half steps.',
	blues: 'The minor pentatonic with the lowered fifth added.',
	harmonicMinor: 'Natural minor with a raised seventh, so the chord on the fifth is major.',
	locrianNatural6: 'Locrian with a raised sixth.',
	ionianSharp5: 'The major scale with a raised fifth.',
	dorianSharp4: 'Dorian with a raised fourth.',
	phrygianDominant: 'Phrygian with a major third, heard in flamenco and in Middle Eastern music.',
	lydianSharp2: 'Lydian with a raised second.',
	ultralocrian: 'Altered with a double-flat seventh, which sounds as a diminished seventh.',
	melodicMinor: 'Natural minor with a raised sixth and seventh, the same going up and coming down.',
	dorianFlat2: 'Dorian with a lowered second.',
	lydianAugmented: 'Lydian with a raised fifth.',
	lydianDominant: 'Lydian with a lowered seventh, or Mixolydian with a raised fourth.',
	mixolydianFlat6: 'Mixolydian with a lowered sixth.',
	locrianNatural2: 'Locrian with a natural second, played over a half-diminished chord.',
	altered: 'A dominant scale with every tension moved: ♭9, ♯9, ♯11 and ♭13.',
	wholeTone: 'Six notes a whole step apart, so every triad in it is augmented.',
	halfWholeDiminished: 'Half step, whole step, over and over: fits a dominant seventh with ♭9 and ♯9.',
	wholeHalfDiminished: 'Whole step, half step, over and over: fits a diminished seventh chord.',
	chromatic: 'All twelve notes, a half step apart.',
	harmonicMajor: 'The major scale with a lowered sixth.',
	doubleHarmonic: 'The major scale with a lowered second and sixth, which leaves two gaps of a step and a half.',
	hungarianMinor: 'Harmonic minor with a raised fourth, which leaves two gaps of a step and a half.'
};

/** The scale whose modes each group holds, by the name the page writes after a root. */
const PARENTS: Partial<Record<ScaleGroup, { scale: ScaleName; name: string }>> = {
	major: { scale: 'major', name: 'major' },
	harmonicMinor: { scale: 'harmonicMinor', name: 'harmonic minor' },
	melodicMinor: { scale: 'melodicMinor', name: 'melodic minor' }
};

/**
 * The scale in one line. A mode also says which scale it shares its notes with, such as "The notes of C major,
 * started from D."
 */
export const describeScale = ({ root, scale }: PickedScale): string => {
	const about = ABOUT[scale];
	const parent = PARENTS[SCALES[scale].group];
	if (!parent || parent.scale === scale) return about;
	const intervals = SCALES[parent.scale].intervals;
	const own = SCALES[scale].intervals.join();
	const step = intervals.findIndex(
		(start) =>
			intervals
				.map((i) => pitchClass(i - start))
				.toSorted((a, b) => a - b)
				.join() === own
	);
	if (step === -1) return about;
	const from = pitchClass(root - intervals[step]);
	return `${about} The notes of ${ROOT_NAMES[from]} ${parent.name}, started from ${ROOT_NAMES[root]}.`;
};

/** The highest fret the neck draws when no position needs more. */
export const NECK_FRETS = 15;

/** The five positions of a scale, or none for a scale that has no positions yet. */
export const positionsOf = ({ root, scale }: PickedScale): ScalePosition[] =>
	hasPositions(scale) ? scalePositions(TUNINGS.guitar, root, scale) : [];

/** The highest fret the neck draws: 15, or further when a position climbs past it. */
export const neckEnd = (positions: readonly ScalePosition[]): number =>
	Math.max(NECK_FRETS, ...positions.map((position) => position.highest));

/**
 * Every note of the scale on the neck up to fret `to`. With a position picked, its notes carry their names and the
 * rest fade; with none, every note is named.
 */
export const scaleDots = (picked: PickedScale, to: number, position?: ScalePosition): FretDot[] => {
	const notes = spellScale(picked);
	const inPosition = new Set(position?.places.map((place) => `${place.string}:${place.fret}`));
	return TUNINGS.guitar.strings.flatMap((open, string) =>
		Array.from({ length: to + 1 }, (_, fret) => fret).flatMap((fret): FretDot[] => {
			const note = notes.find((each) => each.pitchClass === pitchClass(open + fret));
			if (!note) return [];
			if (position && !inPosition.has(`${string}:${fret}`)) return [{ string, fret, role: 'quiet' }];
			return [{ string, fret, role: note.interval === 0 ? 'root' : 'scale', label: note.name }];
		})
	);
};

/** Where the keyboard starts: middle C. It draws two octaves, so every root has a whole octave above it. */
export const KEYS_FROM = 60;
export const KEYS_TO = 83;

/** The scale's notes on the keyboard, from its root up one octave. */
export const keyNotes = (picked: PickedScale): { midi: number; note: ScaleNote }[] => {
	const notes = spellScale(picked);
	const base = KEYS_FROM + picked.root;
	return [...notes.map((note) => ({ midi: base + note.interval, note })), { midi: base + 12, note: notes[0] }];
};

/** The tempo the scale plays at, in eighth notes. */
const BPM = 100;

/** The scale from its root up an octave and back down, one eighth note each, the top note once. */
export const upAndDown = (picked: PickedScale): ExampleFigure => {
	const up = keyNotes(picked).map(({ midi }) => midi);
	const notes = [...up, ...up.slice(0, -1).toReversed()];
	return {
		kind: 'example',
		title: `${scaleTitle(picked)}, up and down`,
		detail: 'Up one octave and back down',
		bpm: BPM,
		steps: notes.map((midi, i) => ({ beats: i === notes.length - 1 ? 1 : 0.5, notes: [midi] }))
	};
};
