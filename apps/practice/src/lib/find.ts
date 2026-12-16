import { type Drill, type DrillEvent, INTERVAL_NAMES } from '@fc/drills';
import { noteAt, TUNINGS } from '@fc/theory';
import type { FretDot } from '@fc/ui';

const BEATS_PER_BAR = 4;
/** The beat of the bar, from 0, that a find drill's place shows on. */
const PLACE_BEAT = 2;

/** What a find the note drill shows at one moment, each as an index into the drill's events. */
export type FindMoment = {
	/** The question being asked. `null` once the last bar is over. */
	asking: number | null;
	/** The question whose place is shown as the note to play. */
	shown: number | null;
	/** The question before, whose place is shown faded. */
	before: number | null;
};

/**
 * What to show at a beat of the take. The question shows from beat 1 of its bar and its place from beat 3, or once
 * the bar is over when `showPlace` is off. While stopped the first question waits, with no place.
 *
 * @param beat Beats from the start of the drill, negative in the count-in, `null` while stopped.
 */
export const findMoment = (drill: Drill, beat: number | null, showPlace: boolean): FindMoment => {
	const count = drill.events.length;
	if (beat === null || beat < 0) return { asking: 0, shown: null, before: null };
	const bar = Math.floor(beat / BEATS_PER_BAR);
	const asking = bar < count ? bar : null;
	const revealed = showPlace && asking !== null && beat - bar * BEATS_PER_BAR >= PLACE_BEAT;
	return { asking, shown: revealed ? asking : null, before: bar >= 1 ? Math.min(bar, count) - 1 : null };
};

/**
 * The question in a few words: a small heading, the big text and the line under it.
 *
 * @example findQuestion(drill, event) // { heading: 'Find', name: 'G', where: 'on string 6' }
 * @example findQuestion(drill, event) // { heading: 'Find the note a', name: 'Fifth up', where: 'from A (string 6, fret 5), on string 5' }
 */
export const findQuestion = (drill: Drill, event: DrillEvent): { heading: string; name: string; where: string } => {
	const find = event.find;
	if (!find?.from || find.interval === undefined) {
		return { heading: 'Find', name: event.label, where: `on string ${find?.string}` };
	}
	const tuning = TUNINGS.guitar;
	const { string, fret } = find.from;
	const start = drill.names[noteAt(tuning, tuning.strings.length - string, fret) % 12];
	const at = fret === 0 ? `open string ${string}` : `string ${string}, fret ${fret}`;
	return {
		heading: 'Find the note a',
		name: `${INTERVAL_NAMES[find.interval]} up`,
		where: `from ${start} (${at}), on string ${find.string}`
	};
};

/** Where the answer is, as a sentence, such as "G is at fret 3 on string 6." or "E is open and at fret 12 on string 1." */
export const placeSentence = (event: DrillEvent): string => {
	const frets = (event.find?.frets ?? []).map((fret) => (fret === 0 ? 'open' : `at fret ${fret}`)).join(' and ');
	return `${event.label} is ${frets} on string ${event.find?.string}.`;
};

/** What a screen reader says at this moment: the place that just showed, then the new question. */
export const findAnnouncement = (drill: Drill, moment: FindMoment): string => {
	const said: string[] = [];
	if (moment.shown !== null) said.push(placeSentence(drill.events[moment.shown]));
	else if (moment.before !== null) said.push(placeSentence(drill.events[moment.before]));
	if (moment.asking !== null && moment.shown === null) {
		const { heading, name, where } = findQuestion(drill, drill.events[moment.asking]);
		said.push(`${heading} ${heading === 'Find' ? name : name.toLowerCase()} ${where}.`);
	}
	return said.join(' ');
};

/**
 * The dots on the fretboard: the starting place of an interval question as a root, the answer before faded, and the
 * answer being played as the next note.
 *
 * @param label The text for a dot, such as its note name, or nothing to leave dots empty.
 */
export const findDots = (drill: Drill, moment: FindMoment, label: (midi: number) => string | undefined): FretDot[] => {
	const tuning = TUNINGS.guitar;
	const dots = new Map<string, FretDot>();
	const add = (string: number, fret: number, role: FretDot['role']) => {
		const index = tuning.strings.length - string;
		const text = label(noteAt(tuning, index, fret));
		dots.set(`${index}-${fret}`, { string: index, fret, role, ...(text ? { label: text } : {}) });
	};
	const find = (index: number | null) => (index === null ? undefined : drill.events[index].find);
	const before = find(moment.before);
	if (before) for (const fret of before.frets) add(before.string, fret, 'quiet');
	const from = find(moment.asking)?.from;
	if (from) add(from.string, from.fret, 'root');
	const shown = find(moment.shown);
	if (shown) for (const fret of shown.frets) add(shown.string, fret, 'next');
	return [...dots.values()];
};

/** The strings to dim, by tuning index: every one but the strings the question is on. */
export const findDim = (drill: Drill, moment: FindMoment): number[] => {
	const index = moment.asking ?? moment.before;
	const find = index === null ? undefined : drill.events[index].find;
	if (!find) return [];
	const tuning = TUNINGS.guitar;
	const kept = [find.string, ...(find.from ? [find.from.string] : [])].map((string) => tuning.strings.length - string);
	return tuning.strings.map((_, index) => index).filter((index) => !kept.includes(index));
};
