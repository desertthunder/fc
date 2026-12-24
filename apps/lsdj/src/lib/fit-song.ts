import type { Note, Song } from '@fc/midi-file';
import { arrangePhrases } from './arrange-phrases';
import {
	type ChannelRows,
	type Overlap,
	type PlacedNote,
	writeDrumRows,
	writeNoteEnds,
	writePitchedRows,
	writeTempos
} from './channel-rows';
import {
	CHAIN_LIMIT,
	type Channel,
	CHANNELS,
	type Instrument,
	type LsdjSong,
	PHRASE_LIMIT,
	type PitchedChannel,
	ROWS_PER_SCREEN,
	type RowsPerBeat,
	TICKS_PER_BEAT
} from './lsdj-song';
import { proposeChannels, proposeRowsPerBeat } from './propose-settings';
import { createRowGrid, nearestRow, type RowGrid } from './row-grid';

export type FitSettings = {
	/** The channel of each track. A track with no channel is not played. Picked from the song when left out. */
	readonly trackChannels: readonly (Channel | undefined)[] | undefined;
	readonly overlaps: Readonly<Record<PitchedChannel, Overlap>>;
	/** Picked from the song when left out. */
	readonly rowsPerBeat: RowsPerBeat | undefined;
	/** From 1 to 16. */
	readonly phrasesPerChain: number;
	/** The bars to fit, counted from 1. The song's last bar when `lastBar` is left out. */
	readonly firstBar: number;
	readonly lastBar: number | undefined;
	/** In semitones. Drums stay as they are. */
	readonly transpose: number;
};

export const DEFAULT_FIT_SETTINGS: FitSettings = {
	trackChannels: undefined,
	overlaps: { PU1: 'top', PU2: 'top', WAV: 'lowest' },
	rowsPerBeat: undefined,
	phrasesPerChain: 4,
	firstBar: 1,
	lastBar: undefined,
	transpose: 0
};

/** The tempos LSDj plays. */
const SLOWEST_TEMPO = 40;
const FASTEST_TEMPO = 295;
/** What a MIDI file means when it sets no tempo. */
const DEFAULT_TEMPO = 120;
/** How far from a row a note may start, in rows, before it counts as moved. Notes played by hand are never exact. */
const MOVED_DISTANCE = 0.2;

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

type PlacedNotes = {
	readonly placed: readonly PlacedNote[];
	/** Notes past the last bar the grid holds, which only a damaged file has. */
	readonly beyondGrid: number;
};

/** Puts notes on the rows from `from` up to `to`, which count on the grid of the whole song. */
const placeNotes = (notes: readonly Note[], grid: RowGrid, from: number, to: number): PlacedNotes => {
	const placed: PlacedNote[] = [];
	let beyondGrid = 0;
	for (const { pitch, start, length } of notes) {
		if (start >= grid.endBeat) {
			if (to === grid.rowCount) beyondGrid++;
			continue;
		}
		const nearest = nearestRow(grid, start);
		// The end of the song's last row is nearest to a row that does not exist.
		const row = Math.min(nearest.row, grid.rowCount - 1);
		if (row < from || row >= to) continue;
		placed.push({
			pitch,
			row: row - from,
			endRow: Math.max(row + 1, nearestRow(grid, start + length).row) - from,
			moved: nearest.distance > MOVED_DISTANCE || row !== nearest.row
		});
	}
	return { placed, beyondGrid };
};

/** The tempo at the first row, and the changes after it. The last of several changes on one row counts. */
const placeTempos = (song: Song, grid: RowGrid, from: number, to: number) => {
	const byRow = new Map<number, number>();
	for (const { beat, bpm } of song.tempos) {
		const row = Math.max(0, nearestRow(grid, beat).row - from);
		if (row < to - from) byRow.set(row, clamp(Math.round(bpm), SLOWEST_TEMPO, FASTEST_TEMPO));
	}
	const start = byRow.get(0) ?? DEFAULT_TEMPO;
	let current = start;
	const changes = new Map<number, number>();
	for (const [row, bpm] of byRow) {
		if (bpm !== current) changes.set(row, bpm);
		current = bpm;
	}
	return { start, changes };
};

const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

/**
 * Fits a song to LSDj: one note at a time on each channel, in phrases of 16 rows. A song that is too long for LSDj is
 * fitted whole, and its counts show which limit it is over.
 */
export const fitSong = (song: Song, settings: Partial<FitSettings> = {}): LsdjSong => {
	const { overlaps, transpose, ...chosen } = { ...DEFAULT_FIT_SETTINGS, ...settings };
	const trackChannels = chosen.trackChannels ?? proposeChannels(song);
	const rowsPerBeat = chosen.rowsPerBeat ?? proposeRowsPerBeat(song, trackChannels);
	const phrasesPerChain = clamp(chosen.phrasesPerChain, 1, ROWS_PER_SCREEN);

	const grid = createRowGrid(song, rowsPerBeat);
	const firstBar = clamp(chosen.firstBar, 1, grid.bars.length);
	const lastBar = clamp(chosen.lastBar ?? grid.bars.length, firstBar, grid.bars.length);
	const from = grid.bars[firstBar - 1]?.firstRow ?? 0;
	const to = grid.bars[lastBar]?.firstRow ?? grid.rowCount;
	const bars = grid.bars.slice(firstBar - 1, lastBar).map((bar) => ({ ...bar, firstRow: bar.firstRow - from }));

	const instruments: Instrument[] = [];
	const channels = new Map<Channel, ChannelRows>();
	let noteCount = 0;
	for (const channel of CHANNELS) {
		const notes = song.tracks.filter((_, index) => trackChannels[index] === channel).flatMap((track) => track.notes);
		const { placed, beyondGrid } = placeNotes(notes, grid, from, to);
		noteCount += placed.length + beyondGrid;
		if (placed.length === 0) continue;
		channels.set(
			channel,
			channel === 'NOI'
				? writeDrumRows(placed, to - from, instruments)
				: writePitchedRows(channel, placed, to - from, { overlap: overlaps[channel], transpose }, instruments)
		);
	}

	// Tempo changes go first: the song can do without a note end, which only looks for a later row.
	const tempo = placeTempos(song, grid, from, to);
	const written = [...channels.values()];
	const commandsLeftOut = writeTempos(channels, tempo.changes) + sum(written.map(writeNoteEnds));

	const rows = new Map([...channels].map(([channel, each]) => [channel, each.rows]));
	const { phrases, chains, songRows, songRowBars, phraseBars } = arrangePhrases(rows, bars, firstBar, phrasesPerChain);
	const notesFitted = sum(written.map(({ counts }) => counts.notesFitted));
	return {
		trackChannels,
		rowsPerBeat,
		bars: { first: firstBar, last: lastBar },
		barCount: grid.bars.length,
		ticksPerRow: TICKS_PER_BEAT / rowsPerBeat,
		tempo: tempo.start,
		phrases,
		chains,
		songRows,
		songRowBars,
		phraseBars,
		instruments,
		counts: {
			phrases: { count: phrases.length, limit: PHRASE_LIMIT },
			chains: { count: chains.length, limit: CHAIN_LIMIT },
			songRows: songRows.length,
			notesFitted,
			notesLeftOut: noteCount - notesFitted,
			notesMoved: sum(written.map(({ counts }) => counts.notesMoved)),
			notesShiftedByOctaves: sum(written.map(({ counts }) => counts.notesShiftedByOctaves)),
			commandsLeftOut
		}
	};
};
