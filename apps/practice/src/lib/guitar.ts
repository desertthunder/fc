import {
	type Drill,
	type DrillEvent,
	isSwung,
	type Stroke,
	STRUM_PATTERNS,
	type StrumPatternName,
	type StrumStep,
	strumStepBeat,
	type TabFinger,
	type TabHarmonic,
	type TabMarks,
	type TabStroke
} from '@fc/drills';
import {
	type ChordQuality,
	chordShape,
	type ChordShape,
	chordShapes,
	NOTE_NAMES_SHARP,
	type NoteNames,
	noteAt,
	pitchClass,
	scalePositions,
	type ScalePosition,
	type Tuning,
	TUNINGS
} from '@fc/theory';
import {
	type FretDot,
	type FretHarmonic,
	type FretRange,
	PLUCK_WORDS,
	type TabBar,
	tabMidi,
	type TabNote,
	type TabPosition
} from '@fc/ui';

/** Where one note is played. `string` is counted as in tab: 1 is the highest string. */
export type GuitarPlace = {
	string: number;
	fret: number;
	/** The finger that frets it, 1 to 4, when the drill's position says. */
	finger?: number;
	stroke?: TabStroke;
	/** The picking-hand finger that plucks it, for a fingerpicked note. */
	pluck?: TabFinger;
	/** Played as a harmonic. A natural one touches `fret` over the open string. */
	harmonic?: TabHarmonic;
	/** Where an artificial or pinch harmonic touches the string, above the fretted `fret`. */
	touch?: number;
};

/** How a drill is played on the guitar. */
export type GuitarPart = {
	/** Where each event of the drill is played, one place per note. */
	places: GuitarPlace[][];
	/** The notes each event sounds on the guitar, lowest first, for "Play it for me". */
	midi: number[][];
	/** The shape each chord of a chord drill is held in, for its diagram. Missing for an event with no chord. */
	shapes: (ChordShape | undefined)[];
	/** The strokes that strum each chord of a chord drill, empty for any other event. */
	strokes: StrumStep[][];
	/** The scale position a scale drill is played in. */
	position?: ScalePosition;
	/** The lowest fret the fretting hand sits at, which names the position. */
	lowest: number;
	highest: number;
};

/** Frets a one-finger-to-a-fret position covers. */
const HAND_SPAN = 4;
/** Shifts tried when fitting a scale drill into a position: the drill is written around middle C, the guitar sounds lower. */
const OCTAVE_SHIFTS = [-36, -24, -12, 0, 12];
/** A board around the hand is drawn at least this many frets wide. */
const NEAR_FRETS = 6;
/** The whole board is drawn at least to this fret. */
const WHOLE_FRETS = 12;

/** Tab counts strings from the highest. The tuning counts from the lowest. */
export const tabString = (tuning: Tuning, index: number): number => tuning.strings.length - index;

const toTuningIndex = (tuning: Tuning, string: number): number => tuning.strings.length - string;

/** The finger for a fret when each finger keeps to its own fret, from `lowest` up. Open strings have none. */
const fingerFor = (fret: number, lowest: number): number | undefined =>
	fret > 0 && fret - lowest >= 0 && fret - lowest < HAND_SPAN ? fret - lowest + 1 : undefined;

/** The first position, lowest on the neck, that holds every note of the drill an octave or more down. */
const fitPosition = (drill: Drill, tuning: Tuning): { position: ScalePosition; shift: number } | undefined => {
	if (drill.settings.type !== 'scale' || tuning.strings.length !== TUNINGS.guitar.strings.length) return undefined;
	const positions = scalePositions(tuning, drill.settings.key, drill.settings.scale);
	const notes = drill.events.map((event) => event.midi[0]);
	for (const position of positions) {
		const held = new Set(position.places.map((place) => place.note));
		const shift = OCTAVE_SHIFTS.find((shift) => notes.every((note) => held.has(note + shift)));
		if (shift !== undefined) return { position, shift };
	}
	return undefined;
};

