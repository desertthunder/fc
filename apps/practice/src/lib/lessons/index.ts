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
import { noteValuesAndRests, swingAndShuffle, syncopation, timeSignatures } from './rhythm-concepts';
import type { Lesson, LessonDrill } from './types';

export type * from './types';

/** Every lesson. Concepts are put together from them in `concepts/index.ts`. */
export const LESSONS: readonly Lesson[] = [
	melodyMoves,
	majorScale,
	minorScales,
	chordsInAKey,
	fourChords,
	smoothChanges,
	modes,
	seventhChords,
	pentatonicAndBlues,
	feelingTheGrid,
	sticksWarmUps,
	diddlesAndRolls,
	flamsAndDrags,
	noteValuesAndRests,
	timeSignatures,
	syncopation,
	swingAndShuffle,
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
	artificialHarmonics,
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
];

export const findLesson = (id: string): Lesson | undefined => LESSONS.find((lesson) => lesson.id === id);

const DRILLS: ReadonlyMap<string, LessonDrill> = new Map(
	LESSONS.flatMap((lesson) => lesson.drills.map((drill) => [drill.id, drill] as const))
);

/**
 * Find a drill by its whole id, such as `melody-moves/sequence-down`. The part before the slash is only part of the
 * id: it does not have to name the lesson or concept the drill is in.
 */
export const findDrill = (id: string): LessonDrill | undefined => DRILLS.get(id);

export const drillIds = (lesson: Lesson): string[] => lesson.drills.map((drill) => drill.id);
