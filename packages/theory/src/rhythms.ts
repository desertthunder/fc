/** What kind of exercise a rhythm is. Rudiment families follow the Percussive Arts Society's four groups. */
export type RhythmFamily = 'pattern' | 'warmup' | 'roll' | 'diddle' | 'flam' | 'drag' | 'polyrhythm';

/** A time signature a rhythm can be in. */
export type Meter = '4/4' | '3/4' | '5/4' | '6/8' | '7/8';

/**
 * How each meter is counted. `beats` are the counted beats of a bar: quarter notes in x/4 and eighth notes in x/8.
 * `groups` are how the beats bunch when a rhythm does not say: 6/8 is felt as two groups of three.
 */
export const METERS: Readonly<Record<Meter, { beats: number; eighths: boolean; groups: readonly number[] }>> = {
	'4/4': { beats: 4, eighths: false, groups: [4] },
	'3/4': { beats: 3, eighths: false, groups: [3] },
	'5/4': { beats: 5, eighths: false, groups: [3, 2] },
	'6/8': { beats: 6, eighths: true, groups: [3, 3] },
	'7/8': { beats: 7, eighths: true, groups: [2, 2, 3] }
};

export type Rhythm = {
	/** Display name. Rudiments use the Percussive Arts Society's names. */
	name: string;
	family: RhythmFamily;
	/** Number in the PAS International Drum Rudiments, 1 to 40, for rudiments. */
	pas?: number;
	/**
	 * One step per character: `x` is a hit, `.` is a rest. Usually one bar; a pattern that takes two bars is twice
	 * as long.
	 */
	pattern: string;
	/** Defaults to 4/4. */
	meter?: Meter;
	/**
	 * Steps in each counted beat: 4 for sixteenths and 3 for triplets in x/4, 1 for the eighths themselves in x/8.
	 * Defaults to 4 in x/4 and 1 in x/8.
	 */
	split?: number;
	/** Counted beats in each group, adding up to a bar, such as `[2, 2, 3]` in 7/8. Defaults to the meter's. */
	groups?: readonly number[];
	/** Which hand plays each step, `R` or `L`, with `.` on rests. Without it the hands alternate. */
	sticking?: string;
	/**
	 * The left hand's own pattern, played at the same time as `pattern`, which is then the right hand's. A polyrhythm
	 * gives each hand an even division of the bar.
	 */
	left?: string;
	/** `>` on each accented step, `.` elsewhere. */
	accents?: string;
	/** Grace notes played just before a step by the other hand: `f` for a flam (one), `d` for a drag (two). */
	grace?: string;
};

export type RhythmName =
	| 'quarters'
	| 'eighths'
	| 'offbeats'
	| 'tresillo'
	| 'strum'
	| 'clave'
	| 'push'
	| 'halfQuarters'
	| 'quarterEighths'
	| 'dottedQuarter'
	| 'offbeatAccents'
	| 'anticipation'
	| 'eightOnAHand'
	| 'doubleBeat'
	| 'accentTap'
	| 'singles'
	| 'doubles'
	| 'fiveStroke'
	| 'paradiddle'
	| 'doubleParadiddle'
	| 'paradiddleDiddle'
	| 'flam'
	| 'flamAccent'
	| 'flamTap'
	| 'drag'
	| 'singleDragTap'
	| 'waltz'
	| 'threeFourEighths'
	| 'sixEight'
	| 'sixEightLongShort'
	| 'fiveFour'
	| 'sevenEight'
	| 'sevenEightThreeTwoTwo'
	| 'eighthTriplets'
	| 'quarterTriplets'
	| 'tripletsInTwos'
	| 'shuffle'
	| 'swingRide'
	| 'threeAgainstTwo'
	| 'twoAgainstThree'
	| 'fourAgainstThree';

const SIXTEENTHS = 'xxxxxxxxxxxxxxxx';
const TRIPLETS = 'xxxxxxxxxxxx';
const QUARTERS = 'x...x...x...x...';
const ON_THE_BEAT = '>...>...>...>...';

/**
 * Rhythm patterns, warm-ups and rudiments.
 *
 * Rudiment names and numbers are from the PAS International Drum Rudiments: https://pas.org/resources/rudiments
 * Stickings start with the right hand. Rolls are written at sixteenth-note speed so they fit the grid.
 */
