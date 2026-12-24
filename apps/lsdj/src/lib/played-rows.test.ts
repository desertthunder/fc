import { expect, it } from 'vitest';
import { fitSong } from './fit-song';
import { listPlayedRows } from './played-rows';
import { note, songOf } from './testing/songs';

/** When each note of a channel starts, in seconds. */
const startsOf = (rows: ReturnType<typeof listPlayedRows>) =>
	rows.filter(({ cells }) => cells.PU1?.note).map(({ start }) => start);

it('plays the rows after a tempo change at the new tempo', () => {
	const notes = [note(60, 0), note(62, 4), note(64, 8), note(65, 10), note(67, 12)];
	const tempos = [
		{ beat: 0, bpm: 120 },
		{ beat: 4, bpm: 60 },
		{ beat: 10, bpm: 280 }
	];
	const rows = listPlayedRows(fitSong(songOf([notes], { tempos }), { rowsPerBeat: 4 }));
	const starts = startsOf(rows);
	for (const [index, seconds] of [0, 2, 6, 8, 8 + (2 * 60) / 280].entries()) {
		expect(starts[index]).toBeCloseTo(seconds, 6);
	}
	expect(rows.find(({ bar }) => bar === 3)?.start).toBeCloseTo(6, 6);
});

it('goes to the next bar at the hop of a short one, and keeps a long bar together', () => {
	const meters = [
		{ beat: 0, numerator: 3, denominator: 4 },
		{ beat: 3, numerator: 6, denominator: 4 }
	];
	const notes = [note(60, 0), note(62, 3), note(64, 8), note(65, 9)];
	const rows = listPlayedRows(fitSong(songOf([notes], { meters }), { rowsPerBeat: 4 }));
	expect(startsOf(rows).map((seconds) => Math.round(seconds * 1000))).toEqual([0, 1500, 4000, 4500]);
	expect([1, 2, 3].map((bar) => rows.filter((row) => row.bar === bar).length)).toEqual([12, 24, 24]);
});

it('numbers the bars from the first one that was fitted', () => {
	const notes = [note(60, 0), note(62, 4), note(64, 8)];
	const rows = listPlayedRows(fitSong(songOf([notes]), { firstBar: 2 }));
	expect(rows[0]?.bar).toBe(2);
	expect(rows[0]?.cells.PU1?.note).toBe('D-4');
	expect(rows.at(-1)?.bar).toBe(3);
});
