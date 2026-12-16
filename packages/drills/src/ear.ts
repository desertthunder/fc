import {
	type Chord,
	chordIntervals,
	chordSymbol,
	diatonicChord,
	KEY_NAMES,
	noteNames,
	type NoteNames,
	pitchClass,
	romanNumeral,
	SCALES,
	voiceProgression
} from '@fc/theory';
import type { CadenceName, EarChordQuality, EarDrillSettings, IntervalDirection } from './drill';

/** How many questions an ear drill asks. */
export const EAR_QUESTIONS = 10;
/** The most answers an ear drill can offer. */
export const EAR_MAX_ANSWERS = 7;
/** The fewest: with one, the same question would come twice in a row. */
export const EAR_MIN_ANSWERS = 2;

/** Notes to sound together, in seconds from the start of the question. */
export type EarSound = {
	time: number;
	duration: number;
	/** MIDI notes, lowest first. */
	midi: number[];
};

/** One answer button of an ear drill. */
export type EarChoice = {
	/** What a question's `answer` and `checkEarAnswer` call it, such as `7`, `m7` or `plagal`. */
	id: string;
	/** The button's words, such as `Perfect fifth`, `Minor seventh` or `Plagal`. */
	label: string;
};

export type EarQuestion = {
	/** The id of the right choice. */
	answer: string;
	/** Pitch class of the question's key, or of its first root when it has no key. */
	root: number;
	/** What to play, in order. */
	sounds: EarSound[];
	/** What it was, said after "It was", such as `a perfect fifth`. */
	name: string;
	/** What was played, such as `G up to D`. */
	detail: string;
};

export type EarDrill = {
	settings: EarDrillSettings;
	/** One per answer, in the order the settings list them. */
	choices: EarChoice[];
	questions: EarQuestion[];
};

export type EarResult = {
	right: boolean;
	/** Such as "Right. It was a perfect fifth: G up to D." or "It was a perfect fifth: G up to D." */
	text: string;
};

/** Interval names by semitones, 1 to 12, as an ear drill says them. */
const INTERVALS: Readonly<Record<number, string>> = {
	1: 'Minor second',
	2: 'Major second',
	3: 'Minor third',
	4: 'Major third',
	5: 'Perfect fourth',
	6: 'Tritone',
	7: 'Perfect fifth',
	8: 'Minor sixth',
	9: 'Major sixth',
	10: 'Minor seventh',
	11: 'Major seventh',
	12: 'Octave'
};

const CHORD_TYPES: Readonly<Record<EarChordQuality, string>> = {
	'': 'Major',
	m: 'Minor',
	dim: 'Diminished',
	aug: 'Augmented',
	sus2: 'Sus2',
	sus4: 'Sus4',
	maj7: 'Major seventh',
	'7': 'Dominant seventh',
	m7: 'Minor seventh',
	m7b5: 'Half-diminished seventh',
	dim7: 'Diminished seventh'
};

/** The two chords of each cadence, as scale degrees of a major key from 0. */
const CADENCES: Readonly<Record<CadenceName, readonly [number, number]>> = {
	authentic: [4, 0],
	plagal: [3, 0],
	half: [3, 4],
	deceptive: [4, 5]
};

const CADENCE_NAMES: Readonly<Record<CadenceName, string>> = {
	authentic: 'Authentic',
	plagal: 'Plagal',
	half: 'Half',
	deceptive: 'Deceptive'
};

const MAJOR = SCALES.major.intervals;

/** Seconds from one note of a melodic interval or one chord of a run to the next. */
const STEP = 1;
/** How long a note or chord rings, a little short of the next so they do not blur. */
const RING = 0.9;
/** How long the last sound of a question rings. */
const LAST = 1.6;
/** Seconds from one note of a scale to the next. */
const SCALE_STEP = 0.4;
/** The pause between the chords that set a key and the note a degree question asks about. */
const PAUSE = 0.5;

/** The lowest MIDI note each kind starts from, so every root sits in the same octave and nothing goes too high. */
const INTERVAL_LOW = 55;
const CHORD_LOW = 52;
const SCALE_LOW = 55;
const BASS_LOW = 36;
const DEGREE_LOW = 54;

/** The note of a pitch class in the octave starting at `low`. */
const inOctave = (pc: number, low: number) => low + pitchClass(pc - low);

const withArticle = (words: string) => (/^[aeiou]/i.test(words) ? 'an ' : 'a ') + words.toLowerCase();

/** "A, C and E". */
const listed = (names: readonly string[]) =>
	names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

const majorNames = (root: number): NoteNames => noteNames(root, MAJOR);

