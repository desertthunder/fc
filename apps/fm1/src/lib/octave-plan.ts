import { KEY_COUNT, keyOfNote, lowestNoteAt, type NoteMap } from './note-map';

/** A note of the part to play. Its times are in seconds from the start of the song. */
export type PartNote = { readonly pitch: number; readonly start: number; readonly end: number };

export type PlannedNote<T extends PartNote = PartNote> = {
	readonly note: T;
	/** The key to press, from 0 at the lowest. */
	readonly key: number;
	/** The octave the keys are at, in presses of OCT +, or of OCT − when it is below 0. */
	readonly octave: number;
	/** How many octaves the note was moved to reach a key. 0 when a key sends the note itself. */
	readonly moved: number;
};

/** The octave buttons to press, from `from` to `to`, at `time` seconds. */
export type OctaveChange = { readonly time: number; readonly from: number; readonly to: number };

export type OctavePlan<T extends PartNote = PartNote> = {
	/** The octave to set before the song starts. */
	readonly firstOctave: number;
	/** Sorted by time. */
	readonly changes: readonly OctaveChange[];
	/** Sorted by start and then by pitch. */
	readonly notes: readonly PlannedNote<T>[];
	/** How many notes were moved an octave or more. */
	readonly movedCount: number;
};

/** Notes that start this close together, in seconds, are pressed as one chord. */
export const CHORD_SECONDS = 0.03;
/** An octave press needs this long after the keys before it, in seconds. */
const PRESS_SECONDS = 0.3;
/** How long before a note its octave press is shown, in seconds, when the note before it is held until then. */
const PRESS_LEAD_SECONDS = 0.05;

/**
 * What a plan pays. A lone note is moved when reaching it takes more than five presses, or one press in a hurry. Two
 * notes or more are worth a hurried press.
 */
const PRESS_COST = 100;
const HURRIED_PRESS_COST = 800;
const MOVED_NOTE_COST = 500;
/** Paid for each octave the part starts away from the middle, so that it starts there when it can. */
const FIRST_OCTAVE_COST = 1;

type Chord<T extends PartNote> = { readonly start: number; end: number; readonly notes: T[] };

function groupChords<T extends PartNote>(notes: readonly T[]): Chord<T>[] {
	const chords: Chord<T>[] = [];
	for (const note of notes.toSorted((a, b) => a.start - b.start || a.pitch - b.pitch)) {
		const chord = chords.at(-1);
		if (chord && note.start - chord.start <= CHORD_SECONDS) {
			chord.notes.push(note);
			chord.end = Math.max(chord.end, note.end);
		} else chords.push({ start: note.start, end: note.end, notes: [note] });
	}
	return chords;
}

/** The cheapest octave for each chord. Of plans that cost the same, it takes the one that presses latest. */
function chooseOctaves(chords: readonly Chord<PartNote>[], map: NoteMap): number[] {
	const presses = map.octaveStep === 0 ? 0 : map.octavePresses;
	const octaves = Array.from({ length: 2 * presses + 1 }, (_, index) => index - presses);

	let costs = octaves.map((octave) => Math.abs(octave) * FIRST_OCTAVE_COST);
	/** For each chord and each octave it can be played at, the place in `octaves` of the chord before it. */
	const cameFrom: number[][] = [];
	chords.forEach((chord, index) => {
		const before = chords[index - 1];
		const pressCost = before && chord.start - before.start < PRESS_SECONDS ? HURRIED_PRESS_COST : PRESS_COST;
		const sources: number[] = [];
		costs = octaves.map((octave, to) => {
			let source = to;
			let cost = costs[to];
			if (before) {
				octaves.forEach((from, place) => {
					const total = costs[place] + Math.abs(octave - from) * pressCost;
					if (total < cost || (total === cost && source === to)) {
						cost = total;
						source = place;
					}
				});
			}
			sources.push(source);
			const moved = chord.notes.filter(({ pitch }) => keyOfNote(map, octave, pitch) === undefined).length;
			return cost + moved * MOVED_NOTE_COST;
		});
		cameFrom.push(sources);
	});

	const chosen: number[] = [];
	let place = costs.indexOf(Math.min(...costs));
	for (const sources of cameFrom.toReversed()) {
		chosen.push(octaves[place]);
		place = sources[place];
	}
	return chosen.reverse();
}

function placeNote<T extends PartNote>(note: T, octave: number, map: NoteMap): PlannedNote<T> {
	const distance = note.pitch - lowestNoteAt(map, octave);
	let moved = 0;
	if (distance < 0) moved = Math.ceil(-distance / 12);
	else if (distance >= KEY_COUNT) moved = -Math.ceil((distance - KEY_COUNT + 1) / 12);
	return { note, key: distance + moved * 12, octave, moved };
}

/**
 * Plans which key to press for each note of a part, and when to press the octave buttons. It moves as few notes as it
 * can and presses as rarely as it can. A note is moved when no octave reaches it, when its chord is wider than the
 * keys, or when it stands alone and reaching it costs too many presses or too quick a one.
 */
export function planOctaves<T extends PartNote>(part: readonly T[], map: NoteMap): OctavePlan<T> {
	const chords = groupChords(part);
	const octaves = chooseOctaves(chords, map);
	const changes: OctaveChange[] = [];
	const notes: PlannedNote<T>[] = [];
	chords.forEach((chord, index) => {
		const before = chords[index - 1];
		if (before && octaves[index - 1] !== octaves[index]) {
			const latest = Math.max(before.start, chord.start - PRESS_LEAD_SECONDS);
			changes.push({ time: Math.min(before.end, latest), from: octaves[index - 1], to: octaves[index] });
		}
		for (const note of chord.notes) notes.push(placeNote(note, octaves[index], map));
	});
	return { firstOctave: octaves[0] ?? 0, changes, notes, movedCount: notes.filter(({ moved }) => moved !== 0).length };
}

/** The octave the keys should be at, `time` seconds into the song. */
export const octaveAt = ({ firstOctave, changes }: Pick<OctavePlan, 'firstOctave' | 'changes'>, time: number): number =>
	changes.findLast((change) => change.time <= time)?.to ?? firstOctave;
