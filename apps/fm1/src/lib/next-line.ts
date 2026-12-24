import { nextChords } from './falling-view';
import { writtenKey } from './key-lanes';
import type { Passage, PassageChange, PassageNote, Place } from './passage';

const LIST = new Intl.ListFormat('en-GB', { type: 'conjunction' });
/** The lowest key is an F, seven semitones below the C that note numbers count from. */
const LOWEST_KEY_TO_C = 7;
const TIMES = ['', '', ' twice', ' three times', ' four times', ' five times', ' six times'];

/** The octave button to press and how often, such as "OCT + twice". */
export const writePress = ({ from, to }: Pick<PassageChange, 'from' | 'to'>): string =>
	`OCT ${to > from ? '+' : '−'}${TIMES[Math.abs(to - from)]}`;

/** An octave with its sign, such as +1. */
export const writeOctave = (octave: number): string =>
	octave === 0 ? '0' : `${octave > 0 ? '+' : '−'}${Math.abs(octave)}`;

const writeChord = (notes: readonly PassageNote[]): string => {
	const keys = [...new Set(notes.flatMap(({ key }) => (key === undefined ? [] : [key])))];
	return LIST.format(new Set(keys.sort((one, two) => one - two).map(writtenKey)));
};

/** The next two chords by the names of their keys. Both are empty when the part has no more notes. */
export function writeNext(passage: Passage, place: Place): { first: string; then: string } {
	const [first, then] = nextChords(passage, place, 2).map(writeChord);
	return { first: first ?? '', then: then ?? '' };
}

/** When to press an octave button, such as "Press OCT + before bar 7." */
export const writeChange = (change: PassageChange): string =>
	`Press ${writePress(change)} ${change.isOnBarLine ? 'before' : 'in'} bar ${change.bar}.`;

/** A MIDI note's name with its octave, such as F♯3. Middle C is C4. */
export const writePitch = (pitch: number): string =>
	`${writtenKey((pitch + LOWEST_KEY_TO_C) % 12)}${Math.floor(pitch / 12) - 1}`;
