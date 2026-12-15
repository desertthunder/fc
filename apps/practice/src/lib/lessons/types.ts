import type { DrillSettings } from '@fc/drills';
import type { Instrument } from '../progress';

/** Something a lesson's text relies on. Every source has been opened and read. */
export type Source = {
	title: string;
	/** Who wrote it, when the page says. */
	author?: string;
	/** The book or site it is part of. */
	publisher: string;
	url: string;
};

export type Paragraph = {
	text: string;
	/** The sources this paragraph draws on, as numbers counting from 1 in the lesson's `sources`. */
	cites?: number[];
};

export type Section = {
	/** Left out for the opening section. */
	heading?: string;
	paragraphs: Paragraph[];
};

/** One drill of a lesson. */
export type LessonDrill = {
	/** Stable id, `lesson-id/drill-id`. Saved takes and schedules refer to it, so never change one that has shipped. */
	id: string;
	title: string;
	/** One or two sentences on what to listen or watch for. */
	note: string;
	instrument: Instrument;
	/** Suggested tempo. */
	bpm: number;
	settings: DrillSettings;
};

/** One idea, explained briefly with sources, and the drills that work on it. */
export type Lesson = {
	/** Stable id, used in the address of the lesson's page. */
	id: string;
	title: string;
	/** One line for lists. */
	summary: string;
	sections: Section[];
	sources: Source[];
	drills: LessonDrill[];
	/**
	 * Id of a lesson in another track that this one builds on, such as a concepts lesson that needs a playing lesson.
	 * Its card links to that lesson. It never stops anyone opening this one.
	 */
	needs?: string;
};

export type TrackId = 'keys' | 'drums' | 'guitar-playing' | 'guitar-concepts';

/**
 * The lessons for one instrument, in the order they are meant to be taken. There is no timetable: each person goes
 * at their own pace.
 */
export type Track = {
	id: TrackId;
	title: string;
	/** The track's name inside a sentence, as in "Needs playing lesson 7". */
	short: string;
	/** One line for lists. */
	summary: string;
	lessons: Lesson[];
};
