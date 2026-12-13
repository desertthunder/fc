import { BAR } from './grid';
import { eventsAt, type Song, type StepEvent } from './song';

/** A Build rises for four bars, then drops on the first step after them. */
export const BUILD_BARS = 4;
export const BUILD_STEPS = BUILD_BARS * BAR;

/** The voices a Build holds back while it rises, so only the hats, the pad and the lead carry it. */
const HELD = new Set<StepEvent['voice']>(['kick', 'bass', 'clap', 'openHat']);

/**
 * Where a Build pressed now starts: the next bar line at or after `next`, the first step that has
 * not sounded yet.
 */
export const buildStart = (next: number): number => Math.ceil(Math.max(0, next) / BAR) * BAR;

/** The step the drop lands on. */
export const dropStep = (start: number): number => start + BUILD_STEPS;

/** Whether step `i` is one of the rising steps of a Build that starts at `start`. */
export const isRising = (start: number, i: number): boolean => i >= start && i < dropStep(start);

/**
 * Bars until the drop, counting the bar that holds step `i`, or 0 once the drop has come.
 *
 * @example barsToDrop(16, 16) // 4
 */
export const barsToDrop = (start: number, i: number): number => Math.max(0, Math.ceil((dropStep(start) - i) / BAR));

/** The sounds at step `i` with a Build that starts at `start`: {@link eventsAt}, without the held voices while it rises. */
export const buildEventsAt = (song: Song, i: number, start: number): StepEvent[] => {
	const events = eventsAt(song, i);
	return isRising(start, i) ? events.filter((event) => !HELD.has(event.voice)) : events;
};

/** A snare roll hit: `at` is in steps after the step it belongs to, `progress` from 0 to 1 through the Build. */
export type Roll = { readonly at: number; readonly progress: number };

/**
 * The roll under a rising Build at step `i`: a hit every beat in the first bar, every eighth in the
 * second, every step after that, and two a step in the last beat.
 */
export const rollsAt = (start: number, i: number): Roll[] => {
	if (!isRising(start, i)) return [];
	const step = i - start;
	const bar = Math.floor(step / BAR);
	const every = bar === 0 ? 4 : bar === 1 ? 2 : 1;
	const rolls: Roll[] = [];
	if (step % every === 0) rolls.push({ at: 0, progress: step / BUILD_STEPS });
	if (step >= BUILD_STEPS - 4) rolls.push({ at: 0.5, progress: 1 });
	return rolls;
};
