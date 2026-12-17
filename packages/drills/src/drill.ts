import type {
	CagedForm,
	Chord,
	ChordQuality,
	ChordOrderName,
	ChordShape,
	GuitarTuningName,
	Meter,
	NoteNames,
	PatternName,
	ProgressionName,
	RhythmName,
	ScaleName,
	StringedInstrument,
	VoicingMode
} from '@fc/theory';
import type { Stroke, StrumPatternName } from './strum';

/**
 * Which beats the foot taps in a rhythm drill. `all` is every beat in x/4 and the first beat of each group in x/8, so
 * the foot taps two beats in a bar of 6/8. `oneAndThree` and `twoAndFour` are only for 4/4.
 */
export type FootName = 'all' | 'oneAndThree' | 'twoAndFour' | 'none';

/** How the guitar is tuned for a drill. Without it the guitar is in standard tuning. */
export type Tuned = { tuning?: GuitarTuningName };

/** The hand that plays a note on keys: left or right. */
export type Hand = 'L' | 'R';

/**
 * A left hand for a scale drill. `together` plays the same scale an octave lower with the left hand, note for note.
 * `alone` gives the whole drill to the left hand, an octave lower. Without one the right hand plays it.
 */
export type ScaleLeftHand = 'together' | 'alone';

/**
 * A left hand under the chords of a chords, progression or chord changes drill. `roots` holds the root of each chord,
 * or the bass note of a slash chord, for as long as the chord lasts. `pedal` holds one note, such as `C` or `B♭`,
 * under all the chords. Either sits below the lowest note of the chords it holds under.
 */
export type ChordLeftHand = 'roots' | { pedal: string };

/** One note per beat or per eighth note. */
export type NoteLength = 1 | 0.5;

export type ScaleDrillSettings = Tuned & {
	type: 'scale';
	/** Pitch class of the key's root, 0 (C) to 11 (B). */
	key: number;
	scale: ScaleName;
	pattern: PatternName;
	/** Beats per note. Defaults to 1. */
	noteLength?: NoteLength;
	/** Octaves to move the drill up: 1 starts it on middle C's octave, where it reads on the treble staff. Defaults to 0. */
	octave?: 0 | 1;
	left?: ScaleLeftHand;
};

export type ChordDrillSettings = Tuned & {
	type: 'chords';
	key: number;
	scale: ScaleName;
	/** A named order, or scale degrees (0 to 6) to play in turn, such as the result of `shuffledOrder`. */
	order: ChordOrderName | readonly number[];
	/** Play seventh chords instead of triads. */
	sevenths?: boolean;
	/** Defaults to `led`. */
	voicing?: VoicingMode;
	left?: ChordLeftHand;
};

export type ProgressionDrillSettings = Tuned & {
	type: 'progression';
	key: number;
	scale: ScaleName;
	progression: ProgressionName;
	sevenths?: boolean;
	voicing?: VoicingMode;
	/** Strum each bar in this pattern. Without one, each chord is played once at the start of its bar. */
	strum?: StrumPatternName;
	left?: ChordLeftHand;
};

/** One chord of a chord changes drill. */
export type ChordChange = {
	/** A chord symbol, such as `Em`, `F♯m` or `B7`, or a slash chord, such as `C/E`, whose bass note the left hand plays. */
	chord: string;
	/** Bars it lasts. Defaults to 1. */
	bars?: number;
	/**
	 * The CAGED form to hold it in, such as `E` for a barre chord with its root on string 6. Only in standard tuning.
	 * Without one the chord takes its usual shape.
	 */
	form?: CagedForm;
};

/**
 * A written list of chords, not tied to a key. On guitar, the default, each is voiced as a guitar chord shape. On keys
 * each is voiced near middle C, every note moving the shortest way from the chord before, and a slash chord's bass
 * note sits at the bottom unless a left hand plays it.
 */
export type ChordChangesDrillSettings = Tuned & {
	type: 'changes';
	chords: readonly ChordChange[];
	/** Defaults to guitar. A keys drill takes no strum, form or tuning. */
	instrument?: 'guitar' | 'keys';
	strum?: StrumPatternName;
	left?: ChordLeftHand;
};

/** A pick stroke written over a tab note. */
export type TabStroke = Extract<Stroke, 'down' | 'up'>;

/**
 * The picking-hand finger written over a fingerpicked tab note, by the first letter of its Spanish name: `p` the thumb
 * (pulgar), `i` the index (índice), `m` the middle (medio) and `a` the ring finger (anular).
 */
export type TabFinger = 'p' | 'i' | 'm' | 'a';

/** A mark joining a note to the next one, which the fretting hand sounds without a new pick stroke. */
export type TabSlur = 'hammer' | 'pull' | 'slide';

/** How far a bend raises a note: a half step or a whole step. */
export type TabBend = 'half' | 'full';

