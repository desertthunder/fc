import type {
	Chord,
	ChordOrderName,
	NoteNames,
	PatternName,
	ProgressionName,
	RhythmName,
	ScaleName,
	VoicingMode
} from '@fc/theory';

/** Which beats the foot taps in a rhythm drill. */
export type FootName = 'all' | 'oneAndThree' | 'twoAndFour' | 'none';

/** One note per beat or per eighth note. */
export type NoteLength = 1 | 0.5;

export type ScaleDrillSettings = {
	type: 'scale';
	/** Pitch class of the key's root, 0 (C) to 11 (B). */
	key: number;
	scale: ScaleName;
	pattern: PatternName;
	/** Beats per note. Defaults to 1. */
	noteLength?: NoteLength;
};

export type ChordDrillSettings = {
	type: 'chords';
	key: number;
	scale: ScaleName;
	/** A named order, or scale degrees (0 to 6) to play in turn, such as the result of `shuffledOrder`. */
	order: ChordOrderName | readonly number[];
	/** Play seventh chords instead of triads. */
	sevenths?: boolean;
	/** Defaults to `led`. */
	voicing?: VoicingMode;
};

export type ProgressionDrillSettings = {
	type: 'progression';
	key: number;
	scale: ScaleName;
	progression: ProgressionName;
	sevenths?: boolean;
	voicing?: VoicingMode;
};

export type RhythmDrillSettings = {
	type: 'rhythm';
	rhythm: RhythmName;
	/** Defaults to `all`. */
	foot?: FootName;
};

export type DrillSettings = ScaleDrillSettings | ChordDrillSettings | ProgressionDrillSettings | RhythmDrillSettings;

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
	/** Main label: a note name, a chord symbol, or `D` or `U` for a down or up stroke. */
	label: string;
	/** Second label: a scale degree or a roman numeral. */
	detail?: string;
	/** The chord, for chord and progression drills. */
	chord?: Chord;
	/** Set for rhythm drills, where any key or pad counts. */
	hit?: {
		/** Step in the bar, from 0: sixteenths in a 16-step bar, triplet eighths in a 12-step bar. */
		step: number;
		/** Which hand plays it. */
		hand: 'R' | 'L';
		/** Played louder than the strokes around it. */
		accent: boolean;
		/** Grace notes played just before it by the other hand: one for a flam, two for a drag. */
		grace?: 'flam' | 'drag';
	};
};

export type Drill = {
	settings: DrillSettings;
	/** Note names for the key. Empty for rhythm drills. */
	names: NoteNames;
	events: DrillEvent[];
	/** Length of the drill in beats, rounded up to a whole bar. */
	totalBeats: number;
	/** Smallest gap between two events, in beats. Grading uses it to size the window around each note. */
	minGap: number;
	/** Sixteenth-note steps in each bar where the foot taps: 0, 4, 8 and 12 are the four beats. Empty unless it is a rhythm drill. */
	foot: number[];
	/** Steps in a bar of a rhythm drill's grid: 16, or 12 for triplets. */
	stepsPerBar: 12 | 16;
};
