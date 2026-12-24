/** A MIDI file of one track at 120 BPM, with one quarter note for each pitch. */
export function midiBytes(pitches: readonly number[]): Uint8Array<ArrayBuffer> {
	const track = [...pitches.flatMap((pitch) => [0, 0x90, pitch, 100, 96, 0x80, pitch, 0]), 0, 0xff, 0x2f, 0];
	const length = [24, 16, 8, 0].map((shift) => (track.length >> shift) & 0xff);
	const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, 0x4d, 0x54, 0x72, 0x6b, ...length];
	return Uint8Array.from([...header, ...track]);
}
