import {
	type Chord,
	CHORD_ORDERS,
	chordIntervals,
	type ChordQuality,
	chordShape,
	chordShapes,
	type ChordShape,
	chordSymbol,
	degreeLabel,
	diatonicChord,
	harmonicNode,
	NOTE_NAMES_FLAT,
	NOTE_NAMES_SHARP,
	noteAt,
	noteNames,
	parentIntervals,
	parseChordSymbol,
	PATTERNS,
	pitchClass,
	progressionChords,
	hitSteps,
	METERS,
	RHYTHMS,
	rhythmMeter,
	rhythmSteps,
	romanNumeral,
	SCALES,
	shapeNotes,
	slashShape,
	stepToSemitones,
	type StringedInstrument,
	type NoteNames,
	type Tuning,
	TUNINGS,
	usesSixteenths,
	voiceChord,
	voicedIntervals
} from '@fc/theory';
import type {
	ChordChange,
	ChordChangesDrillSettings,
	ChordDrillSettings,
	ChordLeftHand,
	Drill,
	FindDrillSettings,
	FindInterval,
	DrillEvent,
	DrillSettings,
	FootName,
	Hand,
	ProgressionDrillSettings,
	RhythmDrillSettings,
	ScaleDrillSettings,
	StrumStep,
	TabBend,
	TabDrillSettings,
	TabHarmonic,
	TabNote,
	TabPlace,
	TabRest,
	TabSlur
} from './drill';
import { STRUM_PATTERNS, strumStepBeat, type StrumPatternName } from './strum';

const BEATS_PER_BAR = 4;
/** MIDI note of the C that scale drills on keys start from. */
const KEYS_BASE = 48;
/** How many bars a rhythm drill repeats its pattern for. */
const RHYTHM_BARS = 4;
/** A progression drill repeats its bars until it lasts at least this many: a four-bar one twice, the blues once. */
const PROGRESSION_BARS = 8;
/** How many times a chord changes drill plays its chords. */
const CHANGES_REPEATS = 2;

/** The highest fret a tab drill may use on each instrument. */
export const NECK_FRETS: Readonly<Record<StringedInstrument, number>> = { guitar: 22, ukulele: 15 };

/** The beats the foot taps in 4/4. */
const FOOT_BEATS: Readonly<Record<FootName, readonly number[]>> = {
	all: [0, 1, 2, 3],
	oneAndThree: [0, 2],
	twoAndFour: [1, 3],
	none: []
};

/** The beats the foot taps in a rhythm drill's bar. */
const footBeats = (settings: RhythmDrillSettings): number[] => {
	const foot = settings.foot ?? 'all';
	const { meter, beats, groups } = rhythmMeter(RHYTHMS[settings.rhythm]);
	if (meter === '4/4' || foot === 'none') return [...FOOT_BEATS[foot]];
	if (foot !== 'all') throw new RangeError(`The foot taps ${foot} only in 4/4, not ${meter}`);
	if (!METERS[meter].eighths) return Array.from({ length: beats }, (_, beat) => beat);
	return groupStarts(groups);
};

/**
 * The beat each group of a bar starts on, from 0.
 *
 * @example groupStarts([2, 2, 3]) // [0, 2, 4]
 */
export const groupStarts = (groups: readonly number[]): number[] =>
	groups.slice(0, -1).reduce((starts, group) => [...starts, starts.at(-1)! + group], [0]);

const scaleEvents = (settings: ScaleDrillSettings): DrillEvent[] => {
	const { key, scale } = settings;
	const noteLength = settings.noteLength ?? 1;
	const octave = settings.octave ?? 0;
	if (octave !== 0 && octave !== 1)
		throw new RangeError(`A scale drill moves up 0 or 1 octaves, not ${String(octave)}`);
	const size = SCALES[scale].intervals.length;
	const names = noteNames(key, parentIntervals(scale));
	let steps = PATTERNS[settings.pattern].steps(size);
	// A pattern that dips below the root starts an octave up, so it stays above the base note.
	if (Math.min(...steps) < 0) steps = steps.map((step) => step + size);

	return steps.map((step, i) => {
		const semitones = stepToSemitones(scale, step);
		const midi = KEYS_BASE + 12 * octave + key + semitones;
		return {
			beat: i * noteLength,
			duration: noteLength,
			midi: [midi],
			pitchClasses: [pitchClass(midi)],
			hand: 'R',
			label: names[pitchClass(midi)],
			detail: degreeLabel(scale, semitones)
		};
	});
};

