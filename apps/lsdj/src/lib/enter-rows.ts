import { LOWEST_PITCH } from './channel-rows';
import { type PhraseRow, toHex } from './lsdj-song';
import { line, type Press, type StepText } from './step-text';

/** A phrase row to fill in, and how to fill it in once the rows before it are done. */
export type RowEntry = {
	readonly row: number;
	readonly note?: string;
	readonly instrument?: number;
	readonly command?: string;
	readonly buttons: StepText;
};

/** What LSDj remembers of the notes entered on a channel, which decides what a tap of A puts in. */
export type NoteMemory = {
	last: PhraseRow | undefined;
	/** The last note of each noise instrument. LSDj brings it back when that instrument is picked. */
	readonly drumNotes: Map<number, string>;
};

const TAP: Press = { button: 'A' };

/** The presses that turn the note `from` into `to`: Up and Down move an octave, Left and Right a semitone. */
const changePresses = (from: number, to: number): Press[] => {
	const octaves = Math.round((to - from) / 12);
	const semitones = to - from - octaves * 12;
	const octavePress: Press = { hold: 'A', button: octaves > 0 ? 'Up' : 'Down', times: Math.abs(octaves) };
	const semitonePress: Press = { hold: 'A', button: semitones > 0 ? 'Right' : 'Left', times: Math.abs(semitones) };
	// LSDj has no note below its lowest one, so a change that would pass through there goes up first.
	const presses = from + octaves * 12 < LOWEST_PITCH ? [semitonePress, octavePress] : [octavePress, semitonePress];
	return presses.filter(({ times }) => times !== 0);
};

const drumButtons = (note: string, instrument: number, { last, drumNotes }: NoteMemory): StepText => {
	const known = drumNotes.get(instrument);
	if (instrument === last?.instrument) {
		return known === note ? [TAP] : line`${TAP}, then change it to this note`;
	}
	const number = toHex(instrument);
	if (known === undefined) {
		return line`${TAP}. In the instrument column, ${{ ...TAP, times: 2 }}, for new instrument ${number}. Then change the note to ${note}`;
	}
	return known === note
		? line`${TAP}, then change the instrument to ${number}`
		: line`${TAP}, then change the instrument to ${number} and the note to ${note}`;
};

const noteButtons = ({ note, pitch, instrument }: PhraseRow, memory: NoteMemory): StepText => {
	if (note === undefined) return [];
	if (!memory.last) return line`${TAP}, then change it to this note`;
	if (pitch === undefined || memory.last.pitch === undefined) return drumButtons(note, instrument ?? 0, memory);
	return [TAP, ...changePresses(memory.last.pitch, pitch).flatMap((press) => [', ', press])];
};

/** Lists the filled rows of a phrase with the buttons for each, and brings `memory` up to date. */
export const enterRows = (rows: readonly PhraseRow[], memory: NoteMemory): RowEntry[] =>
	rows.flatMap((cell, row) => {
		const { note, instrument, command } = cell;
		if (note === undefined && command === undefined) return [];
		const buttons = [...noteButtons(cell, memory)];
		if (command !== undefined) buttons.push(`${note === undefined ? 'S' : '. S'}et the command to ${command}`);
		if (note !== undefined) {
			memory.last = cell;
			if (cell.pitch === undefined && instrument !== undefined) memory.drumNotes.set(instrument, note);
		}
		return [
			{
				row,
				...(note !== undefined && { note }),
				...(instrument !== undefined && { instrument }),
				...(command !== undefined && { command }),
				buttons
			}
		];
	});