/** Each chord with a bass note, one a step, the last ringing longer. */
const chordRun = (chords: readonly Chord[], start = 0): EarSound[] =>
	voiceProgression(chords).map((notes, i) => ({
		time: start + i * STEP,
		duration: i === chords.length - 1 ? LAST : RING,
		midi: [inOctave(chords[i].root, BASS_LOW), ...notes]
	}));

const fail = (message: string): never => {
	throw new RangeError(message);
};

/** Throw unless every answer is one the kind knows, none twice, and there are two to seven. */
const checkAnswers = (settings: EarDrillSettings) => {
	const answers: readonly (string | number)[] = settings.answers;
	if (answers.length < EAR_MIN_ANSWERS || answers.length > EAR_MAX_ANSWERS) {
		fail(`An ear drill has ${EAR_MIN_ANSWERS} to ${EAR_MAX_ANSWERS} answers, and this one has ${answers.length}`);
	}
	if (new Set(answers).size !== answers.length) fail(`An ear drill lists an answer twice: ${answers.join(', ')}`);
	const known = (answer: string | number): boolean => {
		switch (settings.kind) {
			case 'interval':
				return typeof answer === 'number' && Object.hasOwn(INTERVALS, answer);
			case 'chord':
				return typeof answer === 'string' && Object.hasOwn(CHORD_TYPES, answer);
			case 'degree':
			case 'chordInKey':
				return Number.isInteger(answer) && Number(answer) >= 1 && Number(answer) <= 7;
			case 'scale':
				return typeof answer === 'string' && Object.hasOwn(SCALES, answer);
			case 'cadence':
				return typeof answer === 'string' && Object.hasOwn(CADENCES, answer);
		}
	};
	for (const answer of answers) {
		if (!known(answer)) fail(`An ear drill of kind ${settings.kind} cannot ask for ${JSON.stringify(answer)}`);
	}
};

const choiceLabel = (settings: EarDrillSettings, answer: string | number): string => {
	switch (settings.kind) {
		case 'interval':
			return INTERVALS[Number(answer)];
		case 'chord':
			return CHORD_TYPES[answer as EarChordQuality];
		case 'degree':
			return String(answer);
		case 'chordInKey':
			return romanNumeral(diatonicChord(0, 'major', Number(answer) - 1), 'major');
		case 'scale':
			return SCALES[answer as keyof typeof SCALES].name;
		case 'cadence':
			return CADENCE_NAMES[answer as CadenceName];
	}
};

/**
 * The answer buttons of an ear drill, in the order its settings list them.
 *
 * @example earChoices({ type: 'ear', kind: 'chordInKey', answers: [1, 4, 5] }).map((c) => c.label) // ['I', 'IV', 'V']
 */
export const earChoices = (settings: EarDrillSettings): EarChoice[] =>
	settings.answers.map((answer) => ({ id: String(answer), label: choiceLabel(settings, answer) }));

const intervalQuestion = (semitones: number, root: number, direction: IntervalDirection) => {
	const low = inOctave(root, INTERVAL_LOW);
	const high = low + semitones;
	const names = majorNames(root);
	const [lowName, highName] = [names[pitchClass(low)], names[pitchClass(high)]];
	const sounds: EarSound[] =
		direction === 'together'
			? [{ time: 0, duration: LAST, midi: [low, high] }]
			: (direction === 'up' ? [low, high] : [high, low]).map((note, i) => ({
					time: i * STEP,
					duration: i === 0 ? RING : LAST,
					midi: [note]
				}));
	const detail =
		direction === 'up'
			? `${lowName} up to ${highName}`
			: direction === 'down'
				? `${highName} down to ${lowName}`
				: `${lowName} and ${highName} together`;
	return { sounds, name: withArticle(INTERVALS[semitones]), detail };
};

const chordQuestion = (quality: EarChordQuality, root: number) => {
	const low = inOctave(root, CHORD_LOW);
	const intervals = chordIntervals(quality);
	const names = majorNames(root);
	return {
		sounds: [{ time: 0, duration: LAST, midi: intervals.map((interval) => low + interval) }],
		name: `${withArticle(CHORD_TYPES[quality])} chord`,
		detail: listed(intervals.map((interval) => names[pitchClass(root + interval)]))
	};
};

/** I, IV, V, I, a pause, then the note of the degree above the key's root. */
const degreeQuestion = (degree: number, key: number) => {
	const cadence = chordRun([0, 3, 4, 0].map((step) => diatonicChord(key, 'major', step)));
	const tonic = inOctave(key, DEGREE_LOW);
	const note = tonic + MAJOR[degree - 1];
	return {
		sounds: [...cadence, { time: cadence.length * STEP + PAUSE, duration: LAST, midi: [note] }],
		name: `degree ${degree}`,
		detail: `${majorNames(key)[pitchClass(note)]} in ${KEY_NAMES[key]} major`
	};
};

