import {
	CHORD_ORDERS,
	chordIntervals,
	chordShape,
	chordSymbol,
	degreeLabel,
	diatonicChord,
	NOTE_NAMES_FLAT,
	NOTE_NAMES_SHARP,
	noteNames,
	parentIntervals,
	parseChordSymbol,
	PATTERNS,
	pitchClass,
	PROGRESSIONS,
	RHYTHMS,
	rhythmSteps,
	romanNumeral,
	SCALES,
	shapeNotes,
	stepToSemitones,
	TUNINGS,
	usesSixteenths,
	voiceChord
} from '@fc/theory';
import type {
	ChordChangesDrillSettings,
	ChordDrillSettings,
	Drill,
	DrillEvent,
	DrillSettings,
	FootName,
	ProgressionDrillSettings,
	RhythmDrillSettings,
	ScaleDrillSettings,
	StrumStep
} from './drill';
import { STRUM_PATTERNS, STRUM_STEPS, type StrumPatternName } from './strum';

const BEATS_PER_BAR = 4;
/** MIDI note of the C that scale drills on keys start from. */
const KEYS_BASE = 48;
/** How many bars a rhythm drill repeats its pattern for. */
const RHYTHM_BARS = 4;
/** How many times a progression drill plays its four bars. */
const PROGRESSION_REPEATS = 2;

const FOOT_STEPS: Readonly<Record<FootName, readonly number[]>> = {
	all: [0, 4, 8, 12],
	oneAndThree: [0, 8],
	twoAndFour: [4, 12],
	none: []
};

const scaleEvents = (settings: ScaleDrillSettings): DrillEvent[] => {
	const { key, scale } = settings;
	const noteLength = settings.noteLength ?? 1;
	const size = SCALES[scale].intervals.length;
	const names = noteNames(key, parentIntervals(scale));
	let steps = PATTERNS[settings.pattern].steps(size);
	// A pattern that dips below the root starts an octave up, so it stays above the base note.
	if (Math.min(...steps) < 0) steps = steps.map((step) => step + size);

	return steps.map((step, i) => {
		const semitones = stepToSemitones(scale, step);
		const midi = KEYS_BASE + key + semitones;
		return {
			beat: i * noteLength,
			duration: noteLength,
			midi: [midi],
			pitchClasses: [pitchClass(midi)],
			label: names[pitchClass(midi)],
			detail: degreeLabel(scale, semitones)
		};
	});
};

const chordEvents = (settings: ChordDrillSettings | ProgressionDrillSettings): DrillEvent[] => {
	const { key, scale } = settings;
	const names = noteNames(key, parentIntervals(scale));
	let degrees: readonly number[];
	if (settings.type === 'progression') {
		const bars = PROGRESSIONS[settings.progression];
		degrees = Array.from({ length: PROGRESSION_REPEATS }, () => bars).flat();
	} else {
		degrees = typeof settings.order === 'string' ? CHORD_ORDERS[settings.order] : settings.order;
	}

	let previous: number[] | null = null;
	return degrees.map((degree, i) => {
		const chord = diatonicChord(key, scale, degree, settings.sevenths ?? false);
		const midi = voiceChord(chord, previous, settings.voicing ?? 'led');
		previous = midi;
		return {
			beat: i * BEATS_PER_BAR,
			duration: BEATS_PER_BAR,
			midi,
			pitchClasses: chord.pitchClasses,
			label: chordSymbol(chord, names),
			detail: romanNumeral(chord, scale),
			chord,
			...strumSteps(settings.type === 'progression' ? settings.strum : undefined, i * BEATS_PER_BAR, 1)
		};
	});
};

/** Every strum step across `bars` bars from `beat`, or nothing without a pattern. */
const strumSteps = (pattern: StrumPatternName | undefined, beat: number, bars: number): { strum?: StrumStep[] } => {
	if (!pattern) return {};
	const { strokes } = STRUM_PATTERNS[pattern];
	const stepLength = BEATS_PER_BAR / STRUM_STEPS;
	return {
		strum: Array.from({ length: bars }, (_, bar) =>
			strokes.map((stroke, step) => ({ beat: beat + bar * BEATS_PER_BAR + step * stepLength, stroke }))
		).flat()
	};
};

/** Whether a chord symbol is written with a flat, so its drill spells notes with flats. */
const writtenWithFlat = (symbol: string): boolean => /^[A-G][b♭]/.test(symbol.trim());

const changesNames = (settings: ChordChangesDrillSettings) =>
	settings.chords.some((change) => writtenWithFlat(change.chord)) ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;

