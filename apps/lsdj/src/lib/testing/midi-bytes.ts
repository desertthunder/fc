/** A MIDI file of one track with one note, a quarter note long. */
export const oneNoteFile = (pitch: number): Uint8Array => {
	const track = [0, 0x90, pitch, 100, 96, 0x80, pitch, 0, 0, 0xff, 0x2f, 0];
	const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, 0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, track.length];
	return Uint8Array.from([...header, ...track]);
};
