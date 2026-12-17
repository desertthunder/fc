import {
	type CardMemory,
	DEFAULT_GUITAR,
	emptyPractice,
	type GuitarSettings,
	type Instrument,
	type PracticeData,
	type Review,
	REVIEWS_KEPT,
	SESSION_SIZES,
	type SessionSize,
	type Take
} from './progress';
import { type Tag, TAGS } from './concepts/types';

/** Where the data is kept in the browser. The format version is inside the data, not in the key. */
export const STORAGE_KEY = 'fc-practice';

type TextStore = Pick<Storage, 'getItem' | 'setItem'>;
type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
	typeof value === 'object' && value !== null && !Array.isArray(value);
const isDay = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const INSTRUMENTS = ['keys', 'pad', 'guitar', 'ukulele'];

const isTake = (value: unknown): value is Take =>
	isObject(value) &&
	typeof value.drillId === 'string' &&
	INSTRUMENTS.includes(value.instrument as string) &&
	isNumber(value.bpm) &&
	isNumber(value.time) &&
	(value.score === null || isNumber(value.score)) &&
	(value.hands === undefined || value.hands === 'left' || value.hands === 'right');

const isReview = (value: unknown): value is Review =>
	isObject(value) && typeof value.card === 'string' && isNumber(value.time) && (value.grade === 1 || value.grade === 3);

const isCardMemory = (value: unknown): value is CardMemory =>
	isObject(value) &&
	isNumber(value.stability) &&
	value.stability > 0 &&
	isNumber(value.difficulty) &&
	(value.state === 1 || value.state === 2 || value.state === 3) &&
	[value.steps, value.reps, value.lapses, value.gotIt].every(
		(count) => Number.isInteger(count) && (count as number) >= 0
	) &&
	isNumber(value.last) &&
	(value.lastGrade === 1 || value.lastGrade === 3);

/** Saved reviews, oldest first, the newest `REVIEWS_KEPT` of them. Two at the same time keep their saved order. */
const reviews = (saved: unknown): Review[] =>
	Array.isArray(saved)
		? saved
				.filter(isReview)
				.map(({ card, time, grade }) => ({ card, time, grade }))
				.sort((a, b) => a.time - b.time)
				.slice(-REVIEWS_KEPT)
		: [];

/** Saved card memories, dropping any that is not one. */
const cardBase = (saved: unknown): Record<string, CardMemory> =>
	Object.fromEntries(
		Object.entries(isObject(saved) ? saved : {}).filter((entry): entry is [string, CardMemory] =>
			isCardMemory(entry[1])
		)
	);

/**
 * A version 2 schedule as saved drills, the earliest due day first. Entries without a valid due day are dropped.
 * Days are `YYYY-MM-DD`, so they sort as text.
 */
const scheduleToSaved = (schedule: unknown): string[] =>
	Object.entries(isObject(schedule) ? schedule : {})
		.flatMap(([id, entry]) => (isObject(entry) && isDay(entry.due) ? [[id, entry.due] as const] : []))
		.sort(([, a], [, b]) => (a < b ? -1 : a > b ? 1 : 0))
		.map(([id]) => id);

/** Saved drill ids, keeping the first of any repeat and dropping anything that is not an id. */
const savedIds = (saved: unknown): string[] =>
	Array.isArray(saved) ? [...new Set(saved.filter((id): id is string => typeof id === 'string'))] : [];

/** Saved topics, dropping any that is not a tag and any repeat. */
const savedTags = (saved: unknown): Tag[] =>
	Array.isArray(saved) ? [...new Set(saved.filter((id): id is Tag => TAGS.some((tag) => tag.id === id)))] : [];

/** The saved topics for card sessions: every topic, or the valid tags among those saved. */
const cardTopics = (saved: unknown): Tag[] | 'all' => (Array.isArray(saved) ? savedTags(saved) : 'all');