export const RHYTHMS: Readonly<Record<RhythmName, Rhythm>> = {
	quarters: { name: 'Quarter notes', family: 'pattern', pattern: QUARTERS },
	eighths: { name: 'Eighth notes', family: 'pattern', pattern: 'x.x.x.x.x.x.x.x.' },
	offbeats: { name: 'Offbeat eighths', family: 'pattern', pattern: '..x...x...x...x.' },
	tresillo: { name: 'Tresillo, 3-3-2', family: 'pattern', pattern: 'x..x..x.x..x..x.' },
	strum: { name: 'Strum: down, down up, up down up', family: 'pattern', pattern: 'x...x.x...x.x.x.' },
	clave: { name: 'Son clave, 3-2', family: 'pattern', pattern: 'x..x..x...x.x...' },
	push: { name: 'Sixteenth pushes', family: 'pattern', pattern: 'x..x.x..x.x.x.x.' },
	halfQuarters: { name: 'Half and quarter notes', family: 'pattern', pattern: 'x.......x...x...' },
	quarterEighths: { name: 'Quarters, eighths and a rest', family: 'pattern', pattern: 'x...x.x.....x.x.' },
	dottedQuarter: { name: 'Dotted quarter and eighth', family: 'pattern', pattern: 'x.....x.x.....x.' },
	offbeatAccents: {
		name: 'Accents on the ands',
		family: 'pattern',
		pattern: 'x.x.x.x.x.x.x.x.',
		accents: '..>...>...>...>.'
	},
	anticipation: {
		name: 'Anticipating beat 3',
		family: 'pattern',
		pattern: 'x...x.x.....x...',
		accents: '......>.........'
	},

	eightOnAHand: { name: 'Eight on a hand', family: 'warmup', pattern: SIXTEENTHS, sticking: 'RRRRRRRRLLLLLLLL' },
	doubleBeat: {
		name: 'Double beat',
		family: 'warmup',
		pattern: 'xx..xx..xx..xx..xx..xx..xx..xx..',
		sticking: 'RR..RR..RR..RR..LL..LL..LL..LL..'
	},
	accentTap: {
		name: 'Accent tap',
		family: 'warmup',
		pattern: SIXTEENTHS,
		sticking: 'RRRRRRRRLLLLLLLL',
		accents: ON_THE_BEAT
	},

	singles: { name: 'Single stroke roll', family: 'roll', pas: 1, pattern: SIXTEENTHS, sticking: 'RLRLRLRLRLRLRLRL' },
	doubles: {
		name: 'Double stroke open roll',
		family: 'roll',
		pas: 6,
		pattern: SIXTEENTHS,
		sticking: 'RRLLRRLLRRLLRRLL'
	},
	fiveStroke: {
		name: 'Five stroke roll',
		family: 'roll',
		pas: 7,
		pattern: 'xxxxx...xxxxx...',
		sticking: 'RRLLR...LLRRL...',
		accents: '....>.......>...'
	},

	paradiddle: {
		name: 'Single paradiddle',
		family: 'diddle',
		pas: 16,
		pattern: SIXTEENTHS,
		sticking: 'RLRRLRLLRLRRLRLL',
		accents: ON_THE_BEAT
	},
	doubleParadiddle: {
		name: 'Double paradiddle',
		family: 'diddle',
		pas: 17,
		pattern: TRIPLETS,
		split: 3,
		sticking: 'RLRLRRLRLRLL',
		accents: '>.....>.....'
	},
	paradiddleDiddle: {
		name: 'Single paradiddle-diddle',
		family: 'diddle',
		pas: 19,
		pattern: TRIPLETS,
		split: 3,
		sticking: 'RLRRLLRLRRLL',
		accents: '>.....>.....'
	},

	flam: {
		name: 'Flam',
		family: 'flam',
		pas: 20,
		pattern: QUARTERS,
		sticking: 'R...L...R...L...',
		grace: 'f...f...f...f...'
	},
	flamAccent: {
		name: 'Flam accent',
		family: 'flam',
		pas: 21,
		pattern: TRIPLETS,
		split: 3,
		sticking: 'RLRLRLRLRLRL',
		accents: '>..>..>..>..',
		grace: 'f..f..f..f..'
	},
	flamTap: {
		name: 'Flam tap',
		family: 'flam',
		pas: 22,
		pattern: SIXTEENTHS,
		sticking: 'RRLLRRLLRRLLRRLL',
		accents: '>.>.>.>.>.>.>.>.',
		grace: 'f.f.f.f.f.f.f.f.'
	},

	drag: {
		name: 'Drag',
		family: 'drag',
		pas: 31,
		pattern: QUARTERS,
		sticking: 'R...L...R...L...',
		grace: 'd...d...d...d...'
	},
	singleDragTap: {
		name: 'Single drag tap',
		family: 'drag',
		pas: 32,
		pattern: 'x.x.x.x.x.x.x.x.',
		sticking: 'R.L.L.R.R.L.L.R.',
		accents: '..>...>...>...>.',
		grace: 'd...d...d...d...'
	},

	waltz: { name: 'Waltz, 3/4', family: 'pattern', meter: '3/4', split: 2, pattern: 'x.x.x.', accents: '>.....' },
	threeFourEighths: {
		name: 'Eighth notes in 3/4',
		family: 'pattern',
		meter: '3/4',
		split: 2,
		pattern: 'xxxxxx',
		accents: '>.....'
	},
	sixEight: { name: 'Eighth notes in 6/8', family: 'pattern', meter: '6/8', pattern: 'xxxxxx', accents: '>..>..' },
	sixEightLongShort: {
		name: 'Long short in 6/8',
		family: 'pattern',
		meter: '6/8',
		pattern: 'x.xx.x',
		accents: '>..>..'
	},
	fiveFour: {
		name: '5/4, 3+2',
		family: 'pattern',
		meter: '5/4',
		split: 2,
		pattern: 'x.x.x.x.x.',
		accents: '>.....>...'
	},
	sevenEight: { name: '7/8, 2+2+3', family: 'pattern', meter: '7/8', pattern: 'xxxxxxx', accents: '>.>.>..' },
	sevenEightThreeTwoTwo: {
		name: '7/8, 3+2+2',
		family: 'pattern',
		meter: '7/8',
		groups: [3, 2, 2],
		pattern: 'xxxxxxx',
		accents: '>..>.>.'
	},

	eighthTriplets: {
		name: 'Eighth-note triplets',
		family: 'pattern',
		split: 3,
		pattern: TRIPLETS,
		accents: '>..>..>..>..'
	},
	quarterTriplets: {
		name: 'Quarter-note triplets',
		family: 'pattern',
		split: 3,
		pattern: 'x.x.x.x.x.x.',
		accents: '>.....>.....'
	},
	tripletsInTwos: {
		name: 'Triplets accented in twos',
		family: 'pattern',
		split: 3,
		pattern: TRIPLETS,
		accents: '>.>.>.>.>.>.'
	},
	shuffle: { name: 'Shuffle, long short', family: 'pattern', split: 3, pattern: 'x.xx.xx.xx.x' },
	swingRide: {
		name: 'Swing ride pattern',
		family: 'pattern',
		split: 3,
		pattern: 'x..x.xx..x.x',
		accents: '...>.....>..'
	},

	threeAgainstTwo: {
		name: '3 against 2',
		family: 'polyrhythm',
		split: 3,
		pattern: 'x...x...x...',
		left: 'x.....x.....'
	},
	twoAgainstThree: {
		name: '3 against 2, hands swapped',
		family: 'polyrhythm',
		split: 3,
		pattern: 'x.....x.....',
		left: 'x...x...x...'
	},
	fourAgainstThree: {
		name: '4 against 3',
		family: 'polyrhythm',
		split: 3,
		pattern: 'x..x..x..x..',
		left: 'x...x...x...'
	}
};

