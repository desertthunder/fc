import type { Drill, DrillEvent } from '@fc/drills';
import { pitchClass } from '@fc/theory';
import type { StaffChord } from '@fc/ui';

/** Pitch classes of the natural letters, which a spelled name is counted from. */
const LETTERS: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/**
 * A MIDI note written as the staff reads it, with the octave counted from its letter, so B♯3 and C4 stay apart.
 *
 * @example spellPitch(61, 'D♭') // 'D♭4'
 */
export const spellPitch = (midi: number, name: string): string => {
	const alter = [...name.slice(1)].reduce((sum, sign) => sum + (sign === '♯' ? 1 : sign === '♭' ? -1 : 0), 0);
	const octave = Math.round((midi - LETTERS[name[0]] - alter) / 12) - 1;
	return `${name}${octave}`;
};

/** An event's notes as one staff chord, each spelled with the drill's note names. */
const staffChord = (event: DrillEvent, names: Drill['names']): StaffChord => ({
	pitches: event.midi.map((midi) => spellPitch(midi, names[pitchClass(midi)]))
});

/** Each bar's notes as staff chords, left to right. */
export const staffBars = (drill: Drill, bars: readonly (readonly { event: DrillEvent }[])[]): StaffChord[][] =>
	bars.map((bar) => bar.map(({ event }) => staffChord(event, drill.names)));

/** The clef a keys drill reads best on: bass when most of its notes are below middle C. */
export const clefFor = (drill: Drill): 'treble' | 'bass' => {
	const notes = drill.events.flatMap((event) => event.midi);
	const below = notes.filter((midi) => midi < 60).length;
	return below > notes.length / 2 ? 'bass' : 'treble';
};
