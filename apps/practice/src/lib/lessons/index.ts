import {
	chordsInAKeyOnGuitar,
	fiveShapesOfOneChord,
	howAChordIsBuilt,
	intervalsOnTheNeck,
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
import { melodyMoves, modes } from './melody-and-scales';
import { diddlesAndRolls, feelingTheGrid, flamsAndDrags, sticksWarmUps } from './rhythm';
import { noteValuesAndRests, swingAndShuffle, syncopation, timeSignatures } from './rhythm-concepts';
import type { Lesson } from './types';

export type * from './types';

/** Every lesson. Concepts are put together from them in `concepts/index.ts`. */
export const LESSONS: readonly Lesson[] = [
	melodyMoves,
	chordsInAKey,
	fourChords,
	smoothChanges,
	modes,
	seventhChords,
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
	sevenChordsUpTheNeck,
	triadsOnTheTopThreeStrings,
	thirdsAndSixths
];

export const findLesson = (id: string): Lesson | undefined => LESSONS.find((lesson) => lesson.id === id);

export const drillIds = (lesson: Lesson): string[] => lesson.drills.map((drill) => drill.id);
