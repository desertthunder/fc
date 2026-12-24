import { CHORD_SECONDS, octaveAt } from './octave-plan';
import { foldTime, type Passage, type PassageChange, type PassageNote, type Place } from './passage';

/** Something that falls. Its times run on past the end of a loop, as in `Place`. */
type Falling = { readonly id: string; readonly start: number };
export type FallingNote = Falling & { readonly end: number; readonly key: number; readonly isMine: boolean };
export type FallingChange = Falling & { readonly change: PassageChange };

export type FallingView = { readonly notes: readonly FallingNote[]; readonly changes: readonly FallingChange[] };

/** Goes through the passage from `time` on, once for each time round the loop, until `visit` says to stop. */
function visitLaps(passage: Passage, time: number, visit: (offset: number, lap: number) => boolean): void {
	const first = foldTime(passage, time).lap;
	for (let lap = first; visit(lap * (passage.end - passage.start), lap); lap++) if (!passage.loops) return;
}

/** What is on screen at a place, from the notes that sound now to those `ahead` seconds away. */
export function viewFalling(passage: Passage, place: Place, ahead: number, showOther: boolean): FallingView {
	const { time, from } = place;
	const until = time + ahead;
	const notes: FallingNote[] = [];
	const changes: FallingChange[] = [];
	visitLaps(passage, time, (offset, lap) => {
		if (passage.start + offset >= until) return false;
		for (const { id, key, isMine, start: startInSong, end: endInSong } of passage.notes) {
			const start = startInSong + offset;
			if (start >= until) break;
			const end = endInSong + offset;
			if (key === undefined || end <= time || start < from || !(isMine || showOther)) continue;
			notes.push({ id: `${lap}-${id}`, start, end, key, isMine });
		}
		for (const [index, change] of passage.changes.entries()) {
			const start = change.time + offset;
			if (start > time && start > from && start < until) changes.push({ id: `${lap}-${index}`, start, change });
		}
		return true;
	});
	return { notes, changes };
}

/** The keys of the notes that sound at a place: the player's, and the other ones. */
export function keysAt(passage: Passage, place: Place): { mine: number[]; other: number[] } {
	const { lap, time } = foldTime(passage, place.time);
	const isFirstLap = lap === 0;
	const sounding = passage.notes.filter(
		({ start, end }) => start <= time && end > time && !(isFirstLap && start < place.from) && place.time >= place.from
	);
	const keysOf = (isMine: boolean) =>
		sounding.flatMap((note) => (note.isMine === isMine && note.key !== undefined ? [note.key] : []));
	return { mine: keysOf(true), other: keysOf(false) };
}

/** The octave the keys should be at. A count-in is at the octave of the bar after it. */
export const octaveAtPlace = (passage: Passage, { time, from }: Place): number =>
	octaveAt(passage, foldTime(passage, Math.max(time, from)).time);

/** The player's next chords after a place, `count` at most. One that starts right at the place has not been played yet. */
export function nextChords(passage: Passage, { time, from }: Place, count: number): PassageNote[][] {
	const mine = passage.notes.filter(({ isMine }) => isMine);
	const chords: PassageNote[][] = [];
	if (mine.length === 0) return chords;
	const after = Math.max(time, from);
	visitLaps(passage, after, (offset) => {
		for (const note of mine) {
			if (note.start + offset < after) continue;
			const chord = chords.at(-1);
			// The first note of a time round starts a chord of its own, however close to the end the last one was.
			const isTogether = chord && note !== mine[0] && note.start - chord[0].start <= CHORD_SECONDS;
			if (isTogether) chord.push(note);
			else if (chords.length === count) return false;
			else chords.push([note]);
		}
		return true;
	});
	return chords;
}

/**
 * The time to draw when things should step and not slide: the beat or the player's note before `time`. It stands still
 * in a count-in.
 */
export function stepTime(passage: Passage, { time, from }: Place): number {
	if (time <= from) return from;
	const { lap, time: inSong } = foldTime(passage, time);
	const step = passage.steps.findLast((each) => each <= inSong) ?? passage.start;
	return Math.max(from, step + lap * (passage.end - passage.start));
}
