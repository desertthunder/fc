import { KEY_NAMES, pitchClass } from '@fc/theory';
import { BAR, type Grid, rowMidi } from './grid';

/** The sound layers that can be switched on and off. `rise` lifts the filter and plays nothing. */
export const LAYERS = ['kick', 'bass', 'hats', 'clap', 'pad', 'shimmer', 'rise'] as const;
export type Layer = (typeof LAYERS)[number];

/** A chord of the progression: its root in semitones from the tonic, and its quality. */
export type ProgressionChord = { readonly offset: number; readonly quality: 'major' | 'minor' };

/** The built-in progressions, one chord per bar. Their names are the chords in A minor. */
export const PROGRESSIONS = {
	uplift: [
		{ offset: 0, quality: 'minor' },
		{ offset: -4, quality: 'major' },
		{ offset: 3, quality: 'major' },
		{ offset: -2, quality: 'major' }
	],
	anthem: [
		{ offset: -4, quality: 'major' },
		{ offset: -2, quality: 'major' },
		{ offset: 0, quality: 'minor' },
		{ offset: 0, quality: 'minor' }
	],
	dusk: [
		{ offset: 0, quality: 'minor' },
		{ offset: -5, quality: 'minor' },
		{ offset: -4, quality: 'major' },
		{ offset: -2, quality: 'major' }
	],
	bright: [
		{ offset: 3, quality: 'major' },
		{ offset: -2, quality: 'major' },
		{ offset: 0, quality: 'minor' },
		{ offset: -4, quality: 'major' }
	]
} as const satisfies Record<string, readonly ProgressionChord[]>;

/** Everything but the grid that changes what a loop sounds like. */
export type Sound = {
	readonly bpm: number;
	/** Lead filter, 0 to 100. See {@link filterHz}. */
	readonly filter: number;
	/** Echo send, 0 to 100. */
	readonly echo: number;
	readonly layers: Readonly<Record<Layer, boolean>>;
	/** One to eight chords, one per bar. */
	readonly progression: readonly ProgressionChord[];
};

/** What a player plays and the export writes. */
export type Song = { readonly grid: Grid; readonly sound: Sound };

export const DEFAULT_SOUND: Sound = {
	bpm: 138,
	filter: 68,
	echo: 45,
	layers: { kick: true, bass: true, hats: true, clap: true, pad: true, shimmer: false, rise: false },
	progression: PROGRESSIONS.uplift
};

/** The lead filter's cutoff in Hz: 300 Hz at 0, rising to 9 kHz at 100. */
export const filterHz = (filter: number): number => 300 * 30 ** (filter / 100);

/** The pad's cutoff sits below the lead's. */
export const PAD_FILTER = 0.6;

/** Echo send level, 0 to 0.8. */
export const echoLevel = (echo: number): number => (echo / 100) * 0.8;

/** Echo time: three steps, in seconds. */
export const echoSeconds = (bpm: number): number => (60 / bpm / 4) * 3;

/** MIDI note of a chord's root in the bass, an octave under the lead's tonic. */
const chordRoot = (grid: Grid, chord: ProgressionChord): number => 36 + pitchClass(grid.key.tonic) + chord.offset;

const TRIADS = { major: [0, 4, 7], minor: [0, 3, 7] } as const;

/** The pad's notes for a chord, voiced from the lead's tonic octave. */
export const padNotes = (grid: Grid, chord: ProgressionChord): number[] =>
	TRIADS[chord.quality].map((interval) => chordRoot(grid, chord) + 12 + interval);

/** A chord's name in the grid's key, such as "Am" or "F". */
export const chordName = (grid: Grid, chord: ProgressionChord): string =>
	KEY_NAMES[pitchClass(grid.key.tonic + chord.offset)] + (chord.quality === 'minor' ? 'm' : '');

/** The chord sounding in the bar that holds step `i`. */
export const chordAt = (song: Song, i: number): ProgressionChord => {
	const chords = song.sound.progression;
	const bar = Math.floor(i / BAR);
	return chords[((bar % chords.length) + chords.length) % chords.length];
};

export type PitchedVoice = 'lead' | 'shimmer' | 'bass' | 'pad';
export type DrumVoice = 'kick' | 'clap' | 'hat' | 'openHat';

/**
 * One sound that starts on a step. `length` is in steps. `velocity` is 0 to 1 and only marks
 * accents: the player sets each voice's level.
 */
export type StepEvent =
	| { readonly voice: PitchedVoice; readonly midi: number; readonly velocity: number; readonly length: number }
	| { readonly voice: DrumVoice; readonly velocity: number; readonly length: number };

/**
 * The sounds that start at step `i`, counted from 0 since the loop started.
 *
 * The grid repeats every `grid.steps` steps, and the drums and the progression every bar of 16, so
 * a grid shorter or longer than a bar drifts against them. The player sounds exactly these, and the
 * export test checks that Strudel plays them too.
 */
export const eventsAt = (song: Song, i: number): StepEvent[] => {
	const { grid, sound } = song;
	const { layers } = sound;
	const beat = ((i % BAR) + BAR) % BAR;
	const events: StepEvent[] = [];

	if (layers.kick && beat % 4 === 0) events.push({ voice: 'kick', velocity: 1, length: 1 });
	if (layers.bass && beat % 4 !== 0) {
		events.push({ voice: 'bass', midi: chordRoot(grid, chordAt(song, i)), velocity: 1, length: 1 });
	}
	if (layers.clap && beat % 8 === 4) events.push({ voice: 'clap', velocity: 1, length: 1 });
	if (layers.hats) {
		events.push(
			beat % 4 === 2
				? { voice: 'openHat', velocity: 1, length: 1 }
				: { voice: 'hat', velocity: beat % 2 ? 0.6 : 1, length: 1 }
		);
	}
	if (layers.pad && beat === 0) {
		for (const midi of padNotes(grid, chordAt(song, i))) events.push({ voice: 'pad', midi, velocity: 1, length: BAR });
	}

	const step = ((i % grid.steps) + grid.steps) % grid.steps;
	const velocity = beat % 4 === 0 ? 1 : 0.85;
	for (const row of grid.cells[step]) {
		const midi = rowMidi(grid.key, row);
		events.push({ voice: 'lead', midi, velocity, length: 1 });
		if (layers.shimmer) events.push({ voice: 'shimmer', midi: midi + 12, velocity, length: 1 });
	}
	return events;
};