/** A rhythm's meter, its steps in each counted beat and in a bar, and how its beats group. */
export const rhythmMeter = (
	rhythm: Rhythm
): { meter: Meter; beats: number; split: number; stepsPerBar: number; groups: readonly number[] } => {
	const meter = rhythm.meter ?? '4/4';
	const { beats, eighths, groups } = METERS[meter];
	const split = rhythm.split ?? (eighths ? 1 : 4);
	return { meter, beats, split, stepsPerBar: beats * split, groups: rhythm.groups ?? groups };
};

/**
 * Steps of a pattern that are hits, counting from 0.
 *
 * @example hitSteps('x...x...x...x...') // [0, 4, 8, 12]
 */
export const hitSteps = (pattern: string): number[] => [...pattern].flatMap((step, i) => (step === 'x' ? [i] : []));

/** Whether a sixteenth-note pattern has hits on the odd sixteenths, between the eighth notes. */
export const usesSixteenths = (pattern: string): boolean => hitSteps(pattern).some((step) => step % 2 === 1);

/** The hand that plays the grace notes before a stroke: always the other one. */
export const otherHand = (hand: 'R' | 'L'): 'R' | 'L' => (hand === 'R' ? 'L' : 'R');

/** One step of a rhythm, with everything known about it. */
export type RhythmStep = {
	/** Position in the pattern, from 0. Patterns longer than a bar keep counting. */
	index: number;
	hit: boolean;
	/** The hand, when the rhythm has a written sticking. */
	hand?: 'R' | 'L';
	accent: boolean;
	/** `flam` is one grace note before the stroke, `drag` is two. */
	grace?: 'flam' | 'drag';
};

/**
 * A rhythm as a list of steps, one per character of its pattern.
 *
 * @example rhythmSteps(RHYTHMS.flam)[0] // { index: 0, hit: true, hand: 'R', accent: false, grace: 'flam' }
 */
export const rhythmSteps = (rhythm: Rhythm): RhythmStep[] =>
	[...rhythm.pattern].map((character, index) => {
		const hand = rhythm.sticking?.[index];
		const grace = rhythm.grace?.[index];
		return {
			index,
			hit: character === 'x',
			...(hand === 'R' || hand === 'L' ? { hand } : {}),
			accent: rhythm.accents?.[index] === '>',
			...(grace === 'f' ? { grace: 'flam' as const } : grace === 'd' ? { grace: 'drag' as const } : {})
		};
	});
