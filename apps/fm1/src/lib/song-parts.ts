import type { Timeline } from './song-timeline';

/** What the player plays: a hand, split at middle C, or a track by its place in the song. */
export type Part = 'right' | 'left' | `track-${number}`;

const MIDDLE_C = 60;

/** Adds a number to each name after its first use, so that no two are the same. */
export const numberRepeats = (names: readonly string[]): string[] =>
	names.map((name, index) => {
		const uses = names.slice(0, index + 1).filter((other) => other === name).length;
		return uses > 1 ? `${name} (${uses})` : name;
	});

/** Whether a note belongs to a part. Drums are in no hand, only in their own track. */
export function isInPart(part: Part, trackIndex: number, isDrums: boolean, pitch: number): boolean {
	if (part === 'right') return !isDrums && pitch >= MIDDLE_C;
	if (part === 'left') return !isDrums && pitch < MIDDLE_C;
	return part === `track-${trackIndex}`;
}

/** The parts of a song that have notes, with the names to show. Drum tracks are left out unless there is nothing else. */
export function listParts({ tracks }: Timeline): { value: Part; label: string }[] {
	const hands = [
		{ value: 'right', label: 'Right hand (middle C and up)' },
		{ value: 'left', label: 'Left hand (below middle C)' }
	] as const;
	const names = numberRepeats(tracks.map(({ name }) => name));
	const hasPitches = tracks.some(({ isDrums }) => !isDrums);
	return [
		...hands.filter(({ value }) =>
			tracks.some(({ isDrums, notes }, index) => notes.some(({ pitch }) => isInPart(value, index, isDrums, pitch)))
		),
		...tracks.flatMap(({ isDrums }, index) =>
			isDrums && hasPitches ? [] : [{ value: `track-${index}` as const, label: names[index] }]
		)
	];
}

/** The part to start with: the first track that is not drums or, when all the notes are in one track, a hand. */
export function proposePart(timeline: Timeline): Part {
	const pitched = timeline.tracks.flatMap(({ isDrums }, index) => (isDrums ? [] : [index]));
	return pitched.length > 1 ? `track-${pitched[0]}` : listParts(timeline)[0].value;
}