/** Saved guitar switches, each one that is missing or not a true or false taking its default. */
const guitarSettings = (saved: unknown): GuitarSettings => {
	const switches = isObject(saved) ? saved : {};
	const pick = (name: keyof GuitarSettings): boolean => {
		const value = switches[name];
		return typeof value === 'boolean' ? value : DEFAULT_GUITAR[name];
	};
	return {
		leftHanded: pick('leftHanded'),
		dotNames: pick('dotNames'),
		tabNames: pick('tabNames'),
		strokes: pick('strokes'),
		showPlace: pick('showPlace'),
		accidentals: pick('accidentals')
	};
};

/**
 * Bring saved data of any known version up to the current shape, dropping anything that is not valid.
 * Throws when the data is not practice data at all, or is from a newer version of the app.
 *
 * Version 1 data loads as version 2 does: its course start day is dropped. Version 2's schedule becomes saved drills,
 * the earliest due day first, and its due days and intervals are dropped. Version 3 had no card reviews, so it starts
 * with none and with card sessions on every topic, 20 cards long. The same step reads an exported file.
 * When the format changes again: raise `version` in `PracticeData`, and convert the old shape here before validating.
 */
export const migrate = (saved: unknown): PracticeData => {
	if (!isObject(saved) || !isNumber(saved.version)) throw new Error('This is not a practice file.');
	if (saved.version > 4) throw new Error('This file is from a newer version of the app.');

	const fresh = emptyPractice();
	const settings = isObject(saved.settings) ? saved.settings : {};
	return {
		version: 4,
		saved: saved.version < 3 ? scheduleToSaved(saved.schedule) : savedIds(saved.saved),
		takes: Array.isArray(saved.takes) ? saved.takes.filter(isTake).sort((a, b) => b.time - a.time) : [],
		reviews: reviews(saved.reviews),
		cardBase: cardBase(saved.cardBase),
		settings: {
			instrument: INSTRUMENTS.includes(settings.instrument as string)
				? (settings.instrument as Instrument)
				: fresh.settings.instrument,
			timingOffset: isNumber(settings.timingOffset) ? settings.timingOffset : fresh.settings.timingOffset,
			staffAboveTab: settings.staffAboveTab === true,
			guitar: guitarSettings(settings.guitar),
			closedTopics: savedTags(settings.closedTopics),
			cardTopics: cardTopics(settings.cardTopics),
			sessionSize: SESSION_SIZES.includes(settings.sessionSize as SessionSize)
				? (settings.sessionSize as SessionSize)
				: fresh.settings.sessionSize
		}
	};
};

/**
 * Read the saved data. Starts fresh when nothing is saved, when storage is blocked (as in some private windows),
 * or when what is there cannot be read.
 */
export const loadPractice = (storage: TextStore = localStorage): PracticeData => {
	try {
		const text = storage.getItem(STORAGE_KEY);
		return text ? migrate(JSON.parse(text)) : emptyPractice();
	} catch {
		return emptyPractice();
	}
};

/** Save the data. Returns false if the browser refused, for example because storage is full or blocked. */
export const savePractice = (data: PracticeData, storage: TextStore = localStorage): boolean => {
	try {
		storage.setItem(STORAGE_KEY, JSON.stringify(data));
		return true;
	} catch {
		return false;
	}
};

/** The data as text for a file someone can keep or move to another browser. */
export const exportPractice = (data: PracticeData): string => JSON.stringify(data, null, '\t');

/** A file name for an export made on `day`, such as `fc-practice-2026-12-03.json`. */
export const exportFileName = (day: string): string => `fc-practice-${day}.json`;

/**
 * Read an exported file. Throws an error with a message fit to show the person when the file cannot be used.
 * The result replaces what is saved; nothing is merged.
 */
export const importPractice = (text: string): PracticeData => {
	let parsed: unknown;
	try {
		parsed = JSON.parse(text);
	} catch {
		throw new Error('This file could not be read. Choose a file exported from Practice.');
	}
	return migrate(parsed);
};
