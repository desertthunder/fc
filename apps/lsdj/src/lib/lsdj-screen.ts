import {
	type Channel,
	CHANNELS,
	type Instrument,
	type LsdjSong,
	type PhraseRow,
	ROWS_PER_SCREEN,
	type SongRow
} from './lsdj-song';

/** What LSDj shows during a step, with only what has been entered up to the end of that step. */
export type LsdjScreen =
	| { readonly name: 'project'; readonly tempo: number }
	| {
			readonly name: 'groove';
			readonly groove: number;
			/** The ticks of the rows in use, from row 0. */
			readonly ticks: readonly number[];
			readonly cursor: { readonly row: number };
	  }
	| {
			readonly name: 'song';
			/** The song row at the top of the screen. */
			readonly firstRow: number;
			/** At most 16 rows, from `firstRow` on. */
			readonly rows: readonly SongRow[];
			readonly cursor: { readonly row: number; readonly channel: Channel };
	  }
	| {
			readonly name: 'chain';
			readonly chain: number;
			readonly phrases: readonly number[];
			readonly cursor: { readonly row: number };
	  }
	| {
			readonly name: 'phrase';
			readonly phrase: number;
			readonly rows: readonly PhraseRow[];
			readonly cursor: { readonly row: number };
	  }
	| { readonly name: 'instrument'; readonly instrument: number; readonly fields: Instrument['fields'] };

/** The map in the corner of LSDj's screens. Project and Synth each span two columns, and Groove spans the bottom row. */
export const SCREEN_MAP = ['P S W', 'SCPIT', '  G  '] as const;

/** Where each screen's letter is on the map. */
export const MAP_PLACES: Readonly<Record<LsdjScreen['name'], { readonly row: number; readonly column: number }>> = {
	project: { row: 0, column: 0 },
	song: { row: 1, column: 0 },
	chain: { row: 1, column: 1 },
	phrase: { row: 1, column: 2 },
	instrument: { row: 1, column: 3 },
	groove: { row: 2, column: 2 }
};

/** The Song screen once a chain is in place on `row`. The song is entered one channel at a time, from the first row. */
export const songScreen = ({ songRows }: LsdjSong, channel: Channel, row: number): LsdjScreen => {
	const firstRow = Math.max(0, row - ROWS_PER_SCREEN + 1);
	const rows = songRows.slice(firstRow, firstRow + ROWS_PER_SCREEN).map((songRow, index): SongRow => {
		const entered = CHANNELS.slice(0, CHANNELS.indexOf(channel) + (firstRow + index <= row ? 1 : 0));
		return Object.fromEntries(entered.flatMap((each) => (songRow[each] === undefined ? [] : [[each, songRow[each]]])));
	});
	return { name: 'song', firstRow, rows, cursor: { row, channel } };
};