/**
 * The nearest place to the last one for a note, when no position holds the whole drill: in the guitar's range and
 * within the first twelve frets.
 */
const nearestPlace = (tuning: Tuning, midi: number, previous: GuitarPlace | undefined): GuitarPlace => {
	const low = tuning.strings[0];
	let note = midi;
	while (note - 12 >= low) note -= 12;
	while (note < low) note += 12;
	const options = tuning.strings
		.map((open, index) => ({ string: tabString(tuning, index), fret: note - open }))
		.filter((place) => place.fret >= 0 && place.fret <= WHOLE_FRETS);
	const from = previous?.fret ?? 0;
	return options.sort((a, b) => Math.abs(a.fret - from) - Math.abs(b.fret - from) || b.string - a.string)[0];
};

/**
 * A chord's shape on the guitar: the open shape when it has one, otherwise the lowest movable shape. In another
 * tuning it is `chordShape`'s shape for that tuning, such as a one-finger power chord in drop D.
 */
export const guitarChordShape = (root: number, quality: ChordQuality, tuning: Tuning = TUNINGS.guitar): ChordShape =>
	tuning === TUNINGS.guitar
		? (chordShapes('guitar', root, quality)[0] ?? chordShape('guitar', root, quality))
		: chordShape('guitar', root, quality, tuning);

/** The strokes of a chord without a strum pattern: one down strum on each beat. */
const onTheBeat = (event: DrillEvent): StrumStep[] =>
	Array.from({ length: Math.ceil(event.duration) }, (_, beat) => ({ beat: event.beat + beat, stroke: 'down' }));

/**
 * Where each note of a drill is played on the guitar.
 *
 * - A tab drill is played where it is written, with each string struck together, and a find the note drill at the
 *   lowest place of each answer.
 * - A scale drill is played in the lowest CAGED position that holds all its notes, with that position's fingers.
 * - A chord, progression or chord changes drill is played in each chord's `guitarChordShape`, in the form a change
 *   names, or in the shapes given, strummed to the drill's pattern or down on each beat.
 *
 * @param shapes The shape for each event of a chord drill, in place of `guitarChordShape`.
 */
export const guitarPart = (
	drill: Drill,
	tuning: Tuning = TUNINGS.guitar,
	shapes: (ChordShape | undefined)[] = drill.events.map((event) =>
		event.chord && drill.settings.type !== 'tab'
			? (event.shape ?? guitarChordShape(event.chord.root, event.chord.quality, tuning))
			: undefined
	)
): GuitarPart => {
	let places: GuitarPlace[][];
	let position: ScalePosition | undefined;

	const fit = fitPosition(drill, tuning);
	if (drill.settings.type === 'tab') {
		places = drill.events.map((event) => {
			if (!event.tab) return [];
			const { with: together = [], ...first } = event.tab;
			return [{ ...first }, ...together.map((place) => ({ ...place }))];
		});
	} else if (drill.settings.type === 'find') {
		places = drill.events.map((event) =>
			event.find ? [{ string: event.find.string, fret: event.find.frets[0] }] : []
		);
	} else if (fit) {
		position = fit.position;
		places = drill.events.map((event) => {
			const place = fit.position.places.find((p) => p.note === event.midi[0] + fit.shift);
			return place ? [{ string: tabString(tuning, place.string), fret: place.fret, finger: place.finger }] : [];
		});
	} else if (drill.events.some((event) => event.chord)) {
		places = shapes.map((shape) => {
			if (!shape) return [];
			return shape.frets.flatMap((fret, index) =>
				fret === null
					? []
					: [
							{
								string: tabString(tuning, index),
								fret,
								...(shape.fingers[index] ? { finger: shape.fingers[index] } : {})
							}
						]
			);
		});
	} else {
		let previous: GuitarPlace | undefined;
		places = drill.events.map((event) =>
			event.midi.map((midi) => {
				previous = nearestPlace(tuning, midi, previous);
				return previous;
			})
		);
	}

	const fretted = places.flat().filter((place) => place.fret > 0);
	const lowest = position?.lowest ?? (fretted.length ? Math.min(...fretted.map((place) => place.fret)) : 0);
	const highest = Math.max(
		0,
		...places.flat().map((place) => (place.harmonic === 'artificial' ? place.touch! : place.fret))
	);
	if (drill.settings.type === 'tab') {
		for (const place of places.flat()) {
			if (place.harmonic === 'natural') continue;
			const finger = fingerFor(place.fret, lowest);
			if (finger) place.finger = finger;
		}
	}

	const midi = places.map((notes) => notes.map((place) => tabMidi(place, tuning)).sort((a, b) => a - b));
	const strokes = drill.events.map((event, index) => (shapes[index] ? (event.strum ?? onTheBeat(event)) : []));
	return { places, midi, shapes, strokes, position, lowest, highest };
};

