import { describe, expect, it } from 'vitest';
import { gridFrom, withKey } from './grid';
import { filterLabel, pageSpan, progressionItems, rowNames, statusLine } from './screen';
import { DEFAULT_SOUND, eventsAt, type Song } from './song';

const aMinor = { tonic: 9, scale: 'minor:pentatonic' } as const;
const song: Song = {
	grid: gridFrom(aMinor, 16, [
		[0, 4],
		[3, 0],
		[6, 7]
	]),
	sound: DEFAULT_SOUND
};

describe('rowNames', () => {
	it('names each row by its note, from the tonic at the bottom', () => {
		expect(rowNames(song.grid).slice(0, 6)).toEqual(['A3', 'C4', 'D4', 'E4', 'G4', 'A4']);
		expect(rowNames(withKey(song.grid, { tonic: 0, scale: 'major' })).slice(0, 3)).toEqual(['C3', 'D3', 'E3']);
	});
});

describe('a key change', () => {
	it('moves every row to the new key and keeps the shape of the pattern', () => {
		const moved = withKey(song.grid, { tonic: 2, scale: 'dorian' });
		expect(moved.cells).toEqual(song.grid.cells);
		const lead = (grid: typeof moved) =>
			[0, 3, 6].flatMap((step) => eventsAt({ grid, sound: DEFAULT_SOUND }, step).filter((e) => e.voice === 'lead'));
		expect(lead(song.grid).map((event) => 'midi' in event && event.midi)).toEqual([67, 57, 74]);
		expect(lead(moved).map((event) => 'midi' in event && event.midi)).toEqual([57, 50, 62]);
	});
});

describe('progressionItems', () => {
	it('labels the progressions with their chords in the key', () => {
		expect(progressionItems(song.grid)[0]).toEqual({ value: 'uplift', label: 'Am F C G' });
		expect(progressionItems(withKey(song.grid, { tonic: 4, scale: 'minor' }))[0].label).toBe('Em C G D');
	});
});

describe('statusLine', () => {
	it('gives the chord and bar when stopped, and the step while playing', () => {
		expect(statusLine(song, null, null)).toBe('Am · bar 1 of 4');
		expect(statusLine(song, 6, null)).toBe('Am · bar 1 of 4 · step 7');
		expect(statusLine(song, 17, null)).toBe('F · bar 2 of 4 · step 2');
	});

	it('counts down to the drop while a Build is armed', () => {
		expect(statusLine(song, 20, 32)).toBe('F · bar 2 of 4 · step 5 · drop in 5 bars');
		expect(statusLine(song, 90, 32)).toBe('F · bar 2 of 4 · step 11 · drop in 1 bar');
	});
});

describe('filterLabel', () => {
	it('writes kilohertz above 1000', () => {
		expect(filterLabel(68)).toBe('3.0k');
		expect(filterLabel(0)).toBe('300');
	});
});

describe('pageSpan', () => {
	it('cuts the loop into pages and keeps the page inside it', () => {
		expect(pageSpan(16, 8, 1)).toEqual({ page: 1, pages: 2, from: 8, to: 16 });
		expect(pageSpan(12, 8, 1)).toEqual({ page: 1, pages: 2, from: 8, to: 12 });
		expect(pageSpan(16, 8, 5)).toEqual({ page: 1, pages: 2, from: 8, to: 16 });
		expect(pageSpan(32, 16, 0)).toEqual({ page: 0, pages: 2, from: 0, to: 16 });
	});
});