const chordEvents = (settings: ChordDrillSettings | ProgressionDrillSettings): DrillEvent[] => {
	const { key, scale } = settings;
	const names = noteNames(key, parentIntervals(scale));
	const sevenths = settings.sevenths ?? false;
	let chords: Chord[];
	if (settings.type === 'progression') {
		const bars = progressionChords(key, scale, settings.progression, sevenths);
		chords = Array.from({ length: Math.ceil(PROGRESSION_BARS / bars.length) }, () => bars).flat();
	} else {
		const degrees = typeof settings.order === 'string' ? CHORD_ORDERS[settings.order] : settings.order;
		chords = degrees.map((degree) => diatonicChord(key, scale, degree, sevenths));
	}

	let previous: number[] | null = null;
	return chords.map((chord, i) => {
		const midi = voiceChord(chord, previous, settings.voicing ?? 'led');
		previous = midi;
		return {
			beat: i * BEATS_PER_BAR,
			duration: BEATS_PER_BAR,
			midi,
			pitchClasses: chord.pitchClasses,
			hand: 'R',
			label: chordSymbol(chord, names),
			detail: romanNumeral(chord, scale),
			chord,
			...(settings.type === 'progression' ? strumSteps(settings.strum, i * BEATS_PER_BAR, 1) : {})
		};
	});
};

/** Every strum step across `bars` bars from `beat`, or nothing without a pattern. */
const strumSteps = (pattern: StrumPatternName | undefined, beat: number, bars: number): { strum?: StrumStep[] } => {
	if (!pattern) return {};
	const { strokes, swing } = STRUM_PATTERNS[pattern];
	return {
		strum: Array.from({ length: bars }, (_, bar) =>
			strokes.map((stroke, step) => ({
				beat: beat + bar * BEATS_PER_BAR + strumStepBeat(step, swing, strokes.length),
				stroke
			}))
		).flat()
	};
};