/** Tab for a drill: its bars, the slots in each, and where each event sits. */
export type GuitarTab = { bars: TabBar[]; slots: 8 | 16; positions: (TabPosition | undefined)[] };

const BEATS_PER_BAR = 4;

/**
 * The drill written as tab, one bar per four beats, with the technique marks and picking-hand fingers a tab drill
 * writes. Bars are split into eighths, or sixteenths when a note starts between two eighths.
 *
 * @param strokes Write the pick strokes the drill marks.
 */
export const guitarTab = (drill: Drill, part: GuitarPart, { strokes = true } = {}): GuitarTab => {
	const slots = drill.events.every((event) => Number.isInteger(event.beat * 2)) ? 8 : 16;
	const bars: TabNote[][] = Array.from({ length: Math.max(1, Math.ceil(drill.totalBeats / BEATS_PER_BAR)) }, () => []);
	const positions = drill.events.map((event, index) => {
		const bar = Math.floor(event.beat / BEATS_PER_BAR);
		const at = Math.round(((event.beat - bar * BEATS_PER_BAR) * slots) / BEATS_PER_BAR);
		const notes = part.places[index];
		if (!bars[bar] || notes.length === 0) return undefined;
		const first = bars[bar].length;
		const { slur, bend, vibrato, palmMute, harmonic, touch } = event.tab ?? {};
		const marks: TabMarks = {
			...(slur ? { slur } : {}),
			...(bend ? { bend } : {}),
			...(vibrato ? { vibrato } : {}),
			...(palmMute ? { palmMute } : {}),
			...(harmonic ? { harmonic } : {}),
			...(touch !== undefined ? { touch } : {})
		};
		for (const place of notes) {
			bars[bar].push({
				string: place.string,
				fret: place.fret,
				at,
				...(strokes && place.stroke ? { stroke: place.stroke } : {}),
				...(place.pluck ? { pluck: place.pluck } : {}),
				...marks
			});
		}
		return { bar, note: first };
	});
	return { bars, slots, positions };
};

/**
 * The frets to draw: from the nut to fret 12 or past the highest note, or, when `near`, just the frets around the
 * hand, for a narrow screen.
 */
export const boardRange = (part: GuitarPart, near: boolean): FretRange => {
	if (!near) return { from: 0, to: Math.max(WHOLE_FRETS, part.highest + 1) };
	const from = Math.max(0, part.lowest - 2);
	return { from, to: Math.max(from + NEAR_FRETS, part.highest + 1) };
};

/**
 * The dots for the event being played. A scale drill shows its whole position, with roots as squares. Any other
 * drill shows the rest of the bar faded. The current notes are always `next`.
 *
 * @param label The text for a dot, such as its note name, or nothing to leave dots empty.
 * @param root Pitch class of the scale's root, for a scale drill.
 */
