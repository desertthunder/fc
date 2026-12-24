import type { Note, Song } from '@fc/midi-file';

const MELODY =
	'E E F G G F E D C C D E E. D- D2 E E F G G F E D C C D E D. C- C2 D D E C D E- F- E C D E- F- E D C D g2 E E F G G F E D C C D E D. C- C2';
const MELODY_PITCHES: Readonly<Record<string, number>> = { g: 55, C: 60, D: 62, E: 64, F: 65, G: 67 };
/** The beats a note lasts, by the mark after its letter. A note with no mark lasts one beat. */
const MARK_BEATS: Readonly<Record<string, number>> = { '2': 2, '.': 1.5, '-': 0.5 };

/** The two bass notes of each bar. */
const BASS_BARS = [
	[48, 55],
	[43, 50],
	[48, 55],
	[43, 50],
	[48, 55],
	[43, 50],
	[48, 55],
	[43, 48],
	[43, 50],
	[48, 55],
	[43, 50],
	[45, 52],
	[48, 55],
	[43, 50],
	[48, 55],
	[43, 48]
] as const;
const BEATS_PER_BAR = 4;

const KICK = 36;
const SNARE = 38;
const CLOSED_HAT = 42;
const DRUM_CHANNEL = 9;
const DRUM_LENGTH = 0.2;

const melodyNotes = (): Note[] => {
	let beat = 0;
	return MELODY.split(' ').map((word) => {
		const beats = MARK_BEATS[word.slice(1)] ?? 1;
		const note = { pitch: MELODY_PITCHES[word.charAt(0)] ?? 60, start: beat, length: beats * 0.95, channel: 0 };
		beat += beats;
		return note;
	});
};

const bassNotes = (): Note[] =>
	BASS_BARS.flatMap((pitches, bar) =>
		pitches.map((pitch) => ({ pitch, start: bar * BEATS_PER_BAR, length: 3.8, channel: 0 }))
	);

/** A hat on every half beat, with a kick and a snare in turn on every second beat. */
const drumNotes = (): Note[] =>
	Array.from({ length: BASS_BARS.length * BEATS_PER_BAR * 2 }, (_, half) => half / 2).flatMap((start) => {
		const pitches = start % 2 === 0 ? [start % 4 === 0 ? KICK : SNARE, CLOSED_HAT] : [CLOSED_HAT];
		return pitches.map((pitch) => ({ pitch, start, length: DRUM_LENGTH, channel: DRUM_CHANNEL }));
	});

/** The song the site opens with, so there is something to enter before a file is added. */
export const EXAMPLE_SONG: Song = {
	name: 'Example: Ode to Joy',
	tracks: [
		{ name: 'Melody', channel: 0, notes: melodyNotes() },
		{ name: 'Bass', channel: 0, notes: bassNotes() },
		{ name: 'Drums', channel: DRUM_CHANNEL, notes: drumNotes() }
	],
	tempos: [{ beat: 0, bpm: 104 }],
	meters: [{ beat: 0, numerator: 4, denominator: 4 }],
	ticksPerBeat: 96
};
