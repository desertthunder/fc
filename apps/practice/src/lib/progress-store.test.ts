import { describe, expect, it } from 'vitest';
import { DEFAULT_GUITAR, emptyPractice, type PracticeData, recordTake, saveDrill } from './progress';
import {
	exportFileName,
	exportPractice,
	importPractice,
	loadPractice,
	migrate,
	savePractice,
	STORAGE_KEY
} from './progress-store';

const fakeStorage = (initial: Record<string, string> = {}) => {
	const items = new Map(Object.entries(initial));
	return {
		items,
		getItem: (key: string) => items.get(key) ?? null,
		setItem: (key: string, value: string) => void items.set(key, value)
	};
};

const sample = (): PracticeData => {
	const data = ['a', 'b'].reduce(saveDrill, emptyPractice());
	const played = recordTake(data, { drillId: 'a', instrument: 'keys', bpm: 72, time: 1_796_000_000_000, score: 0.9 });
	return {
		...played,
		settings: {
			instrument: 'guitar',
			timingOffset: 35,
			staffAboveTab: true,
			keysStaff: true,
			guitar: { ...DEFAULT_GUITAR, leftHanded: true },
			closedTopics: ['rhythm', 'form']
		}
	};
};

describe('saving and loading', () => {
	it('starts fresh when nothing is saved', () => {
		expect(loadPractice(fakeStorage())).toEqual(emptyPractice());
	});

	it('keeps the saved drills, takes and settings across a save and a load', () => {
		const storage = fakeStorage();
		expect(savePractice(sample(), storage)).toBe(true);
		expect(loadPractice(storage)).toEqual(sample());
		expect([...storage.items.keys()]).toEqual([STORAGE_KEY]);
	});

	it('starts fresh when what is saved cannot be read', () => {
		expect(loadPractice(fakeStorage({ [STORAGE_KEY]: '{not json' }))).toEqual(emptyPractice());
		expect(loadPractice(fakeStorage({ [STORAGE_KEY]: '"a string"' }))).toEqual(emptyPractice());
	});

	it('starts fresh when the browser blocks storage', () => {
		const blocked = {
			getItem: () => {
				throw new Error('blocked');
			},
			setItem: () => {
				throw new Error('blocked');
			}
		};
		expect(loadPractice(blocked)).toEqual(emptyPractice());
		expect(savePractice(sample(), blocked)).toBe(false);
	});
});