export const boardDots = (
	drill: Drill,
	part: GuitarPart,
	current: number,
	{ label, tuning = TUNINGS.guitar }: { label: (midi: number) => string | undefined; tuning?: Tuning }
): FretDot[] => {
	const dots = new Map<string, FretDot>();
	const add = (place: GuitarPlace, role: FretDot['role']) => {
		if (place.harmonic === 'natural') return;
		const string = toTuningIndex(tuning, place.string);
		const text = label(noteAt(tuning, string, place.fret));
		dots.set(`${string}-${place.fret}`, { string, fret: place.fret, role, ...(text ? { label: text } : {}) });
	};

	if (part.position && drill.settings.type === 'scale') {
		const root = drill.settings.key;
		for (const place of part.position.places) {
			add({ string: tabString(tuning, place.string), fret: place.fret }, place.note % 12 === root ? 'root' : 'scale');
		}
	} else {
		const bar = Math.floor((drill.events[current]?.beat ?? 0) / BEATS_PER_BAR);
		drill.events.forEach((event, index) => {
			if (Math.floor(event.beat / BEATS_PER_BAR) === bar) for (const place of part.places[index]) add(place, 'quiet');
		});
	}
	for (const place of part.places[current] ?? []) add(place, 'next');
	return [...dots.values()];
};

/**
 * The harmonics to draw for the bar being played, as diamonds on the wires they are touched over: every natural
 * harmonic, and the touch of every artificial one, whose fretted note is a dot. The current one is `next`. A pinch
 * harmonic is caught over the pickups, off the board, so it shows only as its dot.
 *
 * @param label The text for a diamond, given the note it sounds, or nothing to leave diamonds empty.
 */
export const boardHarmonics = (
	drill: Drill,
	part: GuitarPart,
	current: number,
	{ label, tuning = TUNINGS.guitar }: { label: (midi: number) => string | undefined; tuning?: Tuning }
): FretHarmonic[] => {
	const bar = Math.floor((drill.events[current]?.beat ?? 0) / BEATS_PER_BAR);
	return drill.events.flatMap((event, index) => {
		if (Math.floor(event.beat / BEATS_PER_BAR) !== bar) return [];
		return part.places[index].flatMap((place) => {
			if (place.harmonic !== 'natural' && place.harmonic !== 'artificial') return [];
			const text = label(tabMidi(place, tuning));
			return [
				{
					string: toTuningIndex(tuning, place.string),
					...(place.harmonic === 'natural' ? { touch: place.fret } : { touch: place.touch!, fretted: place.fret }),
					...(text ? { label: text } : {}),
					...(index === current ? { next: true } : {})
				}
			];
		});
	});
};

const ORDINALS = [
	'Open',
	'First',
	'Second',
	'Third',
	'Fourth',
	'Fifth',
	'Sixth',
	'Seventh',
	'Eighth',
	'Ninth',
	'Tenth',
	'Eleventh',
	'Twelfth',
	'Thirteenth',
	'Fourteenth',
	'Fifteenth',
	'Sixteenth',
	'Seventeenth',
	'Eighteenth',
	'Nineteenth',
	'Twentieth'
];

/**
 * What to do before a drill in another tuning, such as "Tune string 6 down a whole step, from E to D".
 * Empty in standard tuning.
 */
export const retuneText = (tuning: Tuning, names: NoteNames = NOTE_NAMES_SHARP): string => {
	const changes = tuning.strings.flatMap((midi, index) => {
		const from = TUNINGS.guitar.strings[index];
		if (midi === from) return [];
		const steps =
			Math.abs(midi - from) === 2
				? 'a whole step'
				: Math.abs(midi - from) === 1
					? 'a half step'
					: `${Math.abs(midi - from)} half steps`;
		return [
			`tune string ${tabString(tuning, index)} ${midi < from ? 'down' : 'up'} ${steps}, from ${names[pitchClass(from)]} to ${names[pitchClass(midi)]}`
		];
	});
	const text = changes.join(', and ');
	return text && text[0].toUpperCase() + text.slice(1);
};

