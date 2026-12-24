import type { Note } from '@fc/midi-file';
import { describe, expect, it } from 'vitest';
import { STOCK_NOTE_MAP } from './note-map';
import { buildPassage, type BarLoop } from './passage';
import { type Mode, NO_COUNTS, PlayCheck } from './play-check';
import { timeSong } from './song-timeline';
import { note, passageOf, songOf } from './testing/songs';

/** A check of the player's notes at 60 BPM, so that a beat is a second. */
const checkOf = (
	notes: Note[],
	{ mode = 'along', from = 0, loop }: { mode?: Exclude<Mode, 'listen'>; from?: number; loop?: BarLoop } = {}
) => new PlayCheck(passageOf([notes], { loop }), mode, from);

describe('Play along', () => {
	it.each([
		[-0.21, 'ahead'],
		[-0.19, 'early'],
		[-0.09, 'early'],
		[-0.07, 'right'],
		[0.07, 'right'],
		[0.09, 'late'],
		[0.19, 'late'],
		[0.21, 'wrong']
	] as const)('calls a note played %d seconds from its time %s', (offset, verdict) => {
		const check = checkOf([note(60, 1)]);
		check.press(60, 1 + offset, 1);
		expect(check.verdict).toBe(verdict);
	});

	it('measures in real time, whatever the speed', () => {
		const slow = checkOf([note(60, 1)]);
		slow.press(60, 1.05, 0.5);
		expect(slow.verdict).toBe('late');
	});

	it('takes each note once, and the nearest of two', () => {
		const check = checkOf([note(60, 1, 0.1), note(60, 1.3, 0.1)]);
		check.press(60, 1.17, 1);
		check.press(60, 1.18, 1);
		check.press(60, 1.19, 1);
		expect(check.counts).toMatchObject({ late: 1, early: 1, wrong: 1 });
	});

	it('keeps up with a fast run of one note that is played a little late', () => {
		const starts = [1, 1.1, 1.2, 1.3];
		const check = checkOf(starts.map((start) => note(60, start, 0.05)));
		for (const start of starts) check.press(60, start + 0.06, 1);
		expect(check.counts).toEqual({ ...NO_COUNTS, right: 4 });
	});

	it('counts a note that went by before it takes the next one', () => {
		const check = checkOf([note(60, 1), note(60, 3)]);
		check.press(60, 3, 1);
		expect(check.counts).toEqual({ ...NO_COUNTS, right: 1, missed: 1 });
	});

	it('starts in a later time round a loop', () => {
		const check = checkOf([note(60, 0), note(62, 2)], { from: 9, loop: { from: 1, to: 1 } });
		check.advance(9.5, 1);
		check.press(62, 10, 1);
		expect(check.counts).toEqual({ ...NO_COUNTS, right: 1 });
	});

	it('takes the keys of a chord in any order, and counts the one left out', () => {
		const check = checkOf([note(60, 1), note(64, 1), note(67, 1)]);
		check.press(67, 0.95, 1);
		check.press(60, 1.02, 1);
		check.advance(1.3, 1);
		expect(check.counts).toEqual({ ...NO_COUNTS, right: 2, missed: 1 });
		expect(check.verdict).toBe('missed');
	});

	it('tells a right key at the wrong octave from a wrong key', () => {
		const check = checkOf([note(60, 1)]);
		check.press(72, 1, 1);
		expect(check.verdict).toBe('octave');
		check.press(61, 1, 1);
		expect(check.verdict).toBe('wrong');
		expect(check.counts.wrong).toBe(2);
		check.press(60, 1, 1);
		expect(check.verdict).toBe('right');
	});

	it('expects the note that the shown key sends when a note is out of reach', () => {
		const passage = passageOf([[note(127, 1)]]);
		const [{ sends }] = passage.notes;
		const check = new PlayCheck(passage, 'along', 0);
		check.press(sends ?? 0, 1, 1);
		expect(sends).toBeLessThan(127);
		expect(check.verdict).toBe('right');
	});

	it('takes any octave when the octave buttons do not move the keys', () => {
		const map = { ...STOCK_NOTE_MAP, octaveStep: 0 };
		const passage = buildPassage(timeSong(songOf([[note(96, 1)]])), 'track-0', map);
		const check = new PlayCheck(passage, 'along', 0);
		check.press(60, 1, 1);
		expect(check.verdict).toBe('right');
	});

	it('takes both keys of an octave when any octave counts', () => {
		const map = { ...STOCK_NOTE_MAP, octaveStep: 0 };
		const passage = buildPassage(timeSong(songOf([[note(60, 1), note(72, 1)]])), 'track-0', map);
		const check = new PlayCheck(passage, 'along', 0);
		check.press(60, 1, 1);
		check.press(72, 1, 1);
		expect(check.counts).toEqual({ ...NO_COUNTS, right: 2 });
	});

	it('leaves what is played in the count-in alone', () => {
		const check = checkOf([note(60, 0)]);
		check.press(65, -1, 1);
		expect(check.counts).toEqual(NO_COUNTS);
		check.press(60, -0.05, 1);
		expect(check.counts.right).toBe(1);
	});

	it('checks each time round a loop anew, across its end', () => {
		const check = checkOf([note(60, 0), note(62, 2)], { loop: { from: 1, to: 1 } });
		check.press(60, 0, 1);
		check.press(62, 2, 1);
		check.press(60, 3.95, 1);
		check.press(62, 6, 1);
		expect(check.counts).toEqual({ ...NO_COUNTS, right: 4 });
	});

	it('does not count the notes before the place it starts from', () => {
		const check = checkOf([note(60, 0), note(62, 4)], { from: 4 });
		check.advance(5, 1);
		expect(check.counts.missed).toBe(1);
	});
});

describe('Wait for me', () => {
	it('waits at each chord until all its keys were played', () => {
		const check = checkOf([note(60, 1), note(64, 1), note(62, 2)], { mode: 'wait' });
		expect(check.waitsAt).toBe(1);
		check.press(64, 1, 1);
		check.press(65, 1, 1);
		expect(check.waitsAt).toBe(1);
		check.press(60, 1, 1);
		expect(check.waitsAt).toBe(2);
		check.press(62, 2, 1);
		expect(check.waitsAt).toBeUndefined();
		expect(check.counts).toEqual({ ...NO_COUNTS, right: 3, wrong: 1 });
	});

	it('does not wait when the player has no notes', () => {
		const passage = passageOf([[note(60, 0)], [note(48, 8)]], { loop: { from: 2, to: 2 } });
		expect(new PlayCheck(passage, 'wait', passage.start).waitsAt).toBeUndefined();
	});
});
