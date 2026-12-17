/**
 * A person's saved drills, takes and settings. They live in their own browser and are never sent anywhere.
 *
 * Everything here is a pure function over `PracticeData`: pass the data in, get new data back. Saving is in
 * `progress-store.ts`.
 *
 * A drill can be saved, and that is all: nothing is due, and playing a drill never saves or removes it.
 */

import type { Tag } from './concepts/types';

/** A calendar day in the person's own time zone, as `YYYY-MM-DD`. */
export type Day = string;

export type Instrument = 'keys' | 'pad' | 'guitar' | 'ukulele';

/** One play-through of a drill. */
export type Take = {
	drillId: string;
	/** The instrument it was played on. For an ear drill, the one its questions sounded on. */
	instrument: Instrument;
	/** 0 for an ear drill, which has no tempo. */
	bpm: number;
	/** When it finished, in milliseconds since 1970. */
	time: number;
	/** 0 to 1, or `null` when the take was not graded. */
	score: number | null;
	/** The one hand played, in a two-hand drill where the app played the other. Left out when both hands played. */
	hands?: 'left' | 'right';
};

export type PracticeSettings = {
	/** The instrument the concept pages show. Starts on keys. */
	instrument: Instrument;
	/** Milliseconds taken off every played note before grading, to make up for input delay. */
	timingOffset: number;
	/** Draw a treble staff above guitar tab. Off until the person switches it on. */
	staffAboveTab: boolean;
	guitar: GuitarSettings;
	/** The Library's topic sections the person closed. Every section starts open. */
	closedTopics: Tag[];
	/** The topics a card session draws from. Starts on every topic. */
	cardTopics: Tag[] | 'all';
	/** How many cards a session holds. Starts on 20. */
	sessionSize: SessionSize;
};

export const SESSION_SIZES = [10, 20, 40] as const;
export type SessionSize = (typeof SESSION_SIZES)[number];

/** 1 is Missed it, FSRS's Again. 3 is Got it, FSRS's Good. */
export type Grade = 1 | 3;

/** One answer to one card. */
export type Review = {
	card: string;
	/** When it was graded, in milliseconds since 1970. */
	time: number;
	grade: Grade;
};

/**
 * What a card's reviews left behind, saved only for a card whose oldest reviews were dropped to keep the list short.
 * Replaying the card's kept reviews from here gives the same memory state as replaying every review it ever had.
 */
export type CardMemory = {
	/** FSRS stability, in days. */
	stability: number;
	/** FSRS difficulty, 1 to 10. */
	difficulty: number;
	/** FSRS's learning state: 1 learning, 2 review, 3 relearning. */
	state: 1 | 2 | 3;
	/** Learning or relearning steps passed, which FSRS counts in its learning state. */
	steps: number;
	reps: number;
	lapses: number;
	/** The time of the last review, in milliseconds since 1970. */
	last: number;
	/** How many times the card was graded Got it. */
	gotIt: number;
	/** The grade of the last review. */
	lastGrade: Grade;
};

/** How the guitar view draws a drill. */
export type GuitarSettings = {
	/** Mirror the fretboard, with the nut on the right. */
	leftHanded: boolean;
	/** Write each note's name in its dot on the fretboard. */
	dotNames: boolean;
	/** Write each note's name under its fret number in the tab. */
	tabNames: boolean;
	/** Draw the pick strokes a drill marks over its tab. */
	strokes: boolean;
	/** Show where a find the note drill's note is on beat 3. Off, it shows once the bar is over. */
	showPlace: boolean;
	/** Ask the sharp and flat notes in a find the note drill. */
	accidentals: boolean;
};

export const DEFAULT_GUITAR: Readonly<GuitarSettings> = {
	leftHanded: false,
	dotNames: true,
	tabNames: true,
	strokes: true,
	showPlace: true,
	accidentals: false
};

export type PracticeData = {
	/**
	 * Format version. Raise it and add a step to `migrate` in `progress-store.ts` when the shape changes.
	 * Version 1 also held the start day of a week-by-week course, which tracks replaced. Version 2 held a schedule
	 * of due days, which saved drills replaced. Version 3 had no card reviews.
	 */
	version: 4;
	/** Saved drill ids, newest first. */
	saved: string[];
	/** Newest first. */
	takes: Take[];
	/** Every card answer, oldest first. Capped at `REVIEWS_KEPT`: older ones fold into `cardBase`. */
	reviews: Review[];
	/** Each card's memory before its oldest kept review, by card id. Empty until the reviews pass the cap. */
	cardBase: Record<string, CardMemory>;
	settings: PracticeSettings;
};

