/**
 * A person's practice schedule and history. It lives in their own browser and is never sent anywhere.
 *
 * Everything here is a pure function over `PracticeData`: pass the data in, get new data back. Saving is in
 * `progress-store.ts`.
 *
 * ## How scheduling works
 *
 * Every drill someone has added has a due day and an interval. Today shows the drills whose due day has arrived.
 * After a take the drill is given a new interval and comes back that many days later:
 *
 * - A rough take (score below `ROUGH_BELOW`) comes back tomorrow, and its interval starts again from one day.
 * - A clean take (score of `CLEAN_FROM` or more) doubles the interval, up to `LONGEST_INTERVAL` days.
 * - Anything in between, and any take that was not graded, keeps the interval it had.
 *
 * So a drill that keeps going badly stays in daily rotation, and one that keeps going well fades to once a month
 * without ever disappearing.
 */

/** A calendar day in the person's own time zone, as `YYYY-MM-DD`. */
export type Day = string;

export type Instrument = 'keys' | 'pad' | 'guitar' | 'ukulele';

/** One play-through of a drill. */
export type Take = {
	drillId: string;
	instrument: Instrument;
	bpm: number;
	/** When it finished, in milliseconds since 1970. */
	time: number;
	/** 0 to 1, or `null` when the take was not graded. */
	score: number | null;
};

/** When a drill is next due and how long it waits between visits. */
export type DrillSchedule = { due: Day; interval: number };

export type PracticeSettings = {
	/** Milliseconds taken off every played note before grading, to make up for input delay. */
	timingOffset: number;
};

export type PracticeData = {
	/** Format version. Raise it and add a step to `migrate` in `progress-store.ts` when the shape changes. */
	version: 1;
	course: {
		/** The day the course was started, or `null` if it has not been. */
		started: Day | null;
		/** Weeks moved forward (positive) or back (negative) by hand. */
		weekOffset: number;
	};
	/** Scheduled drills by id. */
	schedule: Record<string, DrillSchedule>;
	/** Newest first. */
	takes: Take[];
	settings: PracticeSettings;
};

/** A take scoring below this was rough: the drill comes back tomorrow. */
export const ROUGH_BELOW = 0.6;
/** A take scoring this or more was clean: the drill waits twice as long as last time. */
export const CLEAN_FROM = 0.85;
/** The interval a drill starts with, and returns to after a rough take, in days. */
export const FIRST_INTERVAL = 1;
/** No drill waits longer than this many days, however well it is going. */
export const LONGEST_INTERVAL = 30;
/** A new lesson's drills are spread across this many days, so they do not all land at once. */
export const SPREAD_DAYS = 7;
/** How many takes are kept. The oldest are dropped first. */
export const TAKES_KEPT = 500;

export const emptyPractice = (): PracticeData => ({
	version: 1,
	course: { started: null, weekOffset: 0 },
	schedule: {},
	takes: [],
	settings: { timingOffset: 0 }
});

