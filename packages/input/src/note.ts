/** Where a note came from. `pointer` is for on-screen keys, which report through the same interface. */
export type NoteSource = 'midi' | 'keyboard' | 'pointer';

/** A key going down or coming up. */
export type NoteEvent = {
	type: 'on' | 'off';
	/** MIDI note number. */
	midi: number;
	/** When it happened, on the `performance.now()` clock in milliseconds. */
	time: number;
	source: NoteSource;
	/** How hard the key was hit, 1 to 127. Only MIDI keyboards report it. */
	velocity?: number;
	/** True for the tap key (the space bar), which counts as a hit in rhythm drills and should not sound a note. */
	tap?: boolean;
};

export type NoteListener = (note: NoteEvent) => void;
