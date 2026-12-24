import type { Meter, Note, Song, Tempo } from '@fc/midi-file';

/** A note for a test, in beats. */
export const note = (pitch: number, start: number, length = 1): Note => ({ pitch, start, length, channel: 0 });
/** A drum hit, which a MIDI file keeps on its tenth channel. */
export const drum = (pitch: number, start: number): Note => ({ pitch, start, length: 0.25, channel: 9 });

/** A song with a track for each part, in 4/4 at 120 BPM unless given. */
export const songOf = (
	parts: readonly (readonly Note[])[],
	{
		tempos = [{ beat: 0, bpm: 120 }],
		meters = [{ beat: 0, numerator: 4, denominator: 4 }]
	}: { tempos?: Tempo[]; meters?: Meter[] } = {}
): Song => ({
	name: 'test.mid',
	tracks: parts.map((notes, index) => ({ name: `Track ${index + 1}`, channel: notes[0]?.channel ?? 0, notes })),
	tempos,
	meters,
	ticksPerBeat: 96
});
