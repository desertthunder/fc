import { RHYTHMS } from '@fc/theory';

/** One eighth-note step of a strum: the hand swings down on the beat and up between, and on a miss it swings past the strings. */
export type Stroke = 'down' | 'up' | 'miss';

export type StrumPatternName = 'eightStep' | 'onTheBeat' | 'downDownUp';

export type StrumPattern = {
	/** Display name. */
	name: string;
	/** One bar of eight eighth-note steps. */
	strokes: readonly Stroke[];
};

/** Eighth-note steps in a bar of strumming. */
export const STRUM_STEPS = 8;

/** Strokes for a sixteenth-note rhythm with no hits between the eighths: a hit is a stroke, a rest is a miss. */
const fromRhythm = (pattern: string): Stroke[] =>
	Array.from({ length: STRUM_STEPS }, (_, step) =>
		pattern[step * 2] !== 'x' ? 'miss' : step % 2 === 0 ? 'down' : 'up'
	);

/** Strokes written `D` for down, `U` for up and `.` for a miss. */
const written = (strokes: string): Stroke[] =>
	[...strokes].map((stroke) => (stroke === 'D' ? 'down' : stroke === 'U' ? 'up' : 'miss'));

/** Strum patterns for chord drills, simplest last. The first is the strum rhythm the drum drills use. */
export const STRUM_PATTERNS: Readonly<Record<StrumPatternName, StrumPattern>> = {
	eightStep: { name: RHYTHMS.strum.name, strokes: fromRhythm(RHYTHMS.strum.pattern) },
	onTheBeat: { name: 'Down on the beat', strokes: written('D.D.D.D.') },
	downDownUp: { name: 'Down, down up', strokes: written('D.DUD.DU') }
};
