import { describe, expect, it } from 'vitest';
import { DEFAULT_GUITAR, emptyPractice, type PracticeData, recordTake, scheduleDrills } from './progress';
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
	const data = scheduleDrills(emptyPractice(), ['a', 'b'], '2026-12-03');
	const played = recordTake(data, { drillId: 'a', instrument: 'keys', bpm: 72, time: 1_796_000_000_000, score: 0.9 });
	return {
		...played,
		settings: { timingOffset: 35, staffAboveTab: true, guitar: { ...DEFAULT_GUITAR, leftHanded: true } }
	};
};

describe('saving and loading', () => {
	it('starts fresh when nothing is saved', () => {
		expect(loadPractice(fakeStorage())).toEqual(emptyPractice());
	});

	it('keeps the schedule, takes and settings across a save and a load', () => {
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
		expect(migrate({ version: 2 })).toEqual(emptyPractice());
	});

	it('drops takes and schedule entries that are not valid, and keeps the rest', () => {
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
				'nonsense'
			],
			settings: { timingOffset: 'lots', staffAboveTab: 'yes', guitar: { leftHanded: 'yes' } }
		});
		expect(data.schedule).toEqual({ a: { due: '2026-12-04', interval: 2 } });
		expect(data.takes.map((take) => take.time)).toEqual([9, 5]);
		expect(data.settings).toEqual({ timingOffset: 0, staffAboveTab: false, guitar: DEFAULT_GUITAR });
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
			version: 2,
			schedule: old.schedule,
			takes: old.takes,
			settings: { timingOffset: 20, staffAboveTab: false, guitar: DEFAULT_GUITAR }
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
		expect(() => migrate({ version: 3 })).toThrow('newer version');
	});
});

describe('export and import', () => {
	it('round-trips through a file', () => {
		expect(importPractice(exportPractice(sample()))).toEqual(sample());
	});

	it('names the file by day', () => {
		expect(exportFileName('2026-12-03')).toBe('fc-practice-2026-12-03.json');
	});

	it('explains when a file cannot be read', () => {
		expect(() => importPractice('hello')).toThrow('could not be read');
		expect(() => importPractice('{"some":"other file"}')).toThrow('not a practice file');
	});
});