/**
 * How a note is played as a harmonic. A natural harmonic touches the open string over the wire of its fret. An
 * artificial one frets the note and the picking hand touches the string higher up, at `touch`. A pinch harmonic frets
 * the note and the side of the picking thumb catches the string just after the pick.
 */
export type TabHarmonic = 'natural' | 'artificial' | 'pinch';

/** The technique marks a tab note can carry. */
export type TabMarks = {
	/**
	 * Join this note to the next note, which must be on the same string: higher up the neck for a hammer-on, lower for a
	 * pull-off, and anywhere else on the string for a slide.
	 */
	slur?: TabSlur;
	/** Bend the string after picking it until it sounds this much higher. */
	bend?: TabBend;
	vibrato?: boolean;
	/** Rest the picking hand on the strings by the bridge, so the note stops short. */
	palmMute?: boolean;
	/** Play it as a harmonic. A harmonic has no slur, bend or other strings with it. */
	harmonic?: TabHarmonic;
	/**
	 * Where an artificial or pinch harmonic touches the string, as a fret number. An artificial one defaults to 12 frets
	 * above the fretted note, an octave up. A pinch defaults to 24 frets above, two octaves up: the thumb catches the
	 * string over the pickups, and where it does sets which harmonic sounds.
	 */
	touch?: number;
};

/** One written note of a tab drill. */
export type TabNote = TabMarks & {
	/** Counted as in tab: 1 is the highest-sounding string, at the top of the staff. */
	string: number;
	/** 0 is the open string. */
	fret: number;
	/** Beats it lasts. Defaults to 1. */
	length?: number;
	/** Left out when the tab marks no stroke. */
	stroke?: TabStroke;
	/** The finger that plucks it, for a note played without a pick. A note has a stroke or a finger, not both. */
	pluck?: TabFinger;
	/** Other strings struck in the same stroke, such as the top note of an octave. A note with these has no slur or bend. */
	with?: readonly TabPlace[];
};

/** Where a string is fretted, with the string counted as in tab. */
export type TabPlace = { string: number; fret: number };

/** A silence in a tab drill, as many beats long as `rest`. */
export type TabRest = { rest: number };

/** Notes written string by string and fret by fret, played one after another. Only a guitar tab can be retuned. */
export type TabDrillSettings = Tuned & {
	type: 'tab';
	instrument: StringedInstrument;
	notes: readonly (TabNote | TabRest)[];
	/** Spell note names with flats instead of sharps. */
	flats?: boolean;
};

/** Find a named note on one string. */
export type FindNote = {
	/** A note name, such as `G`, `F♯` or `B♭`. `#` and `b` work too. */
	note: string;
	/** The string to find it on, counted as in tab: 1 is the highest. */
	string: number;
};

/** Find the note an interval above a starting place, on a given string. */
export type FindInterval = {
	/** Where to start, with the string counted as in tab. */
	from: { string: number; fret: number };
	/** Semitones up from the starting note, 1 to 12. */
	interval: number;
	/** The string to find it on, counted as in tab. */
	string: number;
};

/**
 * Notes to find on the guitar neck, one a bar. Each bar shows the question on beat 1 and the place on beat 3, the
 * beat it is played on.
 */
export type FindDrillSettings = {
	type: 'find';
	find: readonly (FindNote | FindInterval)[];
	/** Ask the notes that are sharp or flat. Without it they are left out. */
	accidentals?: boolean;
};

export type RhythmDrillSettings = {
	type: 'rhythm';
	rhythm: RhythmName;
	/** Defaults to `all`. */
	foot?: FootName;
};

/** How the two notes of an interval question sound: the second above the first, below it, or both at once. */
export type IntervalDirection = 'up' | 'down' | 'together';

/** The chord qualities a chord question can ask for. */
export type EarChordQuality = Extract<
	ChordQuality,
	'' | 'm' | 'dim' | 'aug' | 'sus2' | 'sus4' | 'maj7' | '7' | 'm7' | 'm7b5' | 'dim7'
>;

/** The two chords that end a phrase: V I, IV I, IV V or V vi. */
export type CadenceName = 'authentic' | 'plagal' | 'half' | 'deceptive';

/**
 * A drill that plays a sound and asks what it was. It has no tempo, no count-in and no instrument of its own. Its
 * answers are the buttons the player shows, two to seven of them, and every question is one of them.
 */