/** The pitch class of a note name with nothing after it, such as `E` or `B♭`. Throws for anything else. */
const notePitchClass = (name: string, written: string): number => {
	if (!/^[A-G][#♯b♭]?$/.test(name.trim())) throw new Error(`Not a note name: ${name} in ${written}`);
	return parseChordSymbol(name).root;
};

/** The highest MIDI note of a pitch class below `ceiling`. */
const below = (pitch: number, ceiling: number): number => ceiling - 1 - pitchClass(ceiling - 1 - pitch);

/** Throws when a left hand setting is not one the drill type takes. */
const checkLeft = (settings: DrillSettings) => {
	if (!('left' in settings) || settings.left === undefined) return;
	const { left } = settings;
	const fits =
		settings.type === 'scale'
			? left === 'together' || left === 'alone'
			: left === 'roots' || (typeof left === 'object' && typeof left.pedal === 'string');
	if (!fits) throw new Error(`A ${settings.type} drill has no left hand setting ${JSON.stringify(left)}`);
};

/** A left hand note held under one or more right hand events. */
const leftNote = (beat: number, duration: number, pitch: number, ceiling: number, names: NoteNames): DrillEvent => {
	const midi = below(pitch, ceiling);
	return { beat, duration, midi: [midi], pitchClasses: [pitch], hand: 'L', label: names[pitch] };
};

/** The left hand's events under the chords of a chord drill. */
const chordLeftEvents = (left: ChordLeftHand, right: readonly DrillEvent[], names: NoteNames): DrillEvent[] => {
	if (left === 'roots') {
		return right.map((event) => {
			const note = leftNote(
				event.beat,
				event.duration,
				event.bass ?? event.chord!.root,
				Math.min(...event.midi),
				names
			);
			return event.bass === undefined ? note : { ...note, label: event.label.split('/')[1] };
		});
	}
	const pedal = notePitchClass(left.pedal, 'the pedal');
	const end = Math.max(...right.map((event) => event.beat + event.duration));
	const spelled = writtenWithFlat(left.pedal) ? NOTE_NAMES_FLAT : names;
	return [leftNote(0, end, pedal, Math.min(...right.flatMap((event) => event.midi)), spelled)];
};

/** An event moved an octave down, for the left hand. */
const octaveDown = (event: DrillEvent): DrillEvent => ({
	...event,
	midi: event.midi.map((midi) => midi - 12),
	hand: 'L'
});

/**
 * The events of both hands, by beat, the left hand first at the same beat. Without a left hand setting, the right
 * hand's events as they are.
 */
const withLeftHand = (settings: DrillSettings, right: DrillEvent[], names: NoteNames): DrillEvent[] => {
	checkLeft(settings);
	if (!('left' in settings) || settings.left === undefined) return right;
	const { left } = settings;
	if (left === 'alone') return right.map(octaveDown);
	const lefts = left === 'together' ? right.map(octaveDown) : chordLeftEvents(left, right, names);
	const order = (hand?: Hand) => (hand === 'L' ? 0 : 1);
	return [...lefts, ...right].sort((a, b) => a.beat - b.beat || order(a.hand) - order(b.hand));
};

/**
 * The hands a drill's events are played with, left first. A drill without hands, such as a rhythm drill, is played
 * with the right.
 *
 * @example drillHands(buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'up', left: 'together' })) // ['L', 'R']
 */
export const drillHands = (drill: Pick<Drill, 'events'>): Hand[] =>
	(['L', 'R'] as const).filter((hand) => drill.events.some((event) => (event.hand ?? 'R') === hand));

/** Whether a chord symbol is written with a flat, so its drill spells notes with flats. */
const writtenWithFlat = (symbol: string): boolean => /^[A-G][b♭]/.test(symbol.trim());

const changesNames = (settings: ChordChangesDrillSettings) =>
	settings.chords.some((change) => writtenWithFlat(change.chord)) ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;

/** The guitar shape of a chord in the form a change names. Throws when the chord has no shape in that form. */
const formShape = (change: ChordChange, root: number, quality: ChordQuality, tuning: Tuning): ChordShape => {
	if (tuning !== TUNINGS.guitar) throw new RangeError(`${change.chord} names a form, and forms are in standard tuning`);
	const shape = chordShapes('guitar', root, quality).find((one) => one.form === change.form);
	if (!shape) throw new RangeError(`${change.chord} has no ${change.form} form`);
	return shape;
};

/** The MIDI note a keys chord changes drill puts its first chord's root on: the nearest to middle C. */
const nearMiddleC = (root: number): number => (root <= 6 ? 60 + root : 48 + root);

/** Lowest and highest notes a chord on keys may move to, so voice leading never drifts off the keyboard. */
const KEYS_CHORD_LOW = 48;
const KEYS_CHORD_HIGH = 84;

/**
 * How far one chord is from another. Chords of the same size pair their notes lowest to lowest. Otherwise each note
 * counts its distance to the nearest note of the other chord, both ways, so a triad going to a seventh is measured by
 * how far each note has to go.
 */
const leadCost = (next: readonly number[], previous: readonly number[]): number => {
	if (next.length === previous.length) return next.reduce((sum, note, i) => sum + Math.abs(note - previous[i]), 0);
	const nearest = (note: number, chord: readonly number[]) => Math.min(...chord.map((other) => Math.abs(other - note)));
	return (
		next.reduce((sum, note) => sum + nearest(note, previous), 0) +
		previous.reduce((sum, note) => sum + nearest(note, next), 0)
	);
};

/**
 * A chord on keys, lowest note first. The first chord is in root position with its root nearest middle C. Each later
 * chord takes the inversion and octave whose notes move the least from the chord before.
 */
const keysChord = (root: number, intervals: readonly number[], previous: readonly number[] | null): number[] => {
	const rootPosition = intervals.map((interval) => nearMiddleC(root) + interval);
	if (!previous) return rootPosition;
	let best = rootPosition;
	let bestCost = Infinity;
	for (let inversion = 0; inversion < intervals.length; inversion++)
		for (let octave = -2; octave <= 1; octave++) {
			const voicing = rootPosition
				.map((note, i) => note + (i < inversion ? 12 : 0) + 12 * octave)
				.sort((a, b) => a - b);
			if (voicing[0] < KEYS_CHORD_LOW || voicing.at(-1)! > KEYS_CHORD_HIGH) continue;
			const cost = leadCost(voicing, previous);
			if (cost < bestCost) {
				bestCost = cost;
				best = voicing;
			}
		}
	return best;
};

/** Throws when a keys chord changes drill asks for something only a guitar has. */
const checkKeysChanges = (settings: ChordChangesDrillSettings) => {
	if (settings.strum) throw new Error('A chord changes drill on keys has no strum pattern');
	if (settings.tuning) throw new Error('A chord changes drill on keys has no tuning');
	const formed = settings.chords.find((change) => change.form);
	if (formed) throw new Error(`A chord changes drill on keys has no forms: ${formed.chord}`);
};

const changesEvents = (settings: ChordChangesDrillSettings): DrillEvent[] => {
	const keys = settings.instrument === 'keys';
	if (keys) checkKeysChanges(settings);
	const tuning = drillTuning(settings);
	const changes = Array.from({ length: CHANGES_REPEATS }, () => settings.chords).flat();
	let beat = 0;
	/** The chord before on keys, without a slash chord's bass note, which each chord is voice-led from. */
	let previous: number[] | null = null;
	return changes.map((change): DrillEvent => {
		const bars = change.bars ?? 1;
		if (!Number.isInteger(bars) || bars < 1) throw new Error(`A chord lasts a whole number of bars: ${change.chord}`);
		const [symbol, bassName, ...more] = change.chord.split('/');
		if (more.length > 0) throw new Error(`A slash chord has one bass note: ${change.chord}`);
		const { root, quality } = parseChordSymbol(symbol);
		const bass = bassName === undefined ? undefined : notePitchClass(bassName, change.chord);
		const intervals = chordIntervals(quality);
		const pitchClasses = intervals.map((interval) => pitchClass(root + interval));
		const names = writtenWithFlat(change.chord) ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
		const bassNames = bassName && writtenWithFlat(bassName) ? NOTE_NAMES_FLAT : names;
		let shape: ChordShape | undefined;
		let midi: number[];
		/** Keys leave out the notes players drop from a ninth, an eleventh or a thirteenth, and are graded without them. */
		const played = keys ? voicedIntervals(quality) : intervals;
		let sounded = played.map((interval) => pitchClass(root + interval));
		const bassBelow = bass !== undefined && settings.left === undefined;
		if (keys) {
			const upper = keysChord(root, played, previous);
			previous = upper;
			midi = bassBelow ? [below(bass, upper[0]), ...upper] : upper;
		} else {
			shape = change.form ? formShape(change, root, quality, tuning) : undefined;
			if (bassBelow) {
				const plain = shape ?? chordShape('guitar', root, quality, tuning);
				const slashed = slashShape(tuning, plain, bass);
				if (!slashed) throw new RangeError(`No string in reach of the ${symbol} shape plays ${bassName}`);
				shape = slashed;
			}
			midi = shapeNotes(tuning, shape ?? chordShape('guitar', root, quality, tuning));
		}
		if (bassBelow && !sounded.includes(bass)) sounded = [bass, ...sounded];
		const event: DrillEvent = {
			beat,
			duration: bars * BEATS_PER_BAR,
			midi,
			pitchClasses: sounded,
			hand: 'R',
			label: chordSymbol({ root, quality }, names) + (bass === undefined ? '' : `/${bassNames[bass]}`),
			...(bass === undefined ? {} : { bass }),
			chord: { degree: 0, intervals, quality, root, pitchClasses },
			...(shape ? { shape } : {}),
			...strumSteps(settings.strum, beat, bars)
		};
		beat += event.duration;
		return event;
	});
};

const tabNames = (settings: TabDrillSettings) => (settings.flats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP);

/** Semitones each bend raises a note. */
export const BEND_SEMITONES: Readonly<Record<TabBend, number>> = { half: 1, full: 2 };

const SLUR_NAMES: Readonly<Record<TabSlur, string>> = { hammer: 'hammer-on', pull: 'pull-off', slide: 'slide' };

/** Frets above the fretted note an artificial or pinch harmonic touches when the drill does not say. */
const HARMONIC_TOUCH: Readonly<Record<Exclude<TabHarmonic, 'natural'>, number>> = { artificial: 12, pinch: 24 };

/**
 * Where a harmonic is touched and the fret pressed under it, after checking that a harmonic rings there. A natural
 * harmonic touches its own fret over the open string. Throws for a node that rings no harmonic.
 */
const harmonicPlace = (
	at: string,
	harmonic: TabHarmonic,
	note: TabNote,
	highest: number
): { touch: number; fretted: number } => {
	const { fret, touch } = note;
	if (note.slur || note.bend || note.with?.length) {
		throw new RangeError(`${at} is a harmonic with a slur, a bend or other strings`);
	}
	if (harmonic === 'natural') {
		if (touch !== undefined) throw new RangeError(`${at} is a natural harmonic and touches its own fret`);
		if (!harmonicNode(fret)) throw new RangeError(`${at} is a natural harmonic at fret ${fret}, where none rings`);
		return { touch: fret, fretted: 0 };
	}
	const touched = touch ?? fret + HARMONIC_TOUCH[harmonic];
	if (!harmonicNode(touched - fret)) {
		throw new RangeError(`${at} touches fret ${touched} over fret ${fret}, where no harmonic rings`);
	}
	if (harmonic === 'artificial' && touched > highest) {
		throw new RangeError(`${at} touches fret ${touched}, off a neck of frets 0 to ${highest}`);
	}
	return { touch: touched, fretted: fret };
};

/** Throw unless a slur leads to a second note on the same string, in the direction the slur moves. */
const checkSlur = (at: string, note: TabNote, next: TabNote | TabRest | undefined) => {
	if (!note.slur) return;
	const name = SLUR_NAMES[note.slur];
	if (note.bend) throw new Error(`${at} has both a bend and a ${name}`);
	if (!next || 'rest' in next) throw new Error(`${at} has a ${name} with no note after it`);
	if (next.string !== note.string) {
		throw new Error(`${at} has a ${name} to string ${next.string}, and a ${name} stays on string ${note.string}`);
	}
	const fits =
		note.slur === 'hammer'
			? next.fret > note.fret
			: note.slur === 'pull'
				? next.fret < note.fret
				: next.fret !== note.fret;
	if (!fits) throw new Error(`${at} has a ${name} from fret ${note.fret} to fret ${next.fret}`);
};

/** Notes one after another, each sounding the pitch at its string and fret. A rest moves the next note along. */
const tabEvents = (settings: TabDrillSettings): DrillEvent[] => {
	if (settings.tuning && settings.instrument !== 'guitar') {
		throw new RangeError(`A ${settings.instrument} tab cannot be in ${TUNINGS[settings.tuning].name}`);
	}
	const tuning = settings.instrument === 'guitar' ? drillTuning(settings) : TUNINGS[settings.instrument];
	const strings = tuning.strings.length;
	const names = tabNames(settings);
	const events: DrillEvent[] = [];
	let beat = 0;
	for (const [i, written] of settings.notes.entries()) {
		const at = `Note ${i + 1} of the ${settings.instrument} tab`;
		const length = 'rest' in written ? written.rest : (written.length ?? 1);
		if (!(length > 0) || !Number.isFinite(length)) throw new RangeError(`${at} lasts ${length} beats`);
		if ('rest' in written) {
			beat += length;
			continue;
		}
		const { string, fret, stroke, pluck, slur, bend, vibrato, palmMute, harmonic } = written;
		const together = written.with ?? [];
		const highest = NECK_FRETS[settings.instrument];
		for (const place of [written, ...together]) {
			if (!Number.isInteger(place.string) || place.string < 1 || place.string > strings) {
				throw new RangeError(
					`${at} is on string ${place.string}, and the ${settings.instrument} has strings 1 to ${strings}`
				);
			}
			if (!Number.isInteger(place.fret) || place.fret < 0 || place.fret > highest) {
				throw new RangeError(`${at} is at fret ${place.fret}, off a neck of frets 0 to ${highest}`);
			}
		}
		if (new Set([string, ...together.map((place) => place.string)]).size !== together.length + 1) {
			throw new RangeError(`${at} strikes one string twice`);
		}
		if (stroke && pluck) throw new RangeError(`${at} has both a pick stroke and a finger`);
		if (together.length > 0 && (slur || bend))
			throw new RangeError(`${at} strikes several strings and has a slur or bend`);
		checkSlur(at, written, settings.notes[i + 1]);
		// Tab counts strings from the highest, and the tuning lists them from the one nearest the player's face.
		const sound = (place: TabPlace) => noteAt(tuning, strings - place.string, place.fret);
		const ringing = harmonic ? harmonicPlace(at, harmonic, written, highest) : undefined;
		// A harmonic is heard, and graded, at the pitch it rings, not the fret under it.
		const midi = ringing
			? sound({ string, fret: ringing.fretted }) + harmonicNode(ringing.touch - ringing.fretted)!.above
			: sound(written);
		const others = together.map(sound);
		const before = settings.notes[i - 1];
		const slurredFrom = before && !('rest' in before) ? before.slur : undefined;
		// A bend is heard, and graded, at the pitch it reaches.
		const sounds = bend ? midi + BEND_SEMITONES[bend] : midi;
		events.push({
			beat,
			duration: length,
			midi: [midi, ...others].sort((a, b) => a - b),
			pitchClasses: [...new Set([sounds, ...others].map(pitchClass))],
			label: names[pitchClass(sounds)],
			tab: {
				string,
				fret,
				...(together.length > 0 ? { with: together.map((place) => ({ string: place.string, fret: place.fret })) } : {}),
				...(stroke ? { stroke } : {}),
				...(pluck ? { pluck } : {}),
				...(slur ? { slur } : {}),
				...(slurredFrom ? { slurredFrom } : {}),
				...(bend ? { bend, bendTo: sounds } : {}),
				...(vibrato ? { vibrato } : {}),
				...(palmMute ? { palmMute } : {}),
				...(harmonic ? { harmonic } : {}),
				...(ringing && harmonic !== 'natural' ? { touch: ringing.touch } : {})
			}
		});
		beat += length;
	}
	return events;
};

/** Pitch classes with no sharp or flat. */
const NATURALS = new Set([0, 2, 4, 5, 7, 9, 11]);

/** The name of each interval up to an octave, by its semitones. */
export const INTERVAL_NAMES: readonly string[] = [
	'Unison',
	'Minor second',
	'Major second',
	'Minor third',
	'Major third',
	'Fourth',
	'Tritone',
	'Fifth',
	'Minor sixth',
	'Major sixth',
	'Minor seventh',
	'Major seventh',
	'Octave'
];

/** Frets a find drill looks for a note in: the open string to the octave. */
const FIND_FRETS = 12;

const isInterval = (question: FindDrillSettings['find'][number]): question is FindInterval => 'interval' in question;

const findNames = (settings: FindDrillSettings) =>
	settings.find.some((question) => !isInterval(question) && writtenWithFlat(question.note))
		? NOTE_NAMES_FLAT
		: NOTE_NAMES_SHARP;

/** Throw unless a string number is on the guitar. */
const checkString = (at: string, string: number, strings: number) => {
	if (!Number.isInteger(string) || string < 1 || string > strings) {
		throw new RangeError(`${at} is on string ${string}, and the guitar has strings 1 to ${strings}`);
	}
};

/** One question a bar, played on beat 3, after two beats to find it. Sharp and flat answers need `accidentals`. */
const findEvents = (settings: FindDrillSettings): DrillEvent[] => {
	const tuning = TUNINGS.guitar;
	const strings = tuning.strings.length;
	const names = findNames(settings);
	const events: DrillEvent[] = [];
	for (const [i, question] of settings.find.entries()) {
		const at = `Question ${i + 1} of the find the note drill`;
		checkString(at, question.string, strings);
		const open = noteAt(tuning, strings - question.string, 0);
		let midi: number;
		let frets: number[];
		let detail: string;
		if (isInterval(question)) {
			const { from, interval } = question;
			checkString(at, from.string, strings);
			if (!Number.isInteger(interval) || interval < 1 || interval > 12) {
				throw new RangeError(`${at} asks for ${interval} semitones, and an interval is 1 to 12`);
			}
			if (!Number.isInteger(from.fret) || from.fret < 0 || from.fret > NECK_FRETS.guitar) {
				throw new RangeError(`${at} starts at fret ${from.fret}, off a neck of frets 0 to ${NECK_FRETS.guitar}`);
			}
			const start = noteAt(tuning, strings - from.string, from.fret);
			midi = start + interval;
			const fret = midi - open;
			if (fret < 0 || fret > NECK_FRETS.guitar) {
				throw new RangeError(`${at} lands at fret ${fret} of string ${question.string}, off the neck`);
			}
			frets = [fret];
			detail = `${INTERVAL_NAMES[interval]} up from ${names[pitchClass(start)]}`;
		} else {
			const { root } = parseChordSymbol(question.note);
			const lowest = pitchClass(root - open);
			frets = lowest + 12 <= FIND_FRETS ? [lowest, lowest + 12] : [lowest];
			midi = open + lowest;
			detail = `On string ${question.string}`;
		}
		if (!settings.accidentals && !NATURALS.has(pitchClass(midi))) continue;
		events.push({
			beat: events.length * BEATS_PER_BAR + 2,
			duration: 2,
			midi: [midi],
			pitchClasses: [pitchClass(midi)],
			label: names[pitchClass(midi)],
			detail,
			find: {
				string: question.string,
				frets,
				...(isInterval(question) ? { from: { ...question.from }, interval: question.interval } : {})
			}
		});
	}
	return events;
};

const rhythmEvents = (settings: RhythmDrillSettings): DrillEvent[] => {
	const rhythm = RHYTHMS[settings.rhythm];
	const { split, stepsPerBar } = rhythmMeter(rhythm);
	const stepLength = 1 / split;
	const hits = rhythmSteps(rhythm).filter((step) => step.hit);
	const lefts = rhythm.left ? hitSteps(rhythm.left) : [];
	const sixteenths = split === 4 && usesSixteenths(rhythm.pattern);
	// Down strokes fall on the eighth notes when the pattern uses sixteenths, and on the beat when it does not.
	const isDown = (step: number) => (sixteenths ? step % 2 === 0 : step % split === 0);
	// A two-bar pattern is played twice and a one-bar pattern four times, so every rhythm drill is four bars long.
	const repeats = Math.max(1, Math.round((RHYTHM_BARS * stepsPerBar) / rhythm.pattern.length));
	let strokes = 0;

	const event = (index: number, repeat: number, hit: DrillEvent['hit'] & {}): DrillEvent => ({
		beat: (repeat * rhythm.pattern.length + index) * stepLength,
		duration: stepLength,
		midi: [],
		pitchClasses: [],
		label: isDown(hit.step) ? 'D' : 'U',
		hit
	});
	return Array.from({ length: repeats }, (_, repeat) => [
		// In a polyrhythm the left hand has its own pattern, and comes first when both hands play together.
		...lefts.map((index) => event(index, repeat, { step: index % stepsPerBar, hand: 'L', accent: false })),
		...hits.map((hit) => {
			// Without a written sticking the hands alternate, carrying on across the bar line. A polyrhythm's
			// pattern is all right hand.
			const hand = hit.hand ?? (rhythm.left ? 'R' : strokes++ % 2 === 0 ? 'R' : 'L');
			const { accent, grace } = hit;
			return event(hit.index, repeat, { step: hit.index % stepsPerBar, hand, accent, ...(grace ? { grace } : {}) });
		})
	])
		.flat()
		.sort((a, b) => a.beat - b.beat);
};

/**
 * Turn a drill's settings into the timed list of notes, chords or hits to play.
 *
 * Scale and chord drills are laid out for keys. Chord and progression drills play one chord per bar, and a progression
 * repeats until it fills eight bars: a four-bar one twice, the twelve-bar blues once. Chord changes
 * drills play guitar chord shapes, each for as many bars as it is written with. A strum pattern adds the strokes to
 * each chord's event and changes nothing else; a swung pattern puts each off-beat two thirds of the way through its beat. Tab drills play their notes once, as written. A bent note is labeled
 * and graded by the pitch the bend reaches, and a hammer-on, pull-off or slide with no note after it on the same
 * string throws. Find the note drills ask one note a bar and leave out sharps and flats unless asked for them.
 *
 * A `left` setting adds a left hand, whose notes are always below the right hand's at the same moment: the scale an
 * octave lower, note for note, or a root or pedal note held under each chord. `left: 'alone'` gives a scale drill to
 * the left hand, an octave lower.
 *
 * Rhythm drills repeat their pattern for four bars of its meter, and their beats are its counted beats: quarter notes
 * in x/4 and eighth notes in x/8. A polyrhythm's left hand plays its own pattern alongside the right.
 *
 * An ear drill asks questions instead of playing timed events: build it with `buildEarDrill`.
 *
 * @example buildDrill({ type: 'scale', key: 9, scale: 'minor', pattern: 'sequenceDown' }).events[0].label // 'A'
 * @throws For an ear drill.
 */
export const buildDrill = (settings: DrillSettings): Drill => {
	if (settings.type === 'ear') throw new TypeError('An ear drill has questions, not events: use buildEarDrill');
	const right =
		settings.type === 'scale'
			? scaleEvents(settings)
			: settings.type === 'rhythm'
				? rhythmEvents(settings)
				: settings.type === 'changes'
					? changesEvents(settings)
					: settings.type === 'tab'
						? tabEvents(settings)
						: settings.type === 'find'
							? findEvents(settings)
							: chordEvents(settings);
	if (right.length === 0) throw new Error('A drill needs at least one event');
	const names =
		settings.type === 'rhythm'
			? []
			: settings.type === 'changes'
				? changesNames(settings)
				: settings.type === 'tab'
					? tabNames(settings)
					: settings.type === 'find'
						? findNames(settings)
						: noteNames(settings.key, parentIntervals(settings.scale));
	const events = withLeftHand(settings, right, names);

	const meter =
		settings.type === 'rhythm'
			? rhythmMeter(RHYTHMS[settings.rhythm])
			: { meter: '4/4' as const, beats: BEATS_PER_BAR, groups: [BEATS_PER_BAR], stepsPerBar: 16 };
	const end = Math.max(...events.map((event) => event.beat + event.duration));
	// Two hits at once, as both hands start a polyrhythm, are no gap.
	const gaps = drillHands({ events }).flatMap((hand) => {
		const played = events.filter((event) => (event.hand ?? 'R') === hand);
		return played.slice(1).flatMap((event, i) => (event.beat > played[i].beat ? [event.beat - played[i].beat] : []));
	});
	return {
		settings,
		names,
		events,
		totalBeats: Math.ceil(end / meter.beats) * meter.beats,
		minGap: Math.min(BEATS_PER_BAR, ...gaps),
		foot: settings.type === 'rhythm' ? footBeats(settings) : [],
		meter: meter.meter,
		beatsPerBar: meter.beats,
		groups: [...meter.groups],
		stepsPerBar: meter.stepsPerBar
	};
};

/**
 * The tuning a drill is played in on the guitar: the one its settings name, or standard.
 *
 * @example drillTuning({ type: 'changes', chords: [{ chord: 'D5' }], tuning: 'dropD' }).name // 'Drop D'
 */
export const drillTuning = (settings: DrillSettings): Tuning =>
	'tuning' in settings && settings.tuning ? TUNINGS[settings.tuning] : TUNINGS.guitar;

/** Whether a drill is graded and shown a chord at a time: chord, progression and chord changes drills. */
export const isChordDrill = (settings: DrillSettings): boolean =>
	settings.type === 'chords' || settings.type === 'progression' || settings.type === 'changes';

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
