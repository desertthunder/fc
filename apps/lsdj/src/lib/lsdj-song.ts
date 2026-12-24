/** LSDj's four channels, in the order of the columns on its Song screen. */
export const CHANNELS = ['PU1', 'PU2', 'WAV', 'NOI'] as const;
export type Channel = (typeof CHANNELS)[number];
/** The channels that play a pitch. The noise channel plays the drums. */
export type PitchedChannel = Exclude<Channel, 'NOI'>;

/** LSDj numbers phrases 00 to FE and chains 00 to 7F. */
export const PHRASE_LIMIT = 255;
export const CHAIN_LIMIT = 128;
/** The rows of a phrase, and of a chain. */
export const ROWS_PER_SCREEN = 16;

/** The most a song can be transposed either way: two octaves. */
export const WIDEST_TRANSPOSE = 24;

/** How many phrase rows a beat takes. Each one divides LSDj's 24 ticks to a beat. */
export const ROWS_PER_BEAT = [2, 3, 4, 6, 8] as const;
export type RowsPerBeat = (typeof ROWS_PER_BEAT)[number];
export const TICKS_PER_BEAT = 24;

/** A row of a phrase, as LSDj shows it. A column that stays empty is left out. */
export type PhraseRow = {
	/** A note name such as `C-4`, or two hex digits on the noise channel. */
	readonly note?: string;
	/** The MIDI note number that `note` names. The noise channel has none. */
	readonly pitch?: number;
	readonly instrument?: number;
	/** A letter and two hex digits, such as `C70`. */
	readonly command?: string;
};

export type Phrase = {
	/** Always 16 rows. */
	readonly rows: readonly PhraseRow[];
	/** Where the phrase is first used. The bar counts from 1. */
	readonly channel: Channel;
	readonly bar: number;
};

/** Up to 16 phrase numbers, and the channel that uses the chain first. */
export type Chain = { readonly phrases: readonly number[]; readonly channel: Channel };

/** The chain number of each channel in use. */
export type SongRow = Readonly<Partial<Record<Channel, number>>>;

/** The drums that have an instrument on the noise channel. */
export type DrumName = 'KICK' | 'SNARE' | 'OPEN' | 'TOM' | 'HAT';
export type InstrumentName = 'LEAD' | 'HARM' | 'BASS' | DrumName;

export type Instrument = {
	readonly channel: Channel;
	readonly name: InstrumentName;
	/** The fields to change on the Instrument screen, with the values to give them. */
	readonly fields: readonly { readonly label: string; readonly value: string }[];
	/** Where the values come from, or what to know when entering them. */
	readonly advice: string;
};

/** Bars of the song, counted from 1. Both ends are in the range. */
export type BarRange = { readonly first: number; readonly last: number };

/** A count can be over its limit. The song then holds more than LSDj does. */
export type LimitedCount = { readonly count: number; readonly limit: number };

export type FitCounts = {
	readonly phrases: LimitedCount;
	readonly chains: LimitedCount;
	readonly songRows: number;
	/** Notes of the chosen bars, on tracks that have a channel. */
	readonly notesFitted: number;
	readonly notesLeftOut: number;
	/** Fitted notes that start between two rows and moved to the nearest one. */
	readonly notesMoved: number;
	/** Fitted notes outside LSDj's range that moved by whole octaves. */
	readonly notesShiftedByOctaves: number;
	/** Tempo changes and note ends that found no free command column. */
	readonly commandsLeftOut: number;
};

/** A song as LSDj holds it. Phrases, chains and instruments are numbered by their place in the list. */
export type LsdjSong = {
	/** The channel of each track of the MIDI song. */
	readonly trackChannels: readonly (Channel | undefined)[];
	readonly rowsPerBeat: RowsPerBeat;
	/** The bars that were fitted. */
	readonly bars: BarRange;
	/** How many bars the whole MIDI song has. */
	readonly barCount: number;
	/** The groove: how many ticks a phrase row lasts. LSDj starts with 6. */
	readonly ticksPerRow: number;
	/** The tempo for the Project screen. */
	readonly tempo: number;
	readonly phrases: readonly Phrase[];
	readonly chains: readonly Chain[];
	readonly songRows: readonly SongRow[];
	/** The bars each song row plays, in the order of `songRows`. A bar longer than a phrase can cover several rows. */
	readonly songRowBars: readonly BarRange[];
	/** The bar each phrase plays in, in the order the song plays them. A bar longer than a phrase is in here once for each. */
	readonly phraseBars: readonly number[];
	readonly instruments: readonly Instrument[];
	readonly counts: FitCounts;
};

const NOTE_NAMES = ['C-', 'C#', 'D-', 'D#', 'E-', 'F-', 'F#', 'G-', 'G#', 'A-', 'A#', 'B-'];

export const toHex = (value: number, width = 2): string => value.toString(16).toUpperCase().padStart(width, '0');

/** LSDj's name for a MIDI note number from 12 up. Note 60 is `C-4`. */
export const noteName = (pitch: number): string =>
	`${NOTE_NAMES[pitch % 12] ?? ''}${toHex(Math.floor(pitch / 12) - 1, 1)}`;