export type EarDrillSettings = { type: 'ear' } & (
	| {
			kind: 'interval';
			direction: IntervalDirection;
			/** Semitones, 1 (a minor second) to 12 (an octave). */
			answers: readonly number[];
	  }
	| { kind: 'chord'; answers: readonly EarChordQuality[] }
	| {
			/** I, IV, V, I in a major key, then one note of it. */
			kind: 'degree';
			/** Scale degrees, 1 to 7. */
			answers: readonly number[];
	  }
	| {
			/** The I chord of a major key, then another of its chords. */
			kind: 'chordInKey';
			/** Scale degrees of the chord's root, 1 to 7, answered with its roman numeral. */
			answers: readonly number[];
	  }
	| { kind: 'scale'; answers: readonly ScaleName[] }
	| {
			/** The I chord of a major key, then the two chords of the cadence. */
			kind: 'cadence';
			answers: readonly CadenceName[];
	  }
);

export type DrillSettings =
	| ScaleDrillSettings
	| ChordDrillSettings
	| ProgressionDrillSettings
	| ChordChangesDrillSettings
	| TabDrillSettings
	| FindDrillSettings
	| RhythmDrillSettings
	| EarDrillSettings;

/** One step of a strummed chord: an eighth or a sixteenth note, as its pattern has. */
export type StrumStep = {
	/** When it falls, in beats from the start of the drill. */
	beat: number;
	stroke: Stroke;
};

/** One thing to play: a note, a chord or a hit. */
export type DrillEvent = {
	/** When it starts, in beats from the start of the drill. */
	beat: number;
	/** How long it lasts, in beats. */
	duration: number;
	/** MIDI notes to play, lowest first. Empty for a hit. */
	midi: number[];
	/** Pitch classes that count as right, in any octave. Empty for a hit. */
	pitchClasses: number[];
	/**
	 * The hand that plays it, on a scale, chords, progression or chord changes drill. Without a left hand setting every
	 * event is `R`. A left hand's events come before the right hand's at the same beat. Unset on other drills.
	 */
	hand?: Hand;
	/** Main label: a note name, a chord symbol, or `D` or `U` for a down or up stroke. A find drill's answer. */
	label: string;
	/** Second label: a scale degree, a roman numeral, or a find drill's question, such as `A fifth up from A`. */
	detail?: string;
	/** The bass note of a slash chord in a chord changes drill, as a pitch class. */
	bass?: number;
	/** The chord, for chord, progression and chord changes drills. A chord changes drill has no key, so its degree is 0. */
	chord?: Chord;
	/** The guitar shape a chord changes drill holds the chord in, when the change names a form. */
	shape?: ChordShape;
	/** Every step of the chord's bars, misses included, when the drill has a strum pattern. */
	strum?: StrumStep[];
	/**
	 * Where a tab drill's note is played, with the string counted as in tab, its pick stroke or finger and the marks written on
	 * it. `slurredFrom` is set on a note reached by a slur, which is not picked. `bendTo` is the MIDI note a bend reaches.
	 */
	tab?: {
		string: number;
		fret: number;
		stroke?: TabStroke;
		pluck?: TabFinger;
		slurredFrom?: TabSlur;
		bendTo?: number;
		/** The other strings struck with it. */
		with?: TabPlace[];
	} & TabMarks;
	/**
	 * The question of a find the note drill and its answer. `frets` are every place of the note on its string up to
	 * fret 12, lowest first. `from` and `interval` are set on an interval question.
	 */
	find?: { string: number; frets: number[]; from?: { string: number; fret: number }; interval?: number };
	/** Set for rhythm drills, where any key or pad counts. */
	hit?: {
		/** Step in the bar, from 0, on the drill's grid of `stepsPerBar` steps. */
		step: number;
		/** Which hand plays it. */
		hand: Hand;
		/** Played louder than the strokes around it. */
		accent: boolean;
		/** Grace notes played just before it by the other hand: one for a flam, two for a drag. */
		grace?: 'flam' | 'drag';
	};
};

export type Drill = {
	settings: DrillSettings;
	/**
	 * Note names for the key. Empty for rhythm drills. Chord changes drills use sharps, or flats when a chord is
	 * written with one. Tab drills use sharps unless their settings ask for flats.
	 */
	names: NoteNames;
	events: DrillEvent[];
	/** Length of the drill in beats, rounded up to a whole bar. */
	totalBeats: number;
	/** Smallest gap between two events of one hand, in beats. Grading uses it to size the window around each note. */
	minGap: number;
	/** Counted beats in each bar where the foot taps, from 0. Empty unless it is a rhythm drill. */
	foot: number[];
	/** 4/4 for every drill but a rhythm drill in another meter. */
	meter: Meter;
	/**
	 * Counted beats in a bar, which is what `beat` counts and the click clicks: quarter notes in x/4 and eighth notes in
	 * x/8, so a bar of 6/8 is six beats long.
	 */
	beatsPerBar: number;
	/** Beats in each group of the bar, such as `[3, 3]` in 6/8. The click accents the first beat of each. */
	groups: number[];
	/** Steps in a bar of a rhythm drill's grid: 16 for sixteenths and 12 for triplets in 4/4. */
	stepsPerBar: number;
};
