import { describe, expect, it } from 'vitest';
import {
	bestScore,
	DEFAULT_GUITAR,
	emptyPractice,
	isSaved,
	lastTake,
	type PracticeData,
	RECENT_SHOWN,
	recentDrills,
	recordTake,
	removeSaved,
	saveDrill,
	setGuitar,
	setClosedTopics,
	setInstrument,
	setKeysStaff,
	setStaffAboveTab,
	type Take,
	TAKES_KEPT,
	toDay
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

describe('days', () => {
	it('formats a date as a local calendar day', () => {
		expect(toDay(new Date(2026, 11, 3, 23, 59))).toBe('2026-12-03');
		expect(toDay(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
	});
});

describe('saved drills', () => {
	it('starts with nothing saved and on keys', () => {
		expect(emptyPractice().saved).toEqual([]);
		expect(emptyPractice().settings.instrument).toBe('keys');
	});

	it('puts the newest saved drill first, and moves one saved again to the top', () => {
		const data = ['a', 'b', 'c', 'a'].reduce(saveDrill, emptyPractice());
		expect(data.saved).toEqual(['a', 'c', 'b']);
		expect(isSaved(data, 'b')).toBe(true);
		expect(isSaved(data, 'd')).toBe(false);
	});

	it('removes a saved drill and keeps its takes', () => {
		const data = removeSaved(recordTake(saveDrill(emptyPractice(), 'a'), take('a', 0.9)), 'a');
		expect(data.saved).toEqual([]);
		expect(data.takes).toHaveLength(1);
		expect(removeSaved(data, 'missing').saved).toEqual([]);
	});
});

describe('recording takes', () => {
	it('never saves or removes a drill', () => {
		expect(recordTake(emptyPractice(), take('a', 0.9)).saved).toEqual([]);
		expect(recordTake(saveDrill(emptyPractice(), 'a'), take('a', 0.2)).saved).toEqual(['a']);
	});

	it('records every take, graded or not', () => {
		const data = [take('a', 0.9), take('a', null)].reduce(recordTake, emptyPractice());
		expect(data.takes.map((entry) => entry.score)).toEqual([null, 0.9]);
	});

	it('keeps takes newest first and drops the oldest past the limit', () => {
		let data = emptyPractice();
		for (let i = 0; i < TAKES_KEPT + 5; i++) data = recordTake(data, { ...take('a', 0.5), time: i });
		expect(data.takes).toHaveLength(TAKES_KEPT);
		expect(data.takes[0].time).toBe(TAKES_KEPT + 4);
		expect(data.takes.at(-1)?.time).toBe(5);
	});

	it('does not change the data it was given', () => {
		const before = saveDrill(emptyPractice(), 'a');
		const copy: PracticeData = structuredClone(before);
		recordTake(before, take('a', 1));
		expect(before).toEqual(copy);
	});
});

describe('recently played', () => {
	it('lists each drill once, the most recently played first', () => {
		const data = ['a', 'b', 'a', 'c'].map((id) => take(id, 0.5)).reduce(recordTake, emptyPractice());
		expect(recentDrills(data)).toEqual(['c', 'a', 'b']);
		expect(recentDrills(emptyPractice())).toEqual([]);
	});

	it('shows ten different drills at most', () => {
		const ids = Array.from({ length: 14 }, (_, i) => `d${i}`);
		const data = ids.map((id) => take(id, null)).reduce(recordTake, emptyPractice());
		expect(RECENT_SHOWN).toBe(10);
		expect(recentDrills(data)).toEqual(ids.toReversed().slice(0, 10));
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

	it('leaves takes played with one hand out of the best score', () => {
		const oneHand = recordTake(data, { ...take('a', 0.95), hands: 'right' });
		expect(lastTake(oneHand, 'a')?.hands).toBe('right');
		expect(bestScore(oneHand, 'a')).toBe(0.8);
		expect(bestScore(recordTake(emptyPractice(), { ...take('c', 0.9), hands: 'left' }), 'c')).toBeNull();
	});
});

describe('setKeysStaff', () => {
	it('is off at first and changes only that setting', () => {
		const data = emptyPractice();
		expect(data.settings.keysStaff).toBe(false);
		expect(setKeysStaff(data, true).settings).toEqual({ ...data.settings, keysStaff: true });
	});
});

describe('setStaffAboveTab', () => {
	it('is off at first and changes only that setting', () => {
		const data = emptyPractice();
		expect(data.settings.staffAboveTab).toBe(false);
		const on = setStaffAboveTab(data, true);
		expect(on.settings).toEqual({ ...data.settings, staffAboveTab: true });
		expect(on.saved).toBe(data.saved);
		expect(setStaffAboveTab(on, false).settings.staffAboveTab).toBe(false);
	});
});

describe('setInstrument', () => {
	it('starts on keys and changes only that setting', () => {
		const data = emptyPractice();
		expect(data.settings.instrument).toBe('keys');
		const guitar = setInstrument(data, 'guitar');
		expect(guitar.settings).toEqual({ ...data.settings, instrument: 'guitar' });
		expect(guitar.saved).toBe(data.saved);
	});
});

describe('setGuitar', () => {
	it('changes only the switches it is given', () => {
		const data = setGuitar(emptyPractice(), { leftHanded: true });
		expect(data.settings.guitar).toEqual({ ...DEFAULT_GUITAR, leftHanded: true });
		expect(setGuitar(data, { strokes: false }).settings.guitar).toEqual({
			...DEFAULT_GUITAR,
			leftHanded: true,
			strokes: false
		});
	});
});

describe('setClosedTopics', () => {
	it('starts with every section open and keeps each closed topic once', () => {
		const data = emptyPractice();
		expect(data.settings.closedTopics).toEqual([]);
		const closed = setClosedTopics(data, ['rhythm', 'form', 'rhythm']);
		expect(closed.settings).toEqual({ ...data.settings, closedTopics: ['rhythm', 'form'] });
		expect(setClosedTopics(closed, []).settings.closedTopics).toEqual([]);
	});
});
