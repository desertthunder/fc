import { describe, expect, it } from 'vitest';
import { EXAMPLE_SONG } from './example-song';
import { fitSong } from './fit-song';
import { listSteps } from './list-steps';
import { type LsdjScreen, MAP_PLACES } from './lsdj-screen';
import { mapLines, type ScreenLine, viewScreen } from './screen-view';

const textOf = (line: ScreenLine | undefined): string => (line ?? []).map(({ text }) => text).join('');
const markedIn = (lines: readonly ScreenLine[]): string[] =>
	lines.flatMap((line, row) => line.filter(({ marked }) => marked).map(({ text }) => `${row}: ${text}`));

const song = fitSong(EXAMPLE_SONG);
const views = listSteps(song).map(({ screen, channel }) => ({ screen, ...viewScreen(screen, song.tempo, channel) }));

const phrase: LsdjScreen = {
	name: 'phrase',
	phrase: 10,
	rows: Array.from({ length: 16 }, (_, row) => {
		if (row === 4) return { note: 'E-4', pitch: 64, instrument: 0 };
		if (row === 6) return { note: '30', instrument: 2, command: 'K00' };
		return {};
	}),
	cursor: { row: 4 }
};

describe('viewScreen', () => {
	it('draws a phrase with its notes, its empty rows and the cursor', () => {
		const { title, lines } = viewScreen(phrase, 104, 'PU1');
		expect(title).toBe('PHRASE 0A');
		expect(textOf(lines[0])).toBe('0 --- I-- ---');
		expect(textOf(lines[4])).toBe('4 E-4 I00 ---');
		expect(textOf(lines[6])).toBe('6 30  I02 K00');
		expect(markedIn(lines)).toEqual(['4: E-4']);
	});

	it('says only the rows that hold something', () => {
		expect(viewScreen(phrase, 104, 'PU1').description).toBe(
			'Phrase 0A, channel PU1, tempo 104. Row 4: E-4, instrument 00. Row 6: 30, instrument 02, command K00.'
		);
	});

	it('draws a song that has scrolled, with the cursor on its row and channel', () => {
		const screen: LsdjScreen = {
			name: 'song',
			firstRow: 5,
			rows: [{ PU1: 1 }, { PU1: 2, WAV: 3 }],
			cursor: { row: 6, channel: 'WAV' }
		};
		const { lines, description } = viewScreen(screen, 90, 'WAV');
		expect(textOf(lines[0])).toBe('05 01 -- -- --');
		expect(textOf(lines[1])).toBe('06 02 -- 03 --');
		expect(markedIn(lines)).toEqual(['1: 03']);
		expect(description).toContain('Row 06: PU1 chain 02, WAV chain 03');
	});

	it('leaves the channel out of the steps that set up the song', () => {
		expect(viewScreen({ name: 'project', tempo: 104 }, 104).description).toBe('Project screen, tempo 104.');
	});

	it('keeps every row of the example inside the space beside the map', () => {
		for (const { title, lines } of views) {
			for (const line of lines) expect(textOf(line).length, title).toBeLessThanOrEqual(15);
		}
	});

	it('puts the cursor on one row of every screen but the instrument screen', () => {
		for (const { screen, title, lines } of views) {
			expect(markedIn(lines), title).toHaveLength(screen.name === 'instrument' ? 0 : 1);
		}
	});
});

describe('mapLines', () => {
	it('marks the letter of the open screen', () => {
		expect(markedIn(mapLines(MAP_PLACES.phrase))).toEqual(['1: P']);
		expect(markedIn(mapLines(MAP_PLACES.groove))).toEqual(['2: G']);
	});
});