const changesEvents = (settings: ChordChangesDrillSettings): DrillEvent[] => {
	const changes = Array.from({ length: PROGRESSION_REPEATS }, () => settings.chords).flat();
	let beat = 0;
	return changes.map((change): DrillEvent => {
		const bars = change.bars ?? 1;
		if (!Number.isInteger(bars) || bars < 1) throw new Error(`A chord lasts a whole number of bars: ${change.chord}`);
		const { root, quality } = parseChordSymbol(change.chord);
		const intervals = chordIntervals(quality);
		const pitchClasses = intervals.map((interval) => pitchClass(root + interval));
		const names = writtenWithFlat(change.chord) ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
		const event: DrillEvent = {
			beat,
			duration: bars * BEATS_PER_BAR,
			midi: shapeNotes(TUNINGS.guitar, chordShape('guitar', root, quality)),
			pitchClasses,
			label: chordSymbol({ root, quality }, names),
			chord: { degree: 0, intervals, quality, root, pitchClasses },
			...strumSteps(settings.strum, beat, bars)
		};
		beat += event.duration;
		return event;
	});
};

const rhythmEvents = (settings: RhythmDrillSettings): DrillEvent[] => {
	const rhythm = RHYTHMS[settings.rhythm];
	const stepsPerBar = rhythm.stepsPerBar ?? 16;
	const stepLength = BEATS_PER_BAR / stepsPerBar;
	const hits = rhythmSteps(rhythm).filter((step) => step.hit);
	const sixteenths = stepsPerBar === 16 && usesSixteenths(rhythm.pattern);
	// Down strokes fall on the eighth notes when the pattern uses sixteenths, and on the beat when it does not.
	const isDown = (step: number) => (sixteenths ? step % 2 === 0 : step % (stepsPerBar / BEATS_PER_BAR) === 0);
	// A two-bar pattern is played twice and a one-bar pattern four times, so every rhythm drill is the same length.
	const repeats = Math.max(1, Math.round((RHYTHM_BARS * stepsPerBar) / rhythm.pattern.length));
	let strokes = 0;

	return Array.from({ length: repeats }, (_, repeat) =>
		hits.map((hit): DrillEvent => {
			const step = hit.index % stepsPerBar;
			// Without a written sticking the hands alternate, carrying on across the bar line.
			const hand = hit.hand ?? (strokes++ % 2 === 0 ? 'R' : 'L');
			return {
				beat: (repeat * rhythm.pattern.length + hit.index) * stepLength,
				duration: stepLength,
				midi: [],
				pitchClasses: [],
				label: isDown(step) ? 'D' : 'U',
				hit: { step, hand, accent: hit.accent, ...(hit.grace ? { grace: hit.grace } : {}) }
			};
		})
	).flat();
};

/**
 * Turn a drill's settings into the timed list of notes, chords or hits to play.
 *
 * Scale and chord drills are laid out for keys. Chord and progression drills play one chord per bar. Chord changes
 * drills play guitar chord shapes, each for as many bars as it is written with. A strum pattern adds the strokes to
 * each chord's event and changes nothing else.
 *
 * @example buildDrill({ type: 'scale', key: 9, scale: 'minor', pattern: 'sequenceDown' }).events[0].label // 'A'
 */
export const buildDrill = (settings: DrillSettings): Drill => {
	const events =
		settings.type === 'scale'
			? scaleEvents(settings)
			: settings.type === 'rhythm'
				? rhythmEvents(settings)
				: settings.type === 'changes'
					? changesEvents(settings)
					: chordEvents(settings);
	if (events.length === 0) throw new Error('A drill needs at least one event');

	const last = events[events.length - 1];
	const gaps = events.slice(1).map((event, i) => event.beat - events[i].beat);
	return {
		settings,
		names:
			settings.type === 'rhythm'
				? []
				: settings.type === 'changes'
					? changesNames(settings)
					: noteNames(settings.key, parentIntervals(settings.scale)),
		events,
		totalBeats: Math.ceil((last.beat + last.duration) / BEATS_PER_BAR) * BEATS_PER_BAR,
		minGap: Math.min(BEATS_PER_BAR, ...gaps),
		foot: settings.type === 'rhythm' ? [...FOOT_STEPS[settings.foot ?? 'all']] : [],
		stepsPerBar: settings.type === 'rhythm' ? (RHYTHMS[settings.rhythm].stepsPerBar ?? 16) : 16
	};
};

/**
 * A random order through all seven chords of a key that starts and ends on the first.
 *
 * @param random Returns a number from 0 up to 1. Pass your own for a repeatable order.
 */
export const shuffledOrder = (random: () => number = Math.random): number[] => {
	const middle = [1, 2, 3, 4, 5, 6];
	for (let i = middle.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[middle[i], middle[j]] = [middle[j], middle[i]];
	}
	return [0, ...middle, 0];
};
