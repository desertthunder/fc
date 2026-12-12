import { type Path, voicePath } from './path';

/** Note names as Strudel reads them, spelled with flats. */
const NAMES = ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b'] as const;

/**
 * A MIDI note as Strudel writes it, where 60 is `c4`.
 *
 * @example strudelNote(61) // 'db4'
 */
export const strudelNote = (midi: number): string => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;

/**
 * The path as one line of Strudel that plays each voiced chord for a bar, such as
 * `note("<[db3,f3,ab3] [c3,eb3,ab3]>")`.
 *
 * The notes are written out, so the voicing is the one the lattice plays. An empty path gives `silence`.
 *
 * @param origin Pitch class at the lattice's `(0, 0)`.
 */
export const strudelExport = (path: Path, origin = 0): string => {
	if (path.length === 0) return 'silence';
	const chords = voicePath(path, origin).map((notes) => `[${notes.map(strudelNote).join(',')}]`);
	return `note("<${chords.join(' ')}>")`;
};
