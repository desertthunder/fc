import {
	KEY_NAMES,
	latticeTriad,
	type LatticeTriangle,
	type NoteNames,
	noteNames,
	pitchClass,
	SCALES
} from '@fc/theory';
import { strudelExport } from './export';
import { type Path, pathTriads, voicePath } from './path';

/** Steps in one bar, and so in one chord of the loop. */
export const STEPS_PER_BAR = 16;

/** A tonic as a pitch class, 0 (C) to 11 (B), and a major or minor scale. */
export type Key = { readonly tonic: number; readonly scale: 'major' | 'minor' };

/** The parts that play under the chords. Each can be turned off. */
export type Backing = { readonly drums: boolean; readonly arp: boolean; readonly pad: boolean };

/** What the Tonnetz screen plays: the path, looped one chord per bar, with its backing. */
export type Progression = {
	readonly path: Path;
	/** Pitch class at the lattice's `(0, 0)`. */
	readonly origin: number;
	readonly bpm: number;
	readonly backing: Backing;
};

export type Sound = 'chord' | 'pad' | 'arp' | 'kick' | 'clap' | 'hat';

/** One sound that starts on a step. Drums carry no notes. */
export type ProgressionEvent = {
	readonly sound: Sound;
	/** MIDI notes, lowest first. */
	readonly notes: readonly number[];
	/** How many steps it holds for. */
	readonly steps: number;
};

const DRUMS: Readonly<Record<number, readonly Sound[]>> = {
	0: ['kick'],
	2: ['hat'],
	4: ['kick', 'clap'],
	6: ['hat'],
	8: ['kick'],
	10: ['hat'],
	12: ['kick', 'clap'],
	14: ['hat']
};

/**
 * What sounds at a step, counting from 0 at the start of the loop. Each bar plays the next chord of the path, struck
 * at its first step and held for the bar. The pad holds the same notes an octave down, the arp walks the chord in
 * eighth notes an octave up, and the drums keep four to the bar.
 */
export const eventsAt = (progression: Progression, step: number): ProgressionEvent[] => {
	const { path, origin, backing } = progression;
	if (path.length === 0 || step < 0) return [];
	const notes = voicePath(path, origin)[Math.floor(step / STEPS_PER_BAR) % path.length];
	const at = step % STEPS_PER_BAR;
	const events: ProgressionEvent[] = [];
	if (at === 0) {
		events.push({ sound: 'chord', notes, steps: STEPS_PER_BAR });
		if (backing.pad) events.push({ sound: 'pad', notes: notes.map((note) => note - 12), steps: STEPS_PER_BAR });
	}
	if (backing.arp && at % 2 === 0) {
		const walk = [notes[0], notes[1], notes[2], notes[1]];
		events.push({ sound: 'arp', notes: [walk[(at / 2) % walk.length] + 12], steps: 2 });
	}
	if (backing.drums) for (const sound of DRUMS[at] ?? []) events.push({ sound, notes: [], steps: 1 });
	return events;
};

/** Pitch classes of the key's scale. */
export const keyPitchClasses = (key: Key): number[] =>
	SCALES[key.scale].intervals.map((interval) => pitchClass(key.tonic + interval));

/** How the key's notes are spelled, so a flat key names its notes with flats. */
export const keyNames = (key: Key): NoteNames => noteNames(key.tonic, SCALES[key.scale].intervals);

/** The key's name, such as "D♭ major". */
export const keyName = (key: Key): string => `${KEY_NAMES[pitchClass(key.tonic)]} ${key.scale}`;

/** The notes of a chord that are not in the key, as pitch classes. */
export const outsideKey = (triangle: LatticeTriangle, key: Key, origin = 0): number[] => {
	const scale = keyPitchClasses(key);
	return latticeTriad(triangle, origin).pitchClasses.filter((pc) => !scale.includes(pc));
};

/**
 * The code panel's text: a comment naming the chords, the tempo as cycles per minute so one cycle is one bar, and
 * the export.
 */
export const progressionCode = (progression: Progression, key: Key): string => {
	const { path, origin, bpm } = progression;
	const names = keyNames(key);
	const chords = pathTriads(path, origin).map((triad) => names[triad.root] + triad.quality);
	const title = chords.length > 0 ? `${chords.join(' → ')}, ` : '';
	return `/** tonnetz: ${title}${keyName(key)} at ${bpm} */\nsetcpm(${bpm}/4)\n\n${strudelExport(path, origin)}`;
};
