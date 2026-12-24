/** The FM-1's keys, 16 white and 11 black, numbered from 0 at the lowest. */
export const KEY_COUNT = 27;

/** The notes a firmware sends from the FM-1's keys. */
export type NoteMap = {
	/** The MIDI note the lowest key sends before any octave press. */
	readonly lowestNote: number;
	/** How many semitones one press of OCT + moves the keys. 0 when the octave buttons do something else. */
	readonly octaveStep: number;
	/** How many times each octave button can be pressed from the middle. */
	readonly octavePresses: number;
};

/** M-VAVE's own firmware. */
export const STOCK_NOTE_MAP: NoteMap = { lowestNote: 53, octaveStep: 12, octavePresses: 3 };

/** Backline's synth tracks. Its Drums track sends drum notes instead, and its scales can change what a key sends. */
export const BACKLINE_NOTE_MAP: NoteMap = { lowestNote: 53, octaveStep: 12, octavePresses: 3 };

/** The note the lowest key sends after `octave` presses of OCT +, or of OCT − when it is below 0. */
export const lowestNoteAt = ({ lowestNote, octaveStep }: NoteMap, octave: number): number =>
	lowestNote + octaveStep * octave;

/** The key that sends a note at an octave, or `undefined` when none does. */
export function keyOfNote(map: NoteMap, octave: number, pitch: number): number | undefined {
	const key = pitch - lowestNoteAt(map, octave);
	return key >= 0 && key < KEY_COUNT ? key : undefined;
}
