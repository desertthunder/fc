import { RHYTHMS } from '@fc/theory';

/**
 * One step of a strum. The hand swings down on the step that starts each beat and alternates from there. On a miss it
 * swings past the strings, and on a muted strum it strikes strings the fretting hand has deadened, for a click.
 */
export type Stroke = 'down' | 'up' | 'miss' | 'muted';

export type StrumPatternName =
	'eightStep' | 'onTheBeat' | 'downDownUp' | 'mutedTwoAndFour' | 'sixteenths' | 'sixteenthsMuted';

export type StrumPattern = {
	/** Display name. */
	name: string;
	/** One bar of steps: eight eighth notes or sixteen sixteenth notes. */
	strokes: readonly Stroke[];
};

/** Steps in a bar of eighth-note strumming. */
export const STRUM_STEPS = 8;
/** Steps in a bar of sixteenth-note strumming. */
export const SIXTEENTH_STEPS = 16;

/** Strokes for a sixteenth-note rhythm with no hits between the eighths: a hit is a stroke, a rest is a miss. */
const fromRhythm = (pattern: string): Stroke[] =>
	Array.from({ length: STRUM_STEPS }, (_, step) =>
		pattern[step * 2] !== 'x' ? 'miss' : step % 2 === 0 ? 'down' : 'up'
	);

/** Strokes written `D` for down, `U` for up, `X` for a muted strum and `.` for a miss. Spaces are ignored. */
const written = (strokes: string): Stroke[] =>
	[...strokes.replaceAll(' ', '')].map((stroke) =>
		stroke === 'D' ? 'down' : stroke === 'U' ? 'up' : stroke === 'X' ? 'muted' : 'miss'
	);

/** Strum patterns for chord drills. The first is the strum rhythm the drum drills use. */
export const STRUM_PATTERNS: Readonly<Record<StrumPatternName, StrumPattern>> = {
	eightStep: { name: RHYTHMS.strum.name, strokes: fromRhythm(RHYTHMS.strum.pattern) },
	onTheBeat: { name: 'Down on the beat', strokes: written('D.D.D.D.') },
	downDownUp: { name: 'Down, down up', strokes: written('D.DUD.DU') },
	mutedTwoAndFour: { name: 'Muted on 2 and 4', strokes: written('DUXUDUXU') },
	sixteenths: { name: 'Sixteenths', strokes: written('DUDU DUDU DUDU DUDU') },
	sixteenthsMuted: { name: 'Sixteenths, muted on 2 and 4', strokes: written('D.DU X.DU D.DU X.DU') }
};

/** Beats in a bar of strumming. */
const BEATS = 4;

/** How long one step of a pattern lasts, in beats. */
export const strumStepLength = (pattern: StrumPattern): number => BEATS / pattern.strokes.length;
