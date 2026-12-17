import type { DrillSettings } from '@fc/drills';
import type { Clef, FretDot, FretHarmonic, FretSpan, StaffChord, TabBar } from '@fc/ui';
import type { Instrument } from '../progress';

/** Something a concept's text relies on. Every source has been opened and read. */
export type Source = {
	title: string;
	/** Who wrote it, when the page says. */
	author?: string;
	/** The book or site it is part of. */
	publisher: string;
	url: string;
};

export type Paragraph = {
	/** A concept's id in double brackets, such as `[[chords-in-a-key]]`, is shown as a link to it, titled. */
	text: string;
	/** The sources this paragraph draws on, as numbers counting from 1 in the concept's `sources`. */
	cites?: number[];
};

/** One chord diagram in a figure, with frets and fingers as `ChordDiagram` takes them. */
export type ChordShape = {
	/** Written above the diagram, such as "Em". */
	name: string;
	/** The fret on each string, low E first. 0 is an open string and `null` a string that is not played. */
	frets: readonly (number | null)[];
	/** The finger on each string, low E first, 1 for the index finger. 0 shows a plain dot. */
	fingers?: readonly number[];
	barre?: { fret: number; from: number; to: number };
	/** The fret at the top of the diagram, when it does not start at the nut. */
	base?: number;
};

type FigureText = {
	/** Shown under the figure. */
	caption: string;
	/**
	 * What the figure shows, in words, read out in its place so the text reads the same without the picture. The
	 * diagrams then read out their own shapes, dots or notes.
	 */
	description: string;
};

/** One or more chord diagrams, with an optional short note beside them. */
export type ChordsFigure = FigureText & {
	kind: 'chords';
	chords: readonly ChordShape[];
	/** A sentence or two beside the diagrams, such as how the fingers move from one shape to the next. */
	note?: string;
};

/** A stretch of a guitar neck with dots on it. */
export type FretboardFigure = FigureText & {
	kind: 'fretboard';
	/** The lowest fret drawn. 0 draws the open strings and the nut. */
	from: number;
	/** The highest fret drawn. */
	to: number;
	dots: readonly FretDot[];
	/** Diamonds on the wires where a string is touched for a harmonic. */
	harmonics?: readonly FretHarmonic[];
	/** Brackets under the board, in order up the neck, such as the five forms of a chord. */
	spans?: readonly FretSpan[];
	/** Asks which note a dot is: the string names are left off and a screen reader hears no note names. */
	quiz?: boolean;
};

/** A line of tab. Bars that do not fit across the page wrap onto the next line. */
export type TabFigure = FigureText & {
	kind: 'tab';
	bars: readonly TabBar[];
	/** How many slots each bar is split into: 8 for eighth notes in 4/4. */
	slots?: number;
	/** Writes the name of each note under its fret number. */
	noteNames?: boolean;
};

/** A small table of facts, such as the harmonic nodes of a string. It reads itself out, so it needs no description. */
export type TableFigure = {
	kind: 'table';
	/** Shown under the table. */
	caption: string;
	/** The column headings. */
	head: readonly string[];
	/** One row per item, one cell per heading. */
	rows: readonly (readonly string[])[];
};

/** One note a keyboard figure points out. */
export type KeyboardNote = {
	midi: number;
	/** Written on the key, such as "A" or "B♭". */
	name: string;
	/** Drawn in a square rather than a circle. */
	root?: boolean;
	/** What a screen reader hears after the name, such as "a chord tone". A square says "the root" without it. */
	says?: string;
	/**
	 * The hand that plays it, in a figure of both hands. The key is then marked as the player marks it, L in a
	 * purple square or R in a blue circle, and the name is read out but not drawn.
	 */
	hand?: 'L' | 'R';
};

/** A stretch of piano keys with some notes marked and named. */
export type KeyboardFigure = FigureText & {
	kind: 'keyboard';
	/** The lowest and highest keys drawn, as MIDI notes. Middle C is 60. */
	from: number;
	to: number;
	notes: readonly KeyboardNote[];
};

/** Notes on a staff: a treble clef, a bass clef or both as a grand staff, with an optional key signature. */
export type StaffFigure = FigureText & {
	kind: 'staff';
	clef: Clef;
	/** How many sharps (above 0) or flats (below 0) the key signature has, up to seven. Defaults to none. */
	key?: number;
	/** Whole notes or chords from left to right, such as `{ pitches: ['C4'], name: 'Middle C' }`. */
	notes: readonly StaffChord[];
};

