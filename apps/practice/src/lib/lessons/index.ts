import { chordsInAKey, fourChords, seventhChords, smoothChanges } from './chords';
import { majorScale, melodyMoves, minorScales, modes, pentatonicAndBlues } from './melody-and-scales';
import { diddlesAndRolls, feelingTheGrid, flamsAndDrags, sticksWarmUps } from './rhythm';
import type { Course, Lesson, LessonDrill } from './types';

export type * from './types';

/**
 * The course: one lesson a week, in order. Keys and pad alternate early on so both get regular work.
 * Lessons are public and the same for everyone; what a person has done with them lives in `progress.ts`.
 */
export const COURSE: Course = {
	id: 'basics',
	title: 'Basics',
	lessons: [
		melodyMoves,
		feelingTheGrid,
		majorScale,
		sticksWarmUps,
		minorScales,
		chordsInAKey,
		fourChords,
		diddlesAndRolls,
		smoothChanges,
		modes,
		seventhChords,
		flamsAndDrags,
		pentatonicAndBlues
	]
};

export const findLesson = (id: string): Lesson | undefined => COURSE.lessons.find((lesson) => lesson.id === id);

/** Find a drill by its full id, such as `melody-moves/sequence-down`. */
export const findDrill = (id: string): LessonDrill | undefined =>
	findLesson(id.split('/')[0])?.drills.find((drill) => drill.id === id);

/** The lesson for a week of the course, from 0. Past the last week it stays on the last lesson. */
export const lessonForWeek = (week: number): Lesson =>
	COURSE.lessons[Math.min(Math.max(0, week), COURSE.lessons.length - 1)];

export const drillIds = (lesson: Lesson): string[] => lesson.drills.map((drill) => drill.id);