/** The calendar day of a date, in the time zone of the device. */
export const toDay = (date: Date): Day => {
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const DAY_MS = 86_400_000;
/** Days are counted in UTC, where every day is 24 hours, so daylight saving changes can never shift a date. */
const dayNumber = (day: Day) => Date.parse(`${day}T00:00:00Z`) / DAY_MS;

/** The day `count` days after `day`. Negative counts go back. */
export const addDays = (day: Day, count: number): Day =>
	new Date((dayNumber(day) + count) * DAY_MS).toISOString().slice(0, 10);

/** Whole days from `from` to `to`. Negative when `to` is earlier. */
export const daysBetween = (from: Day, to: Day): number => dayNumber(to) - dayNumber(from);

/** Start the course today, unless it has been started already. */
export const startCourse = (data: PracticeData, today: Day): PracticeData =>
	data.course.started ? data : { ...data, course: { ...data.course, started: today } };

/**
 * The week of the course someone is in, from 0. It follows from the start day, moved by any weeks they have
 * stepped forward or back, and never goes below 0. Returns `null` before the course is started.
 */
export const currentWeek = (data: PracticeData, today: Day): number | null => {
	if (!data.course.started) return null;
	const elapsed = Math.floor(Math.max(0, daysBetween(data.course.started, today)) / 7);
	return Math.max(0, elapsed + data.course.weekOffset);
};

/** Move the current week forward or back by hand. It cannot go before the first week. */
export const moveWeek = (data: PracticeData, today: Day, by: number): PracticeData => {
	const week = currentWeek(data, today);
	if (week === null) return data;
	const target = Math.max(0, week + by);
	return { ...data, course: { ...data.course, weekOffset: data.course.weekOffset + (target - week) } };
};

/**
 * Put a lesson's drills on the schedule, spread across a week from today in the order given.
 * Drills that are already scheduled keep their place.
 */
export const scheduleDrills = (data: PracticeData, drillIds: readonly string[], today: Day): PracticeData => {
	const schedule = { ...data.schedule };
	drillIds.forEach((id, i) => {
		if (schedule[id]) return;
		const offset = Math.floor((i * SPREAD_DAYS) / drillIds.length);
		schedule[id] = { due: addDays(today, offset), interval: FIRST_INTERVAL };
	});
	return { ...data, schedule };
};

/** Take drills off the schedule. Their takes are kept. */
export const unscheduleDrills = (data: PracticeData, drillIds: readonly string[]): PracticeData => {
	const schedule = { ...data.schedule };
	for (const id of drillIds) delete schedule[id];
	return { ...data, schedule };
};

/**
 * The interval a drill gets after a take, in days. This is the whole scheduling rule: see the top of the file.
 *
 * @param interval The interval the drill had before the take.
 * @param score The take's score, or `null` if it was not graded.
 */
export const nextInterval = (interval: number, score: number | null): number => {
	if (score === null) return interval;
	if (score < ROUGH_BELOW) return FIRST_INTERVAL;
	if (score >= CLEAN_FROM) return Math.min(LONGEST_INTERVAL, interval * 2);
	return interval;
};

/**
 * Save a take. If the drill is on the schedule, it is given its next due day by the scheduling rule;
 * a drill played from free play is recorded without being scheduled.
 */
export const recordTake = (data: PracticeData, take: Take): PracticeData => {
	const takes = [take, ...data.takes].slice(0, TAKES_KEPT);
	const scheduled = data.schedule[take.drillId];
	if (!scheduled) return { ...data, takes };
	const interval = nextInterval(scheduled.interval, take.score);
	const due = addDays(toDay(new Date(take.time)), interval);
	return { ...data, takes, schedule: { ...data.schedule, [take.drillId]: { due, interval } } };
};

/** Drills due today or earlier, the most overdue first. */
export const dueDrills = (data: PracticeData, today: Day): string[] =>
	Object.entries(data.schedule)
		.filter(([, drill]) => daysBetween(drill.due, today) >= 0)
		.sort(([, a], [, b]) => daysBetween(b.due, a.due))
		.map(([id]) => id);

/** The most recent take of a drill, if there is one. */
export const lastTake = (data: PracticeData, drillId: string): Take | undefined =>
	data.takes.find((take) => take.drillId === drillId);

/** The best graded score for a drill, or `null` if it has no graded take. */
export const bestScore = (data: PracticeData, drillId: string): number | null => {
	const scores = data.takes.flatMap((take) => (take.drillId === drillId && take.score !== null ? [take.score] : []));
	return scores.length ? Math.max(...scores) : null;
};

export type LessonProgress = {
	/** How many of the lesson's drills have been played at least once. */
	played: number;
	total: number;
	/** Best graded score for each drill that has one. */
	best: Record<string, number>;
};

/** How far someone is through a lesson, given the ids of its drills. */
export const lessonProgress = (data: PracticeData, drillIds: readonly string[]): LessonProgress => {
	const played = new Set(data.takes.map((take) => take.drillId));
	const best: Record<string, number> = {};
	for (const id of drillIds) {
		const score = bestScore(data, id);
		if (score !== null) best[id] = score;
	}
	return { played: drillIds.filter((id) => played.has(id)).length, total: drillIds.length, best };
};

/** The days in the week of `today`, Monday first, each with whether anything was practiced on it. */
export const weekActivity = (data: PracticeData, today: Day): { day: Day; practiced: boolean }[] => {
	const weekday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
	const monday = addDays(today, -weekday);
	const practiced = new Set(data.takes.map((take) => toDay(new Date(take.time))));
	return Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((day) => ({ day, practiced: practiced.has(day) }));
};
