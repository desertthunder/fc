import { describe, expect, it } from 'vitest';
import { BACKLINE_NOTE_MAP, keyOfNote, type NoteMap, STOCK_NOTE_MAP } from './note-map';
import { octaveAt, type OctavePlan, type PartNote, planOctaves } from './octave-plan';

/** Notes one after the other, each `seconds` long and held until the next. */
const line = (pitches: readonly number[], seconds = 0.5): PartNote[] =>
	pitches.map((pitch, index) => ({ pitch, start: index * seconds, end: (index + 1) * seconds }));
const chord = (pitches: readonly number[], start: number): PartNote[] =>
	pitches.map((pitch) => ({ pitch, start, end: start + 0.5 }));
const pressesOf = ({ changes }: OctavePlan): number[][] => changes.map(({ from, to }) => [from, to]);
const movesOf = ({ notes }: OctavePlan): number[] => notes.map(({ moved }) => moved);

describe.each([
	['M-VAVE stock', STOCK_NOTE_MAP],
	['Backline', BACKLINE_NOTE_MAP]
])('on %s', (_, map) => {
	it('asks for no press when the part is inside the 27 keys', () => {
		const plan = planOctaves(line([53, 60, 79, 66]), map);
		expect(plan).toMatchObject({ firstOctave: 0, changes: [], movedCount: 0 });
		expect(plan.notes.map(({ key }) => key)).toEqual([0, 7, 26, 13]);
	});

	it('asks for one OCT + before the first note above the top key', () => {
		const plan = planOctaves(line([53, 60, 72, 77, 81, 84]), map);
		expect(pressesOf(plan)).toEqual([[0, 1]]);
		expect(plan.changes[0].time).toBeGreaterThan(1.5);
		expect(plan.changes[0].time).toBeLessThan(2);
		expect(plan.notes.map(({ key }) => key)).toEqual([0, 7, 19, 24, 16, 19]);
		expect(plan.movedCount).toBe(0);
	});

	it('moves a note beyond three presses an octave, and counts it', () => {
		const plan = planOctaves(line([116, 115]), map);
		expect(plan.firstOctave).toBe(3);
		expect(movesOf(plan)).toEqual([-1, 0]);
		expect(plan.movedCount).toBe(1);
	});
});

describe('octave presses', () => {
	it('asks for OCT + even for one last note above the keys', () => {
		expect(pressesOf(planOctaves(line([53, 60, 84]), STOCK_NOTE_MAP))).toEqual([[0, 1]]);
	});

	it('asks for OCT − only before the first note below the keys', () => {
		const plan = planOctaves(line([79, 64, 60, 50, 43]), STOCK_NOTE_MAP);
		expect(pressesOf(plan)).toEqual([[0, -1]]);
		expect(octaveAt(plan, 1.4)).toBe(0);
		expect(octaveAt(plan, 1.5)).toBe(-1);
	});

	it('starts at another octave when the whole part is there', () => {
		const plan = planOctaves(line([84, 96, 88]), STOCK_NOTE_MAP);
		expect(plan).toMatchObject({ changes: [], movedCount: 0 });
		expect(plan.firstOctave).toBeGreaterThan(0);
	});

	it('puts the press where the note before it ends, when there is a rest', () => {
		const [change] = planOctaves([...chord([53], 0), ...chord([84], 4)], STOCK_NOTE_MAP).changes;
		expect(change.time).toBe(0.5);
	});

	it('never asks for a press before the keys of the note before it are down', () => {
		const fast = [53, 53, 84, 84, 84].map((pitch, index) => ({ pitch, start: index * 0.04, end: 1 }));
		const [change] = planOctaves(fast, STOCK_NOTE_MAP).changes;
		expect(change.time).toBe(0.04);
	});

	it('moves a lone note rather than ask for a hurried press', () => {
		const plan = planOctaves(line([53, 55, 84, 55, 53], 0.1), STOCK_NOTE_MAP);
		expect(plan.changes).toEqual([]);
		expect(movesOf(plan)).toEqual([0, 0, -1, 0, 0]);
	});

	it('plans notes given out of order, without changing them', () => {
		const part = line([53, 60, 84]).reverse();
		const copy = structuredClone(part);
		const plan = planOctaves(part, STOCK_NOTE_MAP);
		expect(part).toEqual(copy);
		expect(plan.notes.map(({ note }) => note.pitch)).toEqual([53, 60, 84]);
	});

	it('plans an empty part', () => {
		expect(planOctaves([], STOCK_NOTE_MAP)).toEqual({ firstOctave: 0, changes: [], notes: [], movedCount: 0 });
	});
});

describe('notes with no key', () => {
	it('moves the notes of a chord that is wider than the keys', () => {
		const plan = planOctaves(chord([48, 60, 84], 0), STOCK_NOTE_MAP);
		expect(plan.movedCount).toBe(1);
		expect(new Set(plan.notes.map(({ octave }) => octave)).size).toBe(1);
	});

	it('asks for no press and moves far notes when the octave buttons do something else', () => {
		const map: NoteMap = { ...STOCK_NOTE_MAP, octaveStep: 0 };
		const plan = planOctaves(line([60, 84, 108, 52, 21]), map);
		expect(plan).toMatchObject({ firstOctave: 0, changes: [], movedCount: 4 });
		expect(movesOf(plan)).toEqual([0, -1, -3, 1, 3]);
		expect(plan.notes.map(({ key }) => key)).toEqual([7, 19, 19, 11, 4]);
	});

	it('finds a key for every note on any map', () => {
		const part = line(Array.from({ length: 128 }, (_, pitch) => pitch));
		for (const map of [
			STOCK_NOTE_MAP,
			{ lowestNote: 36, octaveStep: 0, octavePresses: 0 },
			{ lowestNote: 60, octaveStep: 24, octavePresses: 1 },
			{ lowestNote: 48, octaveStep: 1, octavePresses: 12 }
		]) {
			for (const { note, key, octave, moved } of planOctaves(part, map).notes) {
				expect(keyOfNote(map, octave, note.pitch + 12 * moved)).toBe(key);
			}
		}
	});
});
