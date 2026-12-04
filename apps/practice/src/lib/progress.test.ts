import { describe, expect, it } from 'vitest';
import {
	addDays,
	bestScore,
	CLEAN_FROM,
	currentWeek,
	daysBetween,
	dueDrills,
	emptyPractice,
	lastTake,
	lessonProgress,
	LONGEST_INTERVAL,
	moveWeek,
	nextInterval,
	type PracticeData,
	recordTake,
	ROUGH_BELOW,
	scheduleDrills,
	startCourse,
	type Take,
	TAKES_KEPT,
	toDay,
	unscheduleDrills,
	weekActivity
} from './progress';

const today = '2026-12-03';
/** A take at noon local time on `day`. */
const take = (drillId: string, score: number | null, day = today): Take => ({
	drillId,
	instrument: 'keys',
	bpm: 72,
	time: new Date(`${day}T12:00:00`).getTime(),
	score
});
const scheduled = (...ids: string[]) => scheduleDrills(emptyPractice(), ids, today);

describe('days', () => {
	it('formats a date as a local calendar day', () => {
		expect(toDay(new Date(2026, 11, 3, 23, 59))).toBe('2026-12-03');
		expect(toDay(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
	});

	it('adds and subtracts days across months, years and leap days', () => {
		expect(addDays('2026-12-03', 1)).toBe('2026-12-04');
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
		expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
		expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
		expect(addDays('2026-12-03', 0)).toBe('2026-12-03');
	});

	it('is not thrown off by daylight saving changes', () => {
		expect(addDays('2026-03-07', 1)).toBe('2026-03-08');
		expect(addDays('2026-03-08', 1)).toBe('2026-03-09');
		expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2);
		expect(daysBetween('2026-10-31', '2026-11-02')).toBe(2);
	});

	it('counts days in either direction', () => {
		expect(daysBetween('2026-12-01', '2026-12-03')).toBe(2);
		expect(daysBetween('2026-12-03', '2026-12-01')).toBe(-2);
	});
});

describe('the course', () => {
	it('has no current week before it is started', () => {
		expect(currentWeek(emptyPractice(), today)).toBeNull();
		expect(moveWeek(emptyPractice(), today, 1)).toEqual(emptyPractice());
	});

	it('records the start day once', () => {
		const started = startCourse(emptyPractice(), today);
		expect(started.course.started).toBe(today);
		expect(startCourse(started, '2027-01-01').course.started).toBe(today);
	});

	it('moves to the next week every seven days', () => {
		const data = startCourse(emptyPractice(), today);
		expect(currentWeek(data, today)).toBe(0);
		expect(currentWeek(data, addDays(today, 6))).toBe(0);
		expect(currentWeek(data, addDays(today, 7))).toBe(1);
		expect(currentWeek(data, addDays(today, 30))).toBe(4);
	});

	it('can be moved forward and back by hand, and keeps counting from there', () => {
		const ahead = moveWeek(startCourse(emptyPractice(), today), today, 2);
		expect(currentWeek(ahead, today)).toBe(2);
		expect(currentWeek(ahead, addDays(today, 7))).toBe(3);
		expect(currentWeek(moveWeek(ahead, today, -1), today)).toBe(1);
	});

	it('never goes before the first week', () => {
		const data = moveWeek(startCourse(emptyPractice(), today), today, -3);
		expect(currentWeek(data, today)).toBe(0);
		expect(currentWeek(moveWeek(data, today, 1), today)).toBe(1);
	});
});

describe('scheduling a lesson', () => {
	it('spreads its drills across a week, the first one today', () => {
		const data = scheduled('a', 'b', 'c', 'd');
		expect(Object.values(data.schedule).map((drill) => drill.due)).toEqual([
			'2026-12-03',
			'2026-12-04',
			'2026-12-06',
			'2026-12-08'
		]);
		expect(Object.values(data.schedule).every((drill) => drill.interval === 1)).toBe(true);
	});

	it('leaves drills that are already scheduled where they are', () => {
		const once = recordTake(scheduled('a'), take('a', 0.9));
		expect(scheduleDrills(once, ['a', 'b'], addDays(today, 3)).schedule.a).toEqual(once.schedule.a);
	});

	it('can take drills off again and keeps their takes', () => {
		const data = unscheduleDrills(recordTake(scheduled('a', 'b'), take('a', 0.9)), ['a']);
		expect(Object.keys(data.schedule)).toEqual(['b']);
		expect(data.takes).toHaveLength(1);
	});
});

describe('the scheduling rule', () => {
	it('brings a drill back tomorrow after a rough take, however long it was waiting', () => {
		expect(nextInterval(16, ROUGH_BELOW - 0.01)).toBe(1);
		expect(nextInterval(1, 0)).toBe(1);
	});

	it('doubles the wait after a clean take', () => {
		expect(nextInterval(1, CLEAN_FROM)).toBe(2);
		expect(nextInterval(4, 1)).toBe(8);
	});

	it('never waits longer than the longest interval', () => {
		expect(nextInterval(16, 1)).toBe(LONGEST_INTERVAL);
		expect(nextInterval(LONGEST_INTERVAL, 1)).toBe(LONGEST_INTERVAL);
	});

	it('keeps the same wait after a middling take', () => {
		expect(nextInterval(4, ROUGH_BELOW)).toBe(4);
		expect(nextInterval(4, CLEAN_FROM - 0.01)).toBe(4);
	});

	it('keeps the same wait after a take that was not graded', () => {
		expect(nextInterval(4, null)).toBe(4);
	});

	it('uses 0.6 and 0.85 as the lines between rough, middling and clean', () => {
		expect([ROUGH_BELOW, CLEAN_FROM]).toEqual([0.6, 0.85]);
	});
});

describe('recording takes', () => {
	it('moves a scheduled drill to its next due day, counted from the day it was played', () => {
		const clean = recordTake(scheduled('a'), take('a', 0.95));
		expect(clean.schedule.a).toEqual({ due: '2026-12-05', interval: 2 });
		const again = recordTake(clean, take('a', 0.95, '2026-12-05'));
		expect(again.schedule.a).toEqual({ due: '2026-12-09', interval: 4 });
		const rough = recordTake(again, take('a', 0.3, '2026-12-09'));
		expect(rough.schedule.a).toEqual({ due: '2026-12-10', interval: 1 });
	});

	it('records a free-play take without scheduling the drill', () => {
		const data = recordTake(emptyPractice(), take('free', 0.9));
		expect(data.takes).toHaveLength(1);
		expect(data.schedule).toEqual({});
	});

	it('keeps takes newest first and drops the oldest past the limit', () => {
		let data = emptyPractice();
		for (let i = 0; i < TAKES_KEPT + 5; i++) data = recordTake(data, { ...take('a', 0.5), time: i });
		expect(data.takes).toHaveLength(TAKES_KEPT);
		expect(data.takes[0].time).toBe(TAKES_KEPT + 4);
		expect(data.takes.at(-1)?.time).toBe(5);
	});

	it('does not change the data it was given', () => {
		const before = scheduled('a');
		const copy: PracticeData = structuredClone(before);
		recordTake(before, take('a', 1));
		expect(before).toEqual(copy);
	});
});

describe('what is due', () => {
	it('lists drills due today or earlier, the most overdue first', () => {
		const data = scheduled('a', 'b', 'c', 'd');
		expect(dueDrills(data, today)).toEqual(['a']);
		expect(dueDrills(data, '2026-12-06')).toEqual(['a', 'b', 'c']);
		expect(dueDrills(data, '2026-12-01')).toEqual([]);
	});

	it('drops a drill from today once it has been played', () => {
		const data = recordTake(scheduled('a'), take('a', 0.7));
		expect(dueDrills(data, today)).toEqual([]);
		expect(dueDrills(data, addDays(today, 1))).toEqual(['a']);
	});
});

describe('progress', () => {
	const data = [take('a', 0.5, '2026-12-01'), take('a', 0.8, '2026-12-02'), take('b', null), take('a', 0.6)].reduce(
		recordTake,
		emptyPractice()
	);

	it('finds the last take and the best score of a drill', () => {
		expect(lastTake(data, 'a')?.score).toBe(0.6);
		expect(bestScore(data, 'a')).toBe(0.8);
		expect(bestScore(data, 'b')).toBeNull();
		expect(lastTake(data, 'c')).toBeUndefined();
	});

	it('counts the drills of a lesson that have been played, graded or not', () => {
		expect(lessonProgress(data, ['a', 'b', 'c'])).toEqual({ played: 2, total: 3, best: { a: 0.8 } });
	});

	it('marks the days practiced in the week, Monday first', () => {
		const week = weekActivity(data, today);
		expect(week.map((entry) => entry.day)).toEqual([
			'2026-11-30',
			'2026-12-01',
			'2026-12-02',
			'2026-12-03',
			'2026-12-04',
			'2026-12-05',
			'2026-12-06'
		]);
		expect(week.map((entry) => entry.practiced)).toEqual([false, true, true, true, false, false, false]);
	});

	it('starts the week on Monday when today is a Sunday or a Monday', () => {
		expect(weekActivity(emptyPractice(), '2026-12-06')[0].day).toBe('2026-11-30');
		expect(weekActivity(emptyPractice(), '2026-12-07')[0].day).toBe('2026-12-07');
	});
});
