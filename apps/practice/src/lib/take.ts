import type { Drill, DrillEvent, EventResult, TakeResult } from '@fc/drills';
import { CLEAN_FROM, ROUGH_BELOW } from './progress';

const BEATS_PER_BAR = 4;
/** The foot's steps are written in sixteenths, whatever the drill's own grid is. */
const FOOT_STEPS_PER_BAR = 16;
/** The next note lights up this many beats early, so the eye gets there before the click does. */
const LOOK_AHEAD = 0.12;
/** Average timing this far from the click, in milliseconds, is worth pointing out. */
const NOTICEABLE_BIAS = 25;
/** Timing that averages further out than this, with no lean either way, is called uneven. */
const UNEVEN_FROM = 60;

/** One drill event with its place in the drill's event list. */
export type Placed = { index: number; event: DrillEvent };

/** How many bars the drill lasts. */
export const barCount = (drill: Drill): number => Math.ceil(drill.totalBeats / BEATS_PER_BAR);

/** Which bar an event starts in, from 0. */
const barOf = (event: DrillEvent): number => Math.floor(event.beat / BEATS_PER_BAR + 1e-9);

/**
 * The drill's events grouped by the bar they start in, for the note strip.
 *
 * @example barsOf(buildDrill(sequenceDown)).map((bar) => bar.length) // [4, 4, 4, 4]
 */
export const barsOf = (drill: Drill): Placed[][] => {
	const bars: Placed[][] = Array.from({ length: barCount(drill) }, () => []);
	drill.events.forEach((event, index) => bars[barOf(event)]?.push({ index, event }));
	return bars;
};

/** One step of a bar, in the shape the beat grid from `@fc/ui` takes. */
export type GridStep = { hit: boolean; hand?: 'R' | 'L'; accent?: boolean; grace?: 'flam' | 'drag' };

/** One bar of a rhythm drill, ready for the beat grid. */
export type GridBar = {
	steps: GridStep[];
	/** The drill event played on each step that has a hit. */
	eventAt: Record<number, number>;
};

/** A rhythm drill as one grid per bar. Steps with no hit are rests. */
export const gridBars = (drill: Drill): GridBar[] => {
	const bars: GridBar[] = Array.from({ length: barCount(drill) }, () => ({
		steps: Array.from({ length: drill.stepsPerBar }, (): GridStep => ({ hit: false })),
		eventAt: {}
	}));
	drill.events.forEach((event, index) => {
		const bar = bars[barOf(event)];
		if (!event.hit || !bar) return;
		const { step, hand, accent, grace } = event.hit;
		bar.steps[step] = { hit: true, hand, accent, grace };
		bar.eventAt[step] = index;
	});
	return bars;
};

/** The foot's steps on the drill's own grid, so they line up under a triplet bar too. */
export const footSteps = (drill: Drill): number[] =>
	drill.foot.map((step) => Math.round((step * drill.stepsPerBar) / FOOT_STEPS_PER_BAR));

/**
 * The event to play at this beat: the latest one that has started, or is about to. `null` before the first.
 * During the count-in the first event counts as next once the last count is nearly over.
 */
export const eventAtBeat = (drill: Drill, beat: number): number | null => {
	let found: number | null = null;
	drill.events.forEach((event, index) => {
		if (event.beat <= beat + LOOK_AHEAD) found = index;
	});
	return found;
};

/** The step of the grid the beat is on, and its bar. `null` outside the drill. */
export const stepAtBeat = (drill: Drill, beat: number): { bar: number; step: number } | null => {
	if (beat < 0 || beat >= drill.totalBeats) return null;
	const bar = Math.floor(beat / BEATS_PER_BAR);
	return { bar, step: Math.floor(((beat - bar * BEATS_PER_BAR) / BEATS_PER_BAR) * drill.stepsPerBar) };
};

/**
 * Short text for one graded event: its timing in milliseconds with a sign, or what went wrong.
 *
 * @example timingLabel({ status: 'right', timing: -9.4 }) // '−9'
 */
export const timingLabel = (result: EventResult): string => {
	if (result.status === 'missed') return 'miss';
	if (result.status === 'wrong') return 'wrong';
	const ms = Math.round(result.timing ?? 0);
	return ms > 0 ? `+${ms}` : ms < 0 ? `−${-ms}` : '0';
};

/** Average timing as text, such as "18 ms late". */
export const biasLabel = (bias: number | null): string => {
	if (bias === null) return 'none';
	const ms = Math.round(bias);
	return ms === 0 ? 'on the click' : `${Math.abs(ms)} ms ${ms > 0 ? 'late' : 'early'}`;
};

/** The bar with the most events that were not right, from 0. `null` when every event was right. */
const worstBar = (drill: Drill, result: TakeResult): number | null => {
	const slips = Array.from({ length: barCount(drill) }, () => 0);
	result.events.forEach((event, i) => {
		if (event.status !== 'right') slips[barOf(drill.events[i])]++;
	});
	const most = Math.max(...slips);
	return most > 0 ? slips.indexOf(most) : null;
};

/**
 * One or two sentences on a graded take: what slipped, which way the timing leaned, and what to try next.
 *
 * The thresholds for "clean" and "rough" are the scheduling ones, so the advice agrees with when the drill
 * comes back.
 */
export const takeAdvice = (drill: Drill, result: TakeResult): string => {
	const total = result.events.length;
	const missed = result.events.filter((event) => event.status === 'missed').length;
	const wrong = total - missed - result.right;
	if (missed === total) return 'Nothing landed near a beat. Check the count-in and start on the first click after it.';

	const said: string[] = [];
	if (missed + wrong > 0) {
		const parts = [missed && `${missed} missed`, wrong && `${wrong} wrong`].filter(Boolean).join(' and ');
		const bar = worstBar(drill, result);
		said.push(`${parts}${bar === null ? '' : `, mostly in bar ${bar + 1}`}.`);
	}

	const bias = result.bias ?? 0;
	if (bias <= -NOTICEABLE_BIAS) said.push('You were ahead of the click, so wait for it.');
	else if (bias >= NOTICEABLE_BIAS) said.push('You were behind the click, so move a little sooner.');
	else if ((result.averageTiming ?? 0) > UNEVEN_FROM) said.push('The timing wandered either side of the click.');

	if (result.score < ROUGH_BELOW) said.push('Take the tempo down and get it clean first.');
	else if (result.score >= CLEAN_FROM)
		said.push(said.length ? 'Still a clean take.' : 'Clean. Try it a little faster.');
	else if (!said.length) said.push('Close. One more take at this tempo.');
	return said.join(' ');
};
