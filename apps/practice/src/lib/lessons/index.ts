import {
	chordsInAKeyOnGuitar,
	fivePositionsOfThePentatonic,
	fiveShapesOfOneChord,
	howAChordIsBuilt,
	intervalsOnTheNeck,
	majorScalePositions,
	minorScaleAndRelativeMinor,
	notesOnTheNeck,
	sevenChordsUpTheNeck,
	thirdsAndSixths,
	triadsOnTheTopThreeStrings
} from './guitar-concepts';
import {
	artificialHarmonics,
	barreChords,
	bendsAndVibrato,
	fingerpickingPatterns,
	firstChords,
	hammerOnsPullOffsAndSlides,
	minorPentatonic,
	naturalHarmonics,
	neckAndOpenStrings,
	octavesAndTremoloPicking,
	pickingAcrossStrings,
	pickingDownAndUp,
	powerChords,
	sixteenthStrums,
	strumming
} from './guitar-playing';
import { chordsInAKey, fourChords, seventhChords, smoothChanges } from './chords';
import { majorScale, melodyMoves, minorScales, modes, pentatonicAndBlues } from './melody-and-scales';
import { diddlesAndRolls, feelingTheGrid, flamsAndDrags, sticksWarmUps } from './rhythm';
import type { Lesson, LessonDrill, Track } from './types';

export type * from './types';

/**
 * Every track, in the order the Lessons page lists them, including tracks with no lessons yet. Someone can follow one
 * track and ignore the rest, or run several side by side. Lessons are public and the same for everyone; what a person
 * has done with them lives in `progress.ts`.
 */
export const EVERY_TRACK: readonly Track[] = [
	{
		id: 'keys',
		title: 'Keys',
		short: 'keys',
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
		short: 'drums',
		summary: 'Time, patterns and rudiments on a practice pad.',
		lessons: [feelingTheGrid, sticksWarmUps, diddlesAndRolls, flamsAndDrags]
	},
	{
		id: 'guitar-playing',
		title: 'Guitar: playing',
		short: 'playing',
		summary: 'Technique for both hands, from the open strings to harmonics.',
		lessons: [
			neckAndOpenStrings,
			pickingDownAndUp,
			firstChords,
			strumming,
			sixteenthStrums,
			powerChords,
			minorPentatonic,
			hammerOnsPullOffsAndSlides,
			bendsAndVibrato,
			barreChords,
			octavesAndTremoloPicking,
			pickingAcrossStrings,
			fingerpickingPatterns,
			naturalHarmonics,
			artificialHarmonics
		]
	},
	{
		id: 'guitar-concepts',
		title: 'Guitar: concepts',
		short: 'concepts',
		summary: 'How intervals, chords, scales and keys lie on the neck.',
		lessons: [
			chordsInAKeyOnGuitar,
			intervalsOnTheNeck,
			notesOnTheNeck,
			howAChordIsBuilt,
			fiveShapesOfOneChord,
			fivePositionsOfThePentatonic,
			majorScalePositions,
			minorScaleAndRelativeMinor,
			sevenChordsUpTheNeck,
			triadsOnTheTopThreeStrings,
			thirdsAndSixths
		]
	}
];

/** The tracks that have at least one lesson. A track with none yet is not shown anywhere. */
export const shownTracks = (tracks: readonly Track[]): Track[] => tracks.filter((track) => track.lessons.length > 0);

/** The tracks the site shows. */
export const TRACKS: readonly Track[] = shownTracks(EVERY_TRACK);

/** Every lesson, track by track. */
export const LESSONS: readonly Lesson[] = TRACKS.flatMap((track) => track.lessons);

export const findLesson = (id: string): Lesson | undefined => LESSONS.find((lesson) => lesson.id === id);

const DRILLS: ReadonlyMap<string, LessonDrill> = new Map(
	LESSONS.flatMap((lesson) => lesson.drills.map((drill) => [drill.id, drill] as const))
);

/**
 * Find a drill by its whole id, such as `melody-moves/sequence-down`. The part before the slash is only part of the
 * id: it does not have to name the lesson or concept the drill is in.
 */
export const findDrill = (id: string): LessonDrill | undefined => DRILLS.get(id);

/** The track a lesson or one of its drills belongs to, by lesson id or full drill id. */
export const trackOf = (id: string): Track | undefined =>
	TRACKS.find((track) => track.lessons.some((lesson) => lesson.id === id.split('/')[0]));

/** Where a lesson sits in its track, counting from 1. */
export const lessonNumber = (lesson: Lesson): number => (trackOf(lesson.id)?.lessons.indexOf(lesson) ?? 0) + 1;

/** The lesson another one builds on, with the line its card shows, such as `Needs playing lesson 7`. */
export const prerequisite = (
	lesson: Lesson,
	tracks: readonly Track[] = TRACKS
): { id: string; label: string } | undefined => {
	if (!lesson.needs) return undefined;
	for (const track of tracks) {
		const index = track.lessons.findIndex((other) => other.id === lesson.needs);
		if (index !== -1) return { id: lesson.needs, label: `Needs ${track.short} lesson ${index + 1}` };
	}
	return undefined;
};

export const drillIds = (lesson: Lesson): string[] => lesson.drills.map((drill) => drill.id);
