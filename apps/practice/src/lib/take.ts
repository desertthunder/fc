import { type Drill, type DrillEvent, drillHands, type EventResult, type Hand, type TakeResult } from '@fc/drills';
import { CLEAN_FROM, ROUGH_BELOW } from './progress';
/** The next note lights up this many beats early, so the eye gets there before the click does. */
const LOOK_AHEAD = 0.12;
/** Average timing this far from the click, in milliseconds, is worth pointing out. */
const NOTICEABLE_BIAS = 25;
/** Timing that averages further out than this, with no lean either way, is called uneven. */
const UNEVEN_FROM = 60;

/** One drill event with its place in the drill's event list. */
export type Placed = { index: number; event: DrillEvent };

/** How many bars the drill lasts. */
export const barCount = (drill: Drill): number => Math.ceil(drill.totalBeats / drill.beatsPerBar);

/** Which bar an event starts in, from 0. */
const barOf = (drill: Drill, event: DrillEvent): number => Math.floor(event.beat / drill.beatsPerBar + 1e-9);

/**
 * The drill's events grouped by the bar they start in, for the note strip.
 *
 * @example barsOf(buildDrill(sequenceDown)).map((bar) => bar.length) // [4, 4, 4, 4]
 */
export const barsOf = (drill: Drill): Placed[][] => {
	const bars: Placed[][] = Array.from({ length: barCount(drill) }, () => []);
	drill.events.forEach((event, index) => bars[barOf(drill, event)]?.push({ index, event }));
	return bars;
};

/** One step of a bar, in the shape the beat grid from `@fc/ui` takes. */
export type GridStep = { hit: boolean; hand?: 'R' | 'L'; accent?: boolean; grace?: 'flam' | 'drag' };

/** One row of a rhythm drill's bar, ready for the beat grid. */
export type GridRow = {
	/** The hand the row is for, in a polyrhythm. Unset when one row holds both hands. */
	hand?: Hand;
	steps: GridStep[];
	/** The drill event played on each step that has a hit. */
	eventAt: Record<number, number>;
};

/** One bar of a rhythm drill: one row, or a row for each hand in a polyrhythm, left first. */
export type GridBar = { rows: GridRow[] };

/** Whether a rhythm drill has both hands hitting at once somewhere, as a polyrhythm does. */
const handsTogether = (drill: Drill): boolean =>
	drill.events.some((event, i) => i > 0 && event.hit && event.beat === drill.events[i - 1].beat);

/** A rhythm drill as one grid per bar, with a row for each hand when both play at once. Steps with no hit are rests. */
export const gridBars = (drill: Drill): GridBar[] => {
	const hands: (Hand | undefined)[] = handsTogether(drill) ? ['L', 'R'] : [undefined];
	const bars: GridBar[] = Array.from({ length: barCount(drill) }, () => ({
		rows: hands.map((hand) => ({
			...(hand ? { hand } : {}),
			steps: Array.from({ length: drill.stepsPerBar }, (): GridStep => ({ hit: false })),
			eventAt: {}
		}))
	}));
	drill.events.forEach((event, index) => {
		const bar = bars[barOf(drill, event)];
		if (!event.hit || !bar) return;
		const { step, hand, accent, grace } = event.hit;
		const row = bar.rows.find((one) => one.hand === undefined || one.hand === hand)!;
		row.steps[step] = { hit: true, hand, accent, grace };
		row.eventAt[step] = index;
	});
	return bars;
};

/** The foot's steps on the drill's own grid. */
export const footSteps = (drill: Drill): number[] =>
	drill.foot.map((beat) => (beat * drill.stepsPerBar) / drill.beatsPerBar);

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

/**
 * The event each hand plays at this beat, as `eventAtBeat` finds it for one hand. A hand that has not started yet
 * is left out. A rhythm drill's events count as the right hand's.
 */
export const handEventsAtBeat = (drill: Drill, beat: number): Partial<Record<Hand, number>> => {
	const found: Partial<Record<Hand, number>> = {};
	drill.events.forEach((event, index) => {
		if (event.beat <= beat + LOOK_AHEAD) found[event.hand ?? 'R'] = index;
	});
	return found;
};

/** The step of the grid the beat is on, and its bar. `null` outside the drill. */
export const stepAtBeat = (drill: Drill, beat: number): { bar: number; step: number } | null => {
	if (beat < 0 || beat >= drill.totalBeats) return null;
	const perBar = drill.beatsPerBar;
	const bar = Math.floor(beat / perBar);
	return { bar, step: Math.floor(((beat - bar * perBar) / perBar) * drill.stepsPerBar) };
};

/**
 * Short text for one graded event: its timing in milliseconds with a sign, or what went wrong.
 *
 * @example timingLabel({ status: 'right', timing: -9.4 }) // '−9'
 */
export const timingLabel = (result: EventResult): string => {
	if (result.status === 'skipped') return '';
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
		if (event.status !== 'right' && event.status !== 'skipped') slips[barOf(drill, drill.events[i])]++;
	});
	const most = Math.max(...slips);
	return most > 0 ? slips.indexOf(most) : null;
};

/**
 * One or two sentences on a graded take: what slipped, which way the timing leaned, and what to try next.
 * "Clean" and "rough" are `CLEAN_FROM` and `ROUGH_BELOW`.
 */
export const takeAdvice = (drill: Drill, result: TakeResult): string => {
	const total = result.events.filter((event) => event.status !== 'skipped').length;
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

/** Whole percent, as the result shows a score. */
const percent = (score: number): string => `${Math.round(score * 100)}%`;

/**
 * Each graded hand's score, right hand first, for a take of a two-hand drill. Empty when the drill has one hand.
 *
 * @example handScores(drill, result) // 'Right 92%, left 81%'
 */
export const handScores = (drill: Drill, result: TakeResult): string => {
	const { L, R } = result.hands;
	if (drillHands(drill).length < 2 || (!L && !R)) return '';
	if (L && R) return `Right ${percent(R.score)}, left ${percent(L.score)}`;
	return L ? `Left ${percent(L.score)}` : `Right ${percent(R!.score)}`;
};

/** Sharp spellings, for a name the staff cannot draw, such as a double sharp. */
const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

/**
 * A note as the staff writes it, spelled as the drill spells it. B♯ belongs to the octave below its C, and C♭ to
 * the octave above its B.
 *
 * @example staffPitch(['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], 66) // 'F♯4'
 */
export const staffPitch = (names: readonly string[], midi: number): string => {
	const spelled = names[midi % 12] ?? '';
	const name = /^[A-G][♯♭]?$/u.test(spelled) ? spelled : SHARPS[midi % 12];
	const octave = Math.floor(midi / 12) - 1 + (name === 'B♯' ? -1 : name === 'C♭' ? 1 : 0);
	return `${name}${octave}`;
};

/** One bar of a two-hand drill for the grand staff: the notes of both hands that start together, low to high. */
export const staffChords = (drill: Drill, bar: number): { pitches: string[] }[] => {
	const starts = new Map<number, number[]>();
	for (const event of drill.events) {
		if (barOf(drill, event) !== bar) continue;
		starts.set(event.beat, [...(starts.get(event.beat) ?? []), ...event.midi]);
	}
	return [...starts.entries()]
		.sort(([a], [b]) => a - b)
		.map(([, midis]) => ({
			pitches: [...new Set(midis)].sort((a, b) => a - b).map((m) => staffPitch(drill.names, m))
		}));
};
