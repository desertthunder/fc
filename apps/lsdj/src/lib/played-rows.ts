import { type Channel, CHANNELS, type LsdjSong, type PhraseRow, ROWS_PER_SCREEN } from './lsdj-song';

/** One row of the song as LSDj plays it, on all channels at once. */
export type PlayedRow = {
	readonly bar: number;
	/** When the row starts and how long it lasts, in seconds from the start of the song. */
	readonly start: number;
	readonly duration: number;
	readonly cells: Readonly<Partial<Record<Channel, PhraseRow>>>;
};

const HOP = 'H00';

/** The tempo a command sets, if it is a tempo command. T28 to TFF is 40 to 255 BPM, and T00 to T27 goes on to 295. */
const tempoOf = (command = ''): number | undefined => {
	if (!command.startsWith('T')) return undefined;
	const value = Number.parseInt(command.slice(1), 16);
	return value < 0x28 ? value + 256 : value;
};

/** Reads the song from its song rows, chains and phrases, in the order LSDj plays them. */
export const listPlayedRows = (song: LsdjSong): PlayedRow[] => {
	const played: PlayedRow[] = [];
	let tempo = song.tempo;
	let start = 0;
	let place = 0;
	for (const songRow of song.songRows) {
		const chains = CHANNELS.flatMap((channel) => {
			const chain = song.chains[songRow[channel] ?? -1];
			return chain ? [{ channel, phrases: chain.phrases }] : [];
		});
		// The chains of a song row are equally long, and so are the phrases that play together.
		const chainLength = chains[0]?.phrases.length ?? 0;
		for (let chainRow = 0; chainRow < chainLength; chainRow++, place++) {
			const phrases = chains.map(({ channel, phrases }) => ({
				channel,
				rows: song.phrases[phrases[chainRow] ?? -1]?.rows ?? []
			}));
			for (let row = 0; row < ROWS_PER_SCREEN; row++) {
				const cells = phrases.map(({ channel, rows }) => [channel, rows[row] ?? {}] as const);
				if (cells.some(([, { command }]) => command === HOP)) break;
				for (const [, { command }] of cells) tempo = tempoOf(command) ?? tempo;
				const duration = 60 / tempo / song.rowsPerBeat;
				played.push({ bar: song.phraseBars[place] ?? 0, start, duration, cells: Object.fromEntries(cells) });
				start += duration;
			}
		}
	}
	return played;
};
