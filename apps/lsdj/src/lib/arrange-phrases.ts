import {
	type BarRange,
	type Chain,
	type Channel,
	type Phrase,
	type PhraseRow,
	ROWS_PER_SCREEN,
	type SongRow,
	toHex
} from './lsdj-song';
import type { Bar } from './row-grid';

/** Rows of one channel that make one phrase: a bar, or 16 rows of a longer bar. */
type Slot = { readonly bar: number; readonly firstRow: number; readonly rowCount: number };

type Arrangement = {
	readonly phrases: readonly Phrase[];
	readonly chains: readonly Chain[];
	readonly songRows: readonly SongRow[];
	readonly songRowBars: readonly BarRange[];
	readonly phraseBars: readonly number[];
};

/** Fills the phrase to 16 rows. A shorter one hops to the next phrase on the row after its last. */
const phraseRows = (rows: readonly PhraseRow[], { firstRow, rowCount }: Slot): PhraseRow[] =>
	Array.from({ length: ROWS_PER_SCREEN }, (_, index) => {
		if (index < rowCount) return rows[firstRow + index] ?? {};
		return index === rowCount ? { command: `H${toHex(0)}` } : {};
	});

/** The number of `key`, which is the next free one when the key is new. */
const numberOf = (numbers: Map<string, number>, key: string): { readonly number: number; readonly isNew: boolean } => {
	const known = numbers.get(key);
	if (known !== undefined) return { number: known, isNew: false };
	numbers.set(key, numbers.size);
	return { number: numbers.size - 1, isNew: true };
};

/**
 * Splits each channel into phrases, chains and song rows, and reuses the phrases and chains that repeat. LSDj hands
 * out the next free number, so the numbers follow the order of entry: one channel at a time, from its first bar.
 *
 * @param bars The bars to arrange. Their rows count from the start of `channelRows`.
 * @param firstBar The number of the first of them in the song, from 1.
 */
export const arrangePhrases = (
	channelRows: ReadonlyMap<Channel, readonly PhraseRow[]>,
	bars: readonly Bar[],
	firstBar: number,
	phrasesPerChain: number
): Arrangement => {
	const slots = bars.flatMap((bar, index) =>
		Array.from({ length: Math.ceil(bar.rowCount / ROWS_PER_SCREEN) }, (_, part): Slot => {
			const skipped = part * ROWS_PER_SCREEN;
			return {
				bar: firstBar + index,
				firstRow: bar.firstRow + skipped,
				rowCount: Math.min(ROWS_PER_SCREEN, bar.rowCount - skipped)
			};
		})
	);
	const phraseNumbers = new Map<string, number>();
	const chainNumbers = new Map<string, number>();
	const phrases: Phrase[] = [];
	const chains: Chain[] = [];
	const songRows = Array.from(
		{ length: channelRows.size > 0 ? Math.ceil(slots.length / phrasesPerChain) : 0 },
		(): Partial<Record<Channel, number>> => ({})
	);
	for (const [channel, rows] of channelRows) {
		const channelPhrases = slots.map((slot) => {
			const phrase: Phrase = { rows: phraseRows(rows, slot), channel, bar: slot.bar };
			const key = phrase.rows
				.map(({ note = '', instrument = '', command = '' }) => `${note}|${instrument}|${command}`)
				.join();
			const { number, isNew } = numberOf(phraseNumbers, key);
			if (isNew) phrases.push(phrase);
			return number;
		});
		for (const [index, songRow] of songRows.entries()) {
			const chain = channelPhrases.slice(index * phrasesPerChain, (index + 1) * phrasesPerChain);
			const { number, isNew } = numberOf(chainNumbers, chain.join());
			if (isNew) chains.push({ phrases: chain, channel });
			songRow[channel] = number;
		}
	}
	const songRowBars = songRows.map((_, index): BarRange => {
		const played = slots.slice(index * phrasesPerChain, (index + 1) * phrasesPerChain);
		return { first: played[0]?.bar ?? firstBar, last: played.at(-1)?.bar ?? firstBar };
	});
	return { phrases, chains, songRows, songRowBars, phraseBars: slots.map(({ bar }) => bar) };
};
