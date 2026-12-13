import { KEY_NAMES } from '@fc/theory';
import { barsToDrop } from './build';
import { BAR, createGrid, type Grid, rowMidi, ROWS, scaleLabel, STEPWISE_SCALES, type StepwiseScale } from './grid';
import { chordAt, chordName, DEFAULT_SOUND, filterHz, PROGRESSIONS, type ProgressionChord, type Song } from './song';

/** What the screen opens with: an empty grid in A minor pentatonic. */
export const FIRST_SONG: Song = { grid: createGrid({ tonic: 9, scale: 'minor:pentatonic' }), sound: DEFAULT_SOUND };

/** Tempo slider range, around the trance tempo the presets were written at. */
export const TEMPO_RANGE = { min: 110, max: 160 } as const;

/** Each step of the filter while the Rise layer is on, and the level it starts from. */
export const RISE_STEP = 0.5;
export const RISE_FROM = 22;

/** A row's note with its octave, such as "A4". */
export const rowName = (grid: Grid, row: number): string => {
	const midi = rowMidi(grid.key, row);
	return KEY_NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
};

export const rowNames = (grid: Grid): string[] => Array.from({ length: ROWS }, (_, row) => rowName(grid, row));

export const TONIC_ITEMS = KEY_NAMES.map((name, tonic) => ({ value: String(tonic), label: name }));

export const SCALE_ITEMS = (Object.keys(STEPWISE_SCALES) as StepwiseScale[]).map((scale) => ({
	value: scale,
	label: scaleLabel(scale)
}));

export type ProgressionName = keyof typeof PROGRESSIONS;

/** The built-in progressions, labeled with their chords in the grid's key, such as "Am F C G". */
export const progressionItems = (grid: Grid) =>
	(Object.keys(PROGRESSIONS) as ProgressionName[]).map((name) => ({
		value: name,
		label: progressionLabel(grid, PROGRESSIONS[name])
	}));

export const progressionLabel = (grid: Grid, progression: readonly ProgressionChord[]): string =>
	progression.map((chord) => chordName(grid, chord)).join(' ');

const sameChords = (a: readonly ProgressionChord[], b: readonly ProgressionChord[]) =>
	a.length === b.length && a.every((chord, i) => chord.offset === b[i].offset && chord.quality === b[i].quality);

/** The name of the built-in progression a song plays, or undefined for any other. */
export const progressionName = (song: Song): ProgressionName | undefined =>
	(Object.keys(PROGRESSIONS) as ProgressionName[]).find((name) =>
		sameChords(PROGRESSIONS[name], song.sound.progression)
	);

/** The filter's cutoff as the slider shows it, such as "3.0k" or "850". */
export const filterLabel = (filter: number): string => {
	const hz = filterHz(filter);
	return hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : String(Math.round(hz));
};

/**
 * The status line: the chord, the bar of the progression and, while playing, the step of the grid
 * and how far a Build is from its drop.
 *
 * @example statusLine(song, 6, null) // 'Am · bar 1 of 4 · step 7'
 */
export const statusLine = (song: Song, step: number | null, build: number | null): string => {
	const at = step ?? 0;
	const { progression } = song.sound;
	const bar = Math.floor(at / BAR) % progression.length;
	const parts = [chordName(song.grid, chordAt(song, at)), `bar ${bar + 1} of ${progression.length}`];
	if (step !== null) parts.push(`step ${(step % song.grid.steps) + 1}`);
	if (build !== null && step !== null) parts.push(dropText(build, step));
	return parts.join(' · ');
};

/** How far the drop is, such as "drop in 3 bars". */
export const dropText = (build: number, step: number): string => {
	const bars = barsToDrop(build, step);
	return bars <= 1 ? 'drop in 1 bar' : `drop in ${bars} bars`;
};

/** The steps a phone page shows: `size` columns from page `page`, cut short by the end of the loop. */
export const pageSpan = (steps: number, size: number, page: number) => {
	const pages = Math.max(1, Math.ceil(steps / size));
	const at = Math.min(Math.max(0, page), pages - 1);
	const from = at * size;
	return { page: at, pages, from, to: Math.min(steps, from + size) };
};

/** The page of `size` columns that holds `step`. */
export const pageOf = (step: number, size: number): number => Math.floor(step / size);