const chordInKeyQuestion = (degree: number, key: number) => {
	const chord = diatonicChord(key, 'major', degree - 1);
	const numeral = romanNumeral(chord, 'major');
	return {
		sounds: chordRun([diatonicChord(key, 'major', 0), chord]),
		name: numeral,
		detail: `${chordSymbol(chord, majorNames(key))} in ${KEY_NAMES[key]} major`
	};
};

/** Up an octave and back down, one note at a time. */
const scaleQuestion = (scale: keyof typeof SCALES, root: number) => {
	const low = inOctave(root, SCALE_LOW);
	const up = [...SCALES[scale].intervals, 12].map((interval) => low + interval);
	const notes = [...up, ...up.slice(0, -1).reverse()];
	const name = majorNames(root)[pitchClass(root)];
	return {
		sounds: notes.map((note, i) => ({
			time: i * SCALE_STEP,
			duration: i === notes.length - 1 ? LAST : SCALE_STEP,
			midi: [note]
		})),
		name: SCALES[scale].name,
		detail: `${name} up to ${name} and back down`
	};
};

/** The I chord, then the cadence's two chords. */
const cadenceQuestion = (cadence: CadenceName, key: number) => {
	const steps = CADENCES[cadence];
	const chords = [0, ...steps].map((step) => diatonicChord(key, 'major', step));
	const numerals = chords.slice(1).map((chord) => romanNumeral(chord, 'major'));
	return {
		sounds: chordRun(chords),
		name: `${withArticle(CADENCE_NAMES[cadence])} cadence`,
		detail: `${numerals.join(' to ')} in ${KEY_NAMES[key]} major`
	};
};

const question = (settings: EarDrillSettings, answer: string | number, root: number): EarQuestion => {
	const asked =
		settings.kind === 'interval'
			? intervalQuestion(Number(answer), root, settings.direction)
			: settings.kind === 'chord'
				? chordQuestion(answer as EarChordQuality, root)
				: settings.kind === 'degree'
					? degreeQuestion(Number(answer), root)
					: settings.kind === 'chordInKey'
						? chordInKeyQuestion(Number(answer), root)
						: settings.kind === 'scale'
							? scaleQuestion(answer as keyof typeof SCALES, root)
							: cadenceQuestion(answer as CadenceName, root);
	return { answer: String(answer), root, ...asked };
};

/** A whole number from 0 up to `count`, never `not`. */
const drawOther = (count: number, not: number | undefined, random: () => number) => {
	const others = not === undefined ? count : count - 1;
	const drawn = Math.min(Math.floor(random() * others), others - 1);
	return not !== undefined && drawn >= not ? drawn + 1 : drawn;
};

/**
 * A repeatable stand-in for `Math.random`, for tests and anything that must ask the same questions again.
 *
 * @example seededRandom(1)() // the same number every time
 */
export const seededRandom = (seed: number): (() => number) => {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
	};
};

/**
 * Draw an ear drill's ten questions.
 *
 * Each question is one of the answers, drawn at random but never the one just asked, in a key or from a root other
 * than the last one's. Degree, chord in a key and cadence questions are in major keys.
 *
 * @param random Returns a number from 0 up to 1. Pass `seededRandom(n)` for the same questions every time.
 * @throws When the settings list fewer than two answers, more than seven, one twice, or one the kind does not know.
 */
export const buildEarDrill = (settings: EarDrillSettings, random: () => number = Math.random): EarDrill => {
	checkAnswers(settings);
	const answers: readonly (string | number)[] = settings.answers;
	const questions: EarQuestion[] = [];
	let lastAnswer: number | undefined;
	let lastRoot: number | undefined;
	for (let i = 0; i < EAR_QUESTIONS; i++) {
		lastAnswer = drawOther(answers.length, lastAnswer, random);
		lastRoot = drawOther(12, lastRoot, random);
		questions.push(question(settings, answers[lastAnswer], lastRoot));
	}
	return { settings, choices: earChoices(settings), questions };
};

/**
 * Whether an answer is right, and the words for the result.
 *
 * @param answer The id of the chosen button.
 * @example checkEarAnswer(fifth, '5').text // 'It was a perfect fifth: G up to D.'
 */
export const checkEarAnswer = (question: EarQuestion, answer: string): EarResult => {
	const right = answer === question.answer;
	const it = `It was ${question.name}: ${question.detail}.`;
	return { right, text: right ? `Right. ${it}` : it };
};

/** The questions right out of ten, as 0 to 1. A question not answered counts as wrong. */
export const earScore = (results: readonly Pick<EarResult, 'right'>[]): number =>
	results.filter((result) => result.right).length / EAR_QUESTIONS;
