/** Semitone offsets from the root for each scale the apps know about. */
export const SCALES = {
	major: [0, 2, 4, 5, 7, 9, 11],
	minor: [0, 2, 3, 5, 7, 8, 10],
	dorian: [0, 2, 3, 5, 7, 9, 10],
	majorPentatonic: [0, 2, 4, 7, 9],
	minorPentatonic: [0, 3, 5, 7, 10]
} as const satisfies Record<string, readonly number[]>;

export type ScaleName = keyof typeof SCALES;

/**
 * Semitone offset of a scale step, counting from 0 and continuing into higher octaves.
 *
 * @example stepToSemitones('major', 7) // 12
 */
export const stepToSemitones = (scale: ScaleName, step: number): number => {
	const intervals = SCALES[scale];
	const size = intervals.length;
	const index = ((step % size) + size) % size;
	return intervals[index] + 12 * Math.floor(step / size);
};
