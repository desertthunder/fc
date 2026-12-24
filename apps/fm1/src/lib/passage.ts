import { keyOfNote, lowestNoteAt, type NoteMap } from './note-map';
import { CHORD_SECONDS, octaveAt, type OctaveChange, type PartNote, planOctaves } from './octave-plan';
import { isInPart, type Part } from './song-parts';
import type { TimedBar, Timeline } from './song-timeline';

/** The bars to repeat, both included. */
export type BarLoop = { readonly from: number; readonly to: number };

export type PassageNote = PartNote & {
	/** Its place in the passage, which no other note has. */
	readonly id: number;
	readonly isMine: boolean;
	readonly isDrums: boolean;
	/** The key it is on, or `undefined` when no key sends it at the octave the player is at. */
	readonly key: number | undefined;
	/** The note that key sends, for the player's notes. */
	readonly sends?: number;
};

export type PassageChange = OctaveChange & {
	/** The bar of the note that needs the new octave. */
	readonly bar: number;
	/** Whether that note is the first thing in its bar. */
	readonly isOnBarLine: boolean;
};

/** The bars that play, with what the player does in them. Its times are in seconds from the start of the song. */
export type Passage = {
	readonly timeline: Timeline;
	readonly start: number;
	readonly end: number;
	readonly loops: boolean;
	readonly bars: readonly TimedBar[];
	/** Sorted by start. They end with the passage. */
	readonly notes: readonly PassageNote[];
	/** The time of every beat and every note of the player, sorted. */
	readonly steps: readonly number[];
	readonly firstOctave: number;
	/** Sorted by time. In a loop, the last one goes back to the first octave when the loop ends at another. */
	readonly changes: readonly PassageChange[];
	/** How many of the player's notes are shown in another octave. */
	readonly movedCount: number;
	/** Whether a note counts in any octave, because the octave buttons do not move the keys. */
	readonly isAnyOctave: boolean;
};

/** A passage shorter than this, in seconds, does not repeat. Only a damaged file has one. */
const SHORTEST_LOOP = 0.5;
/** How long before the end of a loop its octave press is shown, in seconds, when the last note is held until then. */
const PRESS_LEAD_SECONDS = 0.05;
/** How far from a bar line a note may be, in seconds, and still count as on it. Recorded playing is often early. */
const ON_LINE_SECONDS = 0.04;

export function buildPassage(timeline: Timeline, part: Part, map: NoteMap, loop?: BarLoop): Passage {
	const { tracks } = timeline;
	const bars = loop ? timeline.bars.slice(loop.from - 1, loop.to) : timeline.bars;
	const start = bars[0].start;
	const end = bars[bars.length - 1].end;
	const loops = loop !== undefined && end - start >= SHORTEST_LOOP;

	const sounding = tracks.flatMap(({ isDrums, notes }, track) =>
		notes
			.filter((note) => note.start >= start - ON_LINE_SECONDS && note.start < end - ON_LINE_SECONDS)
			.map((note) => ({
				...note,
				start: Math.max(note.start, start),
				end: Math.min(note.end, end),
				isDrums,
				isMine: isInPart(part, track, isDrums, note.pitch)
			}))
	);
	const mine = sounding.filter(({ isMine }) => isMine);
	const plan = planOctaves(mine, map);

	const describeChange = (change: OctaveChange, noteStart: number): PassageChange => {
		const bar = bars.findLast((each) => each.start <= noteStart + ON_LINE_SECONDS) ?? bars[0];
		return { ...change, bar: bar.number, isOnBarLine: noteStart - bar.start <= ON_LINE_SECONDS };
	};
	const changes = plan.changes.map((change) => {
		const next = plan.notes.find(({ note, octave }) => note.start > change.time && octave === change.to);
		return describeChange(change, next?.note.start ?? change.time);
	});
	const last = plan.notes.at(-1);
	if (loops && last && last.octave !== plan.firstOctave) {
		const lastChord = plan.notes.filter(({ note }) => note.start >= last.note.start - CHORD_SECONDS);
		const lastEnd = Math.max(...lastChord.map(({ note }) => note.end));
		const time = Math.max(last.note.start, Math.min(lastEnd, end - PRESS_LEAD_SECONDS));
		changes.push(describeChange({ time, from: last.octave, to: plan.firstOctave }, plan.notes[0].note.start));
	}

	const others = sounding
		.filter(({ isMine }) => !isMine)
		.map((note) => ({
			...note,
			key: note.isDrums ? undefined : keyOfNote(map, octaveAt(plan, note.start), note.pitch)
		}));
	const notes = [
		...plan.notes.map(({ note, key, octave }) => ({ ...note, key, sends: lowestNoteAt(map, octave) + key })),
		...others
	]
		.sort((one, two) => one.start - two.start || one.pitch - two.pitch)
		.map((note, id) => ({ ...note, id }));
	return {
		timeline,
		start,
		end,
		loops,
		bars,
		notes,
		steps: [...bars.flatMap(({ beats }) => beats), ...mine.map((note) => note.start)].sort((one, two) => one - two),
		firstOctave: plan.firstOctave,
		changes,
		movedCount: plan.movedCount,
		isAnyOctave: map.octaveStep === 0
	};
}

/**
 * Where playback is. `time` runs on past the end of a loop, by the length of the passage for each time round, and is
 * before `from` in a count-in.
 */
export type Place = {
	readonly time: number;
	/** Where playback started. The notes before it are not played. */
	readonly from: number;
};

/** Which time round the loop a time is in, from 0, and the time in the song. */
export function foldTime({ start, end, loops }: Passage, time: number): { lap: number; time: number } {
	const length = end - start;
	const lap = loops ? Math.max(0, Math.floor((time - start) / length)) : 0;
	return { lap, time: time - lap * length };
}

export const barAtTime = ({ bars }: Passage, time: number): TimedBar =>
	bars.findLast((bar) => bar.start <= time) ?? bars[0];
