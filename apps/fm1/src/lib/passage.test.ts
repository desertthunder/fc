import { describe, expect, it } from 'vitest';
import { foldTime } from './passage';
import { DRUMS, note, passageOf } from './testing/songs';

/** F at the lowest key is 53, and 79 is the highest key. 84 needs OCT +. */
const LOW = 53;
const HIGH = 84;

describe('buildPassage', () => {
	it('puts notes on keys at the octave the player is at', () => {
		const passage = passageOf([
			[note(LOW, 0), note(HIGH, 4)],
			[note(72, 0), note(72, 4), note(40, 5)],
			[note(36, 0, 1, DRUMS)]
		]);
		const keysOf = (isMine: boolean) => passage.notes.filter((each) => each.isMine === isMine).map(({ key }) => key);
		expect(keysOf(true)).toEqual([0, HIGH - 65]);
		expect(keysOf(false)).toEqual([undefined, 19, 7, undefined]);
	});

	it('names the bar an octave press is for', () => {
		const [onLine] = passageOf([[note(LOW, 0), note(HIGH, 4)]]).changes;
		expect(onLine).toMatchObject({ from: 0, to: 1, bar: 2, isOnBarLine: true });
		const [inBar] = passageOf([[note(LOW, 0), note(HIGH, 6)]]).changes;
		expect(inBar).toMatchObject({ bar: 2, isOnBarLine: false });
	});

	it('keeps only the bars of the loop, and plans the octave for them alone', () => {
		const notes = [note(LOW, 0), note(HIGH, 4, 8), note(LOW, 12)];
		const passage = passageOf([notes], { loop: { from: 2, to: 2 } });
		expect(passage).toMatchObject({ start: 4, end: 8, loops: true, firstOctave: 1, changes: [] });
		expect(passage.notes).toMatchObject([{ pitch: HIGH, start: 4, end: 8 }]);
	});

	it('takes a note played just before the first bar line of the loop, and leaves out the one before the last', () => {
		const passage = passageOf([[note(60, 3.98), note(62, 7.98)]], { loop: { from: 2, to: 2 } });
		expect(passage.notes).toMatchObject([{ pitch: 60, start: 4 }]);
	});

	it('waits for the longest note of the last chord before the octave press', () => {
		const tracks = [[note(LOW, 0), note(HIGH, 4, 3), note(HIGH + 2, 4, 0.2)]];
		expect(passageOf(tracks, { loop: { from: 1, to: 2 } }).changes[1].time).toBe(7);
	});

	it('goes back to the first octave before the loop starts again', () => {
		const tracks = [[note(LOW, 0), note(HIGH, 4, 4)]];
		expect(passageOf(tracks).changes).toHaveLength(1);
		const { changes } = passageOf(tracks, { loop: { from: 1, to: 2 } });
		expect(changes).toHaveLength(2);
		expect(changes[1]).toMatchObject({ from: 1, to: 0, bar: 1, isOnBarLine: true });
		expect(changes[1].time).toBeGreaterThan(7.9);
		expect(changes[1].time).toBeLessThan(8);
	});
});

it('folds a time into the loop it is in', () => {
	const tracks = [[note(60, 0, 8)]];
	const loop = passageOf(tracks, { loop: { from: 2, to: 2 } });
	expect(foldTime(loop, 3)).toEqual({ lap: 0, time: 3 });
	expect(foldTime(loop, 8)).toEqual({ lap: 1, time: 4 });
	expect(foldTime(loop, 13)).toEqual({ lap: 2, time: 5 });
	expect(foldTime(passageOf(tracks), 13)).toEqual({ lap: 0, time: 13 });
});
