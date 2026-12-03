export type Rhythm = {
	/** Display name. */
	name: string;
	/** One bar of sixteen sixteenth-note steps: `x` is a hit, `.` is a rest. */
	pattern: string;
	/** Which hand plays each step, `R` or `L`, for patterns with a fixed sticking. */
	sticking?: string;
};

export type RhythmName =
	'quarters' | 'eighths' | 'offbeats' | 'tresillo' | 'strum' | 'clave' | 'push' | 'singles' | 'doubles' | 'paradiddle';

const SIXTEENTHS = 'xxxxxxxxxxxxxxxx';

/** One-bar rhythm patterns. */
export const RHYTHMS: Readonly<Record<RhythmName, Rhythm>> = {
	quarters: { name: 'Quarter notes', pattern: 'x...x...x...x...' },
	eighths: { name: 'Eighth notes', pattern: 'x.x.x.x.x.x.x.x.' },
	offbeats: { name: 'Offbeat eighths', pattern: '..x...x...x...x.' },
	tresillo: { name: 'Tresillo, 3-3-2', pattern: 'x..x..x.x..x..x.' },
	strum: { name: 'Strum: down, down up, up down up', pattern: 'x...x.x...x.x.x.' },
	clave: { name: 'Son clave, 3-2', pattern: 'x..x..x...x.x...' },
	push: { name: 'Sixteenth pushes', pattern: 'x..x.x..x.x.x.x.' },
	singles: { name: 'Single strokes, sixteenths', pattern: SIXTEENTHS, sticking: 'RLRLRLRLRLRLRLRL' },
	doubles: { name: 'Double strokes, sixteenths', pattern: SIXTEENTHS, sticking: 'RRLLRRLLRRLLRRLL' },
	paradiddle: { name: 'Paradiddle, sixteenths', pattern: SIXTEENTHS, sticking: 'RLRRLRLLRLRRLRLL' }
};

/**
 * Steps of a pattern that are hits, counting from 0.
 *
 * @example hitSteps('x...x...x...x...') // [0, 4, 8, 12]
 */
export const hitSteps = (pattern: string): number[] => [...pattern].flatMap((step, i) => (step === 'x' ? [i] : []));

/** Whether a pattern has hits on the odd sixteenths, between the eighth notes. */
export const usesSixteenths = (pattern: string): boolean => hitSteps(pattern).some((step) => step % 2 === 1);