/** A take scoring below this was rough: the advice after it is to slow down. */
export const ROUGH_BELOW = 0.6;
/** A take scoring this or more was clean: the advice after it is to speed up. */
export const CLEAN_FROM = 0.85;
/** How many takes are kept. The oldest are dropped first. */
export const TAKES_KEPT = 500;
/** How many card reviews are kept. Older ones fold into `cardBase`, so nothing they taught is lost. */
export const REVIEWS_KEPT = 20_000;
/** How many different drills the Recently played list shows. */
export const RECENT_SHOWN = 10;

export const emptyPractice = (): PracticeData => ({
	version: 4,
	saved: [],
	takes: [],
	reviews: [],
	cardBase: {},
	settings: {
		instrument: 'keys',
		timingOffset: 0,
		staffAboveTab: false,
		guitar: { ...DEFAULT_GUITAR },
		closedTopics: [],
		cardTopics: 'all',
		sessionSize: 20
	}
});

/** Close or open the Library's sections. Topics are kept in no order and once each. */
export const setClosedTopics = (data: PracticeData, closedTopics: readonly Tag[]): PracticeData => ({
	...data,
	settings: { ...data.settings, closedTopics: [...new Set(closedTopics)] }
});

/** Pick the topics a card session draws from: every topic, or some. Topics are kept in no order and once each. */
export const setCardTopics = (data: PracticeData, cardTopics: readonly Tag[] | 'all'): PracticeData => ({
	...data,
	settings: { ...data.settings, cardTopics: cardTopics === 'all' ? 'all' : [...new Set(cardTopics)] }
});

/** Pick how many cards a session holds. */
export const setSessionSize = (data: PracticeData, sessionSize: SessionSize): PracticeData => ({
	...data,
	settings: { ...data.settings, sessionSize }
});

/** Switch the treble staff above guitar tab on or off. */
export const setStaffAboveTab = (data: PracticeData, on: boolean): PracticeData => ({
	...data,
	settings: { ...data.settings, staffAboveTab: on }
});

/** Pick the instrument every concept page opens on. */
export const setInstrument = (data: PracticeData, instrument: Instrument): PracticeData => ({
	...data,
	settings: { ...data.settings, instrument }
});

/** Change some of the guitar view's switches. */
export const setGuitar = (data: PracticeData, change: Partial<GuitarSettings>): PracticeData => ({
	...data,
	settings: { ...data.settings, guitar: { ...data.settings.guitar, ...change } }
});

/** The calendar day of a date, in the time zone of the device. */
export const toDay = (date: Date): Day => {
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** Save a drill, as the newest. A drill already saved moves to the top. */
export const saveDrill = (data: PracticeData, drillId: string): PracticeData => ({
	...data,
	saved: [drillId, ...data.saved.filter((id) => id !== drillId)]
});

/** Remove a saved drill. Its takes are kept. */
export const removeSaved = (data: PracticeData, drillId: string): PracticeData => ({
	...data,
	saved: data.saved.filter((id) => id !== drillId)
});

export const isSaved = (data: PracticeData, drillId: string): boolean => data.saved.includes(drillId);

/** Save a take. Playing a drill never saves or removes it. */
export const recordTake = (data: PracticeData, take: Take): PracticeData => ({
	...data,
	takes: [take, ...data.takes].slice(0, TAKES_KEPT)
});

/** The last `count` different drills that have a take, the most recently played first. */
export const recentDrills = (data: PracticeData, count = RECENT_SHOWN): string[] =>
	[...new Set(data.takes.map((take) => take.drillId))].slice(0, count);

/** The most recent take of a drill, if there is one. */
export const lastTake = (data: PracticeData, drillId: string): Take | undefined =>
	data.takes.find((take) => take.drillId === drillId);

/** The best graded score for a drill, or `null` if it has no graded take. A take played with one hand never counts. */
export const bestScore = (data: PracticeData, drillId: string): number | null => {
	const scores = data.takes.flatMap((take) =>
		take.drillId === drillId && take.score !== null && take.hands === undefined ? [take.score] : []
	);
	return scores.length ? Math.max(...scores) : null;
};
