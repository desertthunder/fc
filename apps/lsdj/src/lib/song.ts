/** A note. Its times are in beats, and a beat is a quarter note. */
export type Note = {
	/** The MIDI note number, 0 to 127. */
	readonly pitch: number;
	readonly start: number;
	readonly length: number;
	/** The MIDI channel, 0 to 15. Drums are usually on 9. */
	readonly channel: number;
};

/** The notes of one channel of a MIDI track, sorted by start and then by pitch. */
export type Track = { readonly name: string; readonly channel: number; readonly notes: readonly Note[] };

export type Tempo = { readonly beat: number; readonly bpm: number };

/** A time signature, from `beat` on. */
export type Meter = { readonly beat: number; readonly numerator: number; readonly denominator: number };

export type Song = {
	readonly name: string;
	readonly tracks: readonly Track[];
	/** Sorted by beat, with one at beat 0 and no two at the same beat. */
	readonly tempos: readonly Tempo[];
	/** Sorted by beat, with one at beat 0 and no two at the same beat. */
	readonly meters: readonly Meter[];
	/** How finely the file divides a beat. */
	readonly ticksPerBeat: number;
};