/** The open strings of a tuning, lowest first, such as "D A D G B E". */
export const openStrings = (tuning: Tuning, names: NoteNames = NOTE_NAMES_SHARP): string =>
	tuning.strings.map((midi) => names[pitchClass(midi)]).join(' ');

/** The name of the position the hand sits in, such as "Fifth position", from the lowest fret it frets. */
export const positionName = (part: GuitarPart): string =>
	part.lowest < ORDINALS.length ? `${ORDINALS[part.lowest]} position` : `Position at fret ${part.lowest}`;

/**
 * What to do for the event being played, such as "Finger 2, upstroke", "Open string, thumb, p" or "Touch over fret 12".
 */
export const handText = (part: GuitarPart, current: number): string => {
	const places = part.places[current] ?? [];
	if (places.length !== 1) return '';
	const [place] = places;
	if (place.harmonic === 'natural') return `Touch over fret ${place.fret}`;
	const parts = [place.fret === 0 ? 'Open string' : place.finger ? `Finger ${place.finger}` : `Fret ${place.fret}`];
	if (place.harmonic === 'artificial') parts.push(`touch over fret ${place.touch}`);
	if (place.harmonic === 'pinch') parts.push('pinch');
	if (place.stroke) parts.push(`${place.stroke}stroke`);
	if (place.pluck) parts.push(PLUCK_WORDS[place.pluck]);
	return parts.join(', ');
};

/**
 * The events whose chord diagrams are shown: one time through the chords around the current event. A drill that
 * plays its chords more than once shows them once, the time through being played.
 */
export const chordPass = (drill: Drill, current: number): number[] => {
	const { events } = drill;
	const count = events.length;
	const period =
		Array.from({ length: count }, (_, i) => i + 1).find(
			(length) =>
				count % length === 0 &&
				events.every(
					(event, i) => event.label === events[i % length].label && event.duration === events[i % length].duration
				)
		) ?? count;
	const first = Math.floor(Math.max(0, current) / period) * period;
	return Array.from({ length: period }, (_, i) => first + i);
};

/** One bar of strumming for the chord being played, and the step reached in it. */
export type StrumBar = {
	strokes: Stroke[];
	/** The step being played, from 0, or `undefined` while stopped or outside the chord. */
	step: number | undefined;
};

/** A chord drill's strum pattern, in the shape `isSwung` takes. */
const drillStrum = ({ settings }: Drill): { strum?: StrumPatternName } =>
	settings.type === 'progression' || settings.type === 'changes' ? settings : {};

/**
 * The bar of strokes for the chord being played: the bar of the chord `beat` is in, or its first bar while stopped.
 *
 * @param beat Where the take has got to, in beats, or `null` when stopped.
 */
export const strumBar = (drill: Drill, part: GuitarPart, current: number, beat: number | null): StrumBar => {
	const event = drill.events[current];
	const steps = part.strokes[current] ?? [];
	if (!event || steps.length === 0) return { strokes: [], step: undefined };
	const swing = isSwung(drillStrum(drill));
	const inside = beat !== null && beat >= event.beat && beat < event.beat + event.duration;
	const bar = inside ? Math.floor((beat - event.beat) / BEATS_PER_BAR) : 0;
	const start = event.beat + bar * BEATS_PER_BAR;
	const { strokes: pattern } = STRUM_PATTERNS[drillStrum(drill).strum ?? 'onTheBeat'];
	const at = Array.from({ length: pattern.length }, (_, step) => start + strumStepBeat(step, swing, pattern.length));
	const strokes = at.map<Stroke>((time) => steps.find((each) => Math.abs(each.beat - time) < 1e-9)?.stroke ?? 'miss');
	return { strokes, step: inside ? at.filter((time) => time <= beat).length - 1 : undefined };
};

/** The name of a drill's strum pattern, or of one down strum on each beat when it has none. */
export const strumName = (drill: Drill): string => STRUM_PATTERNS[drillStrum(drill).strum ?? 'onTheBeat'].name;