/** The circle of fifths as a still picture, with one major key picked out and its two neighbors marked. */
export type CircleFigure = FigureText & {
	kind: 'circle';
	/** The major key picked out, as the circle writes it, such as "G", "F♯" or "B♭". Leave out for none. */
	picked?: string;
};

/** One step of an example: a note, a chord, a drum hit or a rest. */
export type ExampleStep = {
	/** How long the step lasts, in beats. */
	beats: number;
	/** MIDI notes sounded together: one for a melody note, several for a chord. */
	notes?: readonly number[];
	/** A drum hit, for a rhythm. */
	hit?: boolean;
};

/** Something to hear: notes, chords or a rhythm, with a Play button. It plays on the instrument the page shows. */
export type ExampleFigure = {
	kind: 'example';
	/** What is played, such as "A minor pentatonic". */
	title: string;
	/** One short line on how it is played, such as "Up and down one octave". */
	detail: string;
	steps: readonly ExampleStep[];
	/** Defaults to 90. */
	bpm?: number;
};

export type Meter = '4/4' | '3/4' | '5/4' | '6/8' | '7/8';

export type NoteValueName = 'whole' | 'half' | 'quarter' | 'eighth' | 'sixteenth';

/** One note or rest in a rhythm figure's row of note values, shown with its name and its length in beats. */
export type RhythmValue = {
	value: NoteValueName;
	rest?: boolean;
	dotted?: boolean;
	/** A note held on through the next one, drawn with a tie between them. */
	tiedTo?: Omit<RhythmValue, 'rest'>;
};

/**
 * Bars drawn as a grid of steps with the count under each, and the note-value symbols. Each bar is a string with one
 * character a step: `x` a hit, `>` an accented hit and `.` a rest. Spaces are ignored, so `'x... x.x. >... ....'`
 * reads as four beats of sixteenths.
 */
export type RhythmFigure = FigureText & {
	kind: 'rhythm';
	/** Defaults to 4/4. In 6/8 and 7/8 the eighth note is the counted beat. */
	meter?: Meter;
	/**
	 * Steps each counted beat is split into: 1, 2, 3 for triplets or 4 in x/4, and 1 or 2 in x/8. Defaults to 4 in x/4
	 * and to 1 in x/8.
	 */
	split?: number;
	/** Counted beats in each group, adding up to the meter, such as `[2, 3]` in 5/4. Defaults to 3+2 in 5/4, 3+3 in 6/8 and 2+2+3 in 7/8. */
	groups?: readonly number[];
	bars?: readonly string[];
	/**
	 * The left hand's bars, one for each of `bars`, for two pulses played at once. Each is drawn above its bar, which is
	 * then the right hand, with the rows marked L and R as the player marks them.
	 */
	left?: readonly string[];
	/** Note values drawn in a row under the bars, each with its name and its length, counting a quarter note as one beat. */
	values?: readonly RhythmValue[];
};

/** A picture, a table or an example between a section's paragraphs. */
export type Figure =
	| ChordsFigure
	| CircleFigure
	| FretboardFigure
	| KeyboardFigure
	| StaffFigure
	| TabFigure
	| TableFigure
	| ExampleFigure
	| RhythmFigure;

/** A paragraph or a figure, in the order they are read. */
export type Block = Paragraph | Figure;

export type Section = {
	/** Left out for the opening section. */
	heading?: string;
	blocks: Block[];
};

/** One drill of a concept. */
export type LessonDrill = {
	/** Stable id, such as `chords-in-a-key/c-up`. Saved drills and takes refer to it, so never change one that has shipped. */
	id: string;
	title: string;
	/** One or two sentences on what to listen or watch for. */
	note: string;
	instrument: Instrument;
	/** Suggested tempo. An ear drill has none, and nothing reads this for one. */
	bpm: number;
	settings: DrillSettings;
	/**
	 * The staff a keys drill opens with switched on, to be read from. Left out, the staff starts switched off. A drill
	 * for both hands is always drawn on the grand staff.
	 */
	staff?: 'treble' | 'bass' | 'grand';
};
