import { chordsInAKey, fourChords, seventhChords, smoothChanges } from './chords';
import { majorScale, melodyMoves, minorScales, modes, pentatonicAndBlues } from './melody-and-scales';
import { diddlesAndRolls, feelingTheGrid, flamsAndDrags, sticksWarmUps } from './rhythm';
import type { Lesson, LessonDrill, Track } from './types';

export type * from './types';

/**
 * The lessons, in two tracks. Someone can follow one track and ignore the other, or run both side by side.
 * Lessons are public and the same for everyone; what a person has done with them lives in `progress.ts`.
 */
export const TRACKS: readonly Track[] = [
	{
		id: 'keys',
		title: 'Keys',
		summary: 'Melody, scales and chords at a keyboard.',
		lessons: [
			melodyMoves,
			majorScale,
			minorScales,
			chordsInAKey,
			fourChords,
			smoothChanges,
			modes,
			seventhChords,
			pentatonicAndBlues
		]
	},
	{
		id: 'drums',
		title: 'Drums and rhythm',
		summary: 'Time, patterns and rudiments on a practice pad.',
		lessons: [feelingTheGrid, sticksWarmUps, diddlesAndRolls, flamsAndDrags]
	}
];

/** Every lesson, track by track. */
export const LESSONS: readonly Lesson[] = TRACKS.flatMap((track) => track.lessons);

export const findLesson = (id: string): Lesson | undefined => LESSONS.find((lesson) => lesson.id === id);

/** Find a drill by its full id, such as `melody-moves/sequence-down`. */
export const findDrill = (id: string): LessonDrill | undefined =>
	findLesson(id.split('/')[0])?.drills.find((drill) => drill.id === id);

/** The track a lesson or one of its drills belongs to, by lesson id or full drill id. */
export const trackOf = (id: string): Track | undefined =>
	TRACKS.find((track) => track.lessons.some((lesson) => lesson.id === id.split('/')[0]));

/** Where a lesson sits in its track, counting from 1. */
export const lessonNumber = (lesson: Lesson): number => (trackOf(lesson.id)?.lessons.indexOf(lesson) ?? 0) + 1;

export const drillIds = (lesson: Lesson): string[] => lesson.drills.map((drill) => drill.id);