describe('migrate', () => {
	it('fills in anything missing', () => {
		expect(migrate({ version: 3 })).toEqual(emptyPractice());
		expect(migrate({ version: 2 })).toEqual(emptyPractice());
	});

	it('drops takes, saved drills and settings that are not valid, and keeps the rest', () => {
		const data = migrate({
			version: 1,
			course: { started: 'yesterday', weekOffset: 1.7 },
			schedule: {
				a: { due: '2026-12-04', interval: 2 },
				b: { due: 'soon', interval: 2 },
				c: { due: '2026-12-04', interval: 0 }
			},
			takes: [
				{ drillId: 'a', instrument: 'keys', bpm: 72, time: 5, score: null },
				{ drillId: 'a', instrument: 'kazoo', bpm: 72, time: 6, score: 1 },
				{ drillId: 'a', instrument: 'pad', bpm: 90, time: 9, score: 0.5 },
				{ drillId: 'a', instrument: 'keys', bpm: 72, time: 7, score: 0.5, hands: 'left' },
				{ drillId: 'a', instrument: 'keys', bpm: 72, time: 8, score: 0.5, hands: 'both' },
				'nonsense'
			],
			settings: { timingOffset: 'lots', staffAboveTab: 'yes', guitar: { leftHanded: 'yes' } }
		});
		expect(data.saved).toEqual(['a', 'c']);
		expect(data.takes.map((take) => take.time)).toEqual([9, 7, 5]);
		expect(data.takes.find((take) => take.time === 7)?.hands).toBe('left');
		expect(data.settings).toEqual({
			instrument: 'keys',
			timingOffset: 0,
			staffAboveTab: false,
			keysStaff: false,
			guitar: DEFAULT_GUITAR,
			closedTopics: []
		});
		expect(
			migrate({ version: 3, settings: { closedTopics: ['form', 'lessons', 7, 'form'] } }).settings.closedTopics
		).toEqual(['form']);
		const saved = migrate({ version: 3, saved: ['b', 4, 'a', 'b', null], settings: { instrument: 'kazoo' } });
		expect(saved.saved).toEqual(['b', 'a']);
		expect(saved.settings.instrument).toBe('keys');
		expect(migrate({ version: 3, settings: { instrument: 'guitar' } }).settings.instrument).toBe('guitar');
	});

	it('loads version 1 data, dropping the course it used to hold', () => {
		const old = {
			version: 1,
			course: { started: '2026-12-01', weekOffset: 2 },
			schedule: { a: { due: '2026-12-04', interval: 2 } },
			takes: [{ drillId: 'a', instrument: 'keys', bpm: 72, time: 5, score: 0.9 }],
			settings: { timingOffset: 20 }
		};
		expect(migrate(old)).toEqual({
			version: 3,
			saved: ['a'],
			takes: old.takes,
			settings: {
				instrument: 'keys',
				timingOffset: 20,
				staffAboveTab: false,
				keysStaff: false,
				guitar: DEFAULT_GUITAR,
				closedTopics: []
			}
		});
	});

	it('turns a version 2 schedule into saved drills, the earliest due day first', () => {
		const old = {
			version: 2,
			schedule: {
				later: { due: '2026-12-10', interval: 4 },
				overdue: { due: '2026-11-28', interval: 1 },
				soon: { due: '2026-12-04', interval: 2 }
			},
			takes: [{ drillId: 'later', instrument: 'guitar', bpm: 80, time: 7, score: null }],
			settings: { timingOffset: 12, staffAboveTab: true }
		};
		const data = migrate(old);
		expect(data.saved).toEqual(['overdue', 'soon', 'later']);
		expect(data).not.toHaveProperty('schedule');
		expect(data.takes).toEqual(old.takes);
		expect(data.settings).toEqual({
			instrument: 'keys',
			timingOffset: 12,
			staffAboveTab: true,
			keysStaff: false,
			guitar: DEFAULT_GUITAR,
			closedTopics: []
		});
	});

	it('keeps the guitar switches that were saved and fills in the rest', () => {
		const data = migrate({ version: 2, settings: { guitar: { leftHanded: true, dotNames: false } } });
		expect(data.settings.guitar).toEqual({ ...DEFAULT_GUITAR, leftHanded: true, dotNames: false });
	});

	it('refuses data that is not practice data', () => {
		expect(() => migrate(null)).toThrow('not a practice file');
		expect(() => migrate([])).toThrow('not a practice file');
		expect(() => migrate({ takes: [] })).toThrow('not a practice file');
	});

	it('refuses data from a newer version of the app', () => {
		expect(() => migrate({ version: 4 })).toThrow('newer version');
	});
});

describe('export and import', () => {
	it('round-trips through a file', () => {
		expect(importPractice(exportPractice(sample()))).toEqual(sample());
	});

	it('imports a version 2 file through the same step', () => {
		const file = JSON.stringify({
			version: 2,
			schedule: { b: { due: '2026-12-05', interval: 1 }, a: { due: '2026-12-03', interval: 1 } },
			takes: [],
			settings: {}
		});
		expect(importPractice(file).saved).toEqual(['a', 'b']);
	});

	it('names the file by day', () => {
		expect(exportFileName('2026-12-03')).toBe('fc-practice-2026-12-03.json');
	});

	it('explains when a file cannot be read', () => {
		expect(() => importPractice('hello')).toThrow('could not be read');
		expect(() => importPractice('{"some":"other file"}')).toThrow('not a practice file');
	});
});
