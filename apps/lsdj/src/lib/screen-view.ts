import { type LsdjScreen, SCREEN_MAP } from './lsdj-screen';
import { type Channel, CHANNELS, type PhraseRow, ROWS_PER_SCREEN, type SongRow, toHex } from './lsdj-song';

/** A piece of a row. The cursor is on the marked one. */
export type ScreenPart = { readonly text: string; readonly marked?: boolean };
export type ScreenLine = readonly ScreenPart[];

/** An LSDj screen as text to draw. */
export type ScreenView = {
	readonly title: string;
	/** The rows under the title, each at most 15 characters wide. */
	readonly lines: readonly ScreenLine[];
	/** The whole screen in words, for someone who cannot see it. */
	readonly description: string;
};

const SCREEN_ROWS = Array.from({ length: ROWS_PER_SCREEN }, (_, row) => row);
const FIELD_WIDTH = 8;

const phraseWords = ({ note, instrument, command }: PhraseRow): string[] => [
	...(note === undefined ? [] : [note]),
	...(instrument === undefined ? [] : [`instrument ${toHex(instrument)}`]),
	...(command === undefined ? [] : [`command ${command}`])
];

const songWords = (chains: SongRow): string[] =>
	CHANNELS.flatMap((channel) => {
		const chain = chains[channel];
		return chain === undefined ? [] : [`${channel} chain ${toHex(chain)}`];
	});

/** Joins the rows that hold something, such as `Row 0: E-4, instrument 00`. */
const rowWords = (rows: readonly { readonly name: string; readonly words: readonly string[] }[]): string[] =>
	rows.filter(({ words }) => words.length > 0).map(({ name, words }) => `Row ${name}: ${words.join(', ')}`);

const viewRows = (screen: LsdjScreen): { title: string; name: string; lines: ScreenLine[]; words: string[] } => {
	switch (screen.name) {
		case 'project':
			return {
				title: 'PROJECT',
				name: 'Project screen',
				lines: [[{ text: 'TEMPO'.padEnd(FIELD_WIDTH) }, { text: String(screen.tempo), marked: true }]],
				words: []
			};
		case 'groove': {
			const { groove, ticks, cursor } = screen;
			return {
				title: `GROOVE ${toHex(groove)}`,
				name: `Groove ${toHex(groove)}`,
				lines: SCREEN_ROWS.map((row) => {
					const value = ticks[row];
					return [
						{ text: `${toHex(row, 1)} ` },
						{ text: value === undefined ? '-' : toHex(value, 1), marked: row === cursor.row }
					];
				}),
				words: rowWords(ticks.map((value, row) => ({ name: toHex(row, 1), words: [`${value} ticks`] })))
			};
		}
		case 'song': {
			const { firstRow, rows, cursor } = screen;
			return {
				title: 'SONG',
				name: 'Song screen',
				lines: SCREEN_ROWS.map((index) => {
					const row = firstRow + index;
					return [
						{ text: toHex(row) },
						...CHANNELS.flatMap((channel) => {
							const chain = rows[index]?.[channel];
							return [
								{ text: ' ' },
								{
									text: chain === undefined ? '--' : toHex(chain),
									marked: row === cursor.row && channel === cursor.channel
								}
							];
						})
					];
				}),
				words: rowWords(rows.map((chains, index) => ({ name: toHex(firstRow + index), words: songWords(chains) })))
			};
		}
		case 'chain': {
			const { chain, phrases, cursor } = screen;
			return {
				title: `CHAIN ${toHex(chain)}`,
				name: `Chain ${toHex(chain)}`,
				lines: SCREEN_ROWS.map((row) => {
					const phrase = phrases[row];
					return [
						{ text: `${toHex(row, 1)} ` },
						{ text: phrase === undefined ? '--' : toHex(phrase), marked: row === cursor.row },
						{ text: ' 00' }
					];
				}),
				words: rowWords(phrases.map((phrase, row) => ({ name: toHex(row, 1), words: [`phrase ${toHex(phrase)}`] })))
			};
		}
		case 'phrase': {
			const { phrase, rows, cursor } = screen;
			return {
				title: `PHRASE ${toHex(phrase)}`,
				name: `Phrase ${toHex(phrase)}`,
				lines: rows.map(({ note = '---', instrument, command = '---' }, row) => [
					{ text: `${toHex(row, 1)} ` },
					{ text: note.padEnd(3), marked: row === cursor.row },
					{ text: ` I${instrument === undefined ? '--' : toHex(instrument)} ${command}` }
				]),
				words: rowWords(rows.map((cells, row) => ({ name: toHex(row, 1), words: phraseWords(cells) })))
			};
		}
		case 'instrument': {
			const { instrument, fields } = screen;
			return {
				title: `INSTR ${toHex(instrument)}`,
				name: `Instrument ${toHex(instrument)}`,
				lines: fields.map(({ label, value }) => [{ text: `${label.padEnd(FIELD_WIDTH)}${value}` }]),
				words: fields.map(({ label, value }) => `${label} ${value}`)
			};
		}
	}
};

export const viewScreen = (screen: LsdjScreen, tempo: number, channel?: Channel): ScreenView => {
	const { title, name, lines, words } = viewRows(screen);
	const place = [name, ...(channel ? [`channel ${channel}`] : []), `tempo ${tempo}`].join(', ');
	return { title, lines, description: `${[place, ...words].join('. ')}.` };
};

/** The map's lines, with the letter at `place` marked. */
export const mapLines = (place: { readonly row: number; readonly column: number }): ScreenLine[] =>
	SCREEN_MAP.map((letters, row) =>
		[...letters].map((text, column) => ({ text, marked: row === place.row && column === place.column }))
	);
