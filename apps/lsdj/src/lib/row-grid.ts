import type { Meter, Song } from '@fc/midi-file';
import type { RowsPerBeat } from './lsdj-song';

/** A bar of the song on the grid of phrase rows. */
export type Bar = { readonly beat: number; readonly firstRow: number; readonly rowCount: number };

export type RowGrid = {
	readonly bars: readonly Bar[];
	readonly rowsPerBeat: RowsPerBeat;
	readonly rowCount: number;
	readonly endBeat: number;
};

/** Five hours at 120 BPM. A damaged file can place a note millions of beats in, and each bar takes memory. */
const LONGEST_SONG = 36_000;
/** How far a time may be from a beat and still count as on it. Beats are fractions of ticks, so they round. */
const ROUNDING = 1e-6;

/** Lays the song's bars out as phrase rows. A bar whose length is no whole number of rows is rounded. */
export const createRowGrid = (song: Song, rowsPerBeat: RowsPerBeat): RowGrid => {
	const songEnd = song.tracks
		.flatMap(({ notes }) => notes)
		.reduce((latest, { start, length }) => Math.max(latest, start + length), 0);
	const bars: Bar[] = [];
	let beat = 0;
	let rowCount = 0;
	let meterIndex = 0;
	let meter: Meter = song.meters[0] ?? { beat: 0, numerator: 4, denominator: 4 };
	do {
		for (let next = song.meters[meterIndex]; next && next.beat <= beat + ROUNDING; next = song.meters[++meterIndex]) {
			meter = next;
		}
		const beats = (meter.numerator * 4) / meter.denominator;
		const bar = { beat, firstRow: rowCount, rowCount: Math.max(1, Math.round(beats * rowsPerBeat)) };
		bars.push(bar);
		beat += beats;
		rowCount += bar.rowCount;
	} while (beat < Math.min(songEnd, LONGEST_SONG) - ROUNDING);
	return { bars, rowsPerBeat, rowCount, endBeat: beat };
};

/** The row nearest to a beat, and how far away the beat is, in rows. A beat past the end is on the row after the last. */
export const nearestRow = (grid: RowGrid, beat: number): { readonly row: number; readonly distance: number } => {
	if (beat >= grid.endBeat - ROUNDING) return { row: grid.rowCount, distance: 0 };
	let low = 0;
	let high = grid.bars.length - 1;
	while (low < high) {
		const middle = Math.ceil((low + high) / 2);
		if ((grid.bars[middle]?.beat ?? 0) <= beat + ROUNDING) low = middle;
		else high = middle - 1;
	}
	const bar = grid.bars[low] ?? { beat: 0, firstRow: 0, rowCount: grid.rowCount };
	const exact = (beat - bar.beat) * grid.rowsPerBeat;
	const nearest = Math.min(Math.round(exact), bar.rowCount);
	return { row: bar.firstRow + nearest, distance: Math.abs(exact - nearest) };
};
