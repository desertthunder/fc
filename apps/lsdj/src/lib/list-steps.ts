import { enterRows, type NoteMemory, type RowEntry } from './enter-rows';
import { type LsdjScreen, songScreen } from './lsdj-screen';
import { type Channel, CHANNELS, type Instrument, type LsdjSong, toHex } from './lsdj-song';
import { line, type Press, type StepText } from './step-text';

/** One thing to do in LSDj. */
export type Step = {
	/** The same for the same song and settings, so a page can remember which steps are done. */
	readonly id: string;
	readonly title: string;
	/** The channel being entered. The steps that set up the song have none. */
	readonly channel?: Channel;
	/** The bar that a phrase is entered for. The other steps have none. */
	readonly bar?: number;
	/** The main press of the step. */
	readonly press: Press;
	/** What to do, in order. */
	readonly text: readonly StepText[];
	/** The phrase rows to fill in, after the first line of `text`. */
	readonly entries: readonly RowEntry[];
	readonly screen: LsdjScreen;
};

const A: Press = { button: 'A' };
const A_TWICE: Press = { button: 'A', times: 2 };
const LEFT: Press = { button: 'Left' };
const RIGHT: Press = { button: 'Right' };
const UP: Press = { button: 'Up' };
const DOWN: Press = { button: 'Down' };
const SCREEN_UP: Press = { hold: 'Select', button: 'Up' };
const SCREEN_DOWN: Press = { hold: 'Select', button: 'Down' };
const SCREEN_LEFT: Press = { hold: 'Select', button: 'Left' };
const SCREEN_RIGHT: Press = { hold: 'Select', button: 'Right' };

/** The ticks a phrase row lasts in a new LSDj song. */
const DEFAULT_TICKS = 6;
const HOP = 'H00';

const tempoStep = ({ tempo }: LsdjSong): Step => ({
	id: 'tempo',
	title: `Set the tempo to ${tempo}`,
	press: SCREEN_UP,
	text: [
		line`Start with an empty song, so that LSDj gives out the numbers shown here. To get one, save your current song, then load the (EMPTY) slot with LOAD/SAVE SONG in the Project screen.`,
		line`From the Song screen, press ${SCREEN_UP} to open the Project screen.`,
		line`Move to TEMPO. Hold ${A} and press ${LEFT} or ${RIGHT} until it reads ${tempo}.`,
		line`Press ${SCREEN_DOWN} to go back to the Song screen.`
	],
	entries: [],
	screen: { name: 'project', tempo }
});

/** Groove 00 needs a change when a row does not last LSDj's usual number of ticks. */
const grooveStep = ({ ticksPerRow }: LsdjSong): Step => ({
	id: 'groove',
	title: `Set groove 00 to ${ticksPerRow} ticks`,
	press: SCREEN_DOWN,
	text: [
		line`A phrase row lasts ${ticksPerRow} ticks in this song. LSDj starts with ${DEFAULT_TICKS}.`,
		line`From the Song screen, press ${SCREEN_DOWN} to open the Groove screen. If another groove than 00 is open, hold ${{ button: 'B' }} and press a direction to change it.`,
		line`Set rows 0 and 1 to ${toHex(ticksPerRow, 1)}. Hold ${A} and press a direction to change a row.`,
		line`Press ${SCREEN_UP} to go back to the Song screen.`
	],
	entries: [],
	screen: { name: 'groove', groove: 0, ticks: [ticksPerRow, ticksPerRow], cursor: { row: 0 } }
});

const instrumentStep = ({ channel, name, fields, advice }: Instrument, instrument: number, usedOnRow: number): Step => {
	const settings = fields.map(({ label, value }) => `${label} to ${value}`);
	return {
		id: `instrument-${instrument}`,
		title: `Instrument ${toHex(instrument)}: ${name}`,
		channel,
		press: SCREEN_RIGHT,
		text: [
			line`In the phrase, move to row ${toHex(usedOnRow, 1)}, which uses this instrument. Press ${SCREEN_RIGHT} to open the Instrument screen.`,
			line`Set ${settings.slice(0, -1).join(', ')} and ${settings.at(-1) ?? ''}. Hold ${A} and press a direction to change a value.`,
			[advice],
			line`Press ${SCREEN_LEFT} to go back to the phrase.`
		],
		entries: [],
		screen: { name: 'instrument', instrument, fields }
	};
};

/** Which entries need explaining, below the rows of a phrase. */
const phraseHints = (channel: Channel, entries: readonly RowEntry[], firstInstrument: number | undefined) => {
	const hints: StepText[] = [];
	const hasNotes = entries.some(({ note }) => note !== undefined);
	if (hasNotes) {
		hints.push(
			channel === 'NOI'
				? line`${A} in the note column puts in the last note you entered. Hold ${A} and press a direction to change a note or an instrument. LSDj remembers the last note of each noise instrument and puts it back when you pick the instrument.`
				: line`${A} in the note column puts in the last note you entered. Hold ${A} and press ${LEFT} or ${RIGHT} to move it a semitone, ${UP} or ${DOWN} to move it an octave.`
		);
	}
	if (firstInstrument !== undefined) {
		hints.push(
			line`LSDj makes an instrument for the first note of a channel. The instrument column should read ${toHex(firstInstrument)}. If it does not, move there, hold ${A} and press a direction until it does.`
		);
	}
	if (entries.some(({ command }) => command !== undefined)) {
		hints.push(
			line`For a command, move right to the command column. Hold ${A} and press a direction to pick the letter. Then move right and set the number the same way.`
		);
	}
	const hop = entries.find(({ command }) => command === HOP);
	if (hop) hints.push(line`The bar ends before row ${toHex(hop.row, 1)}, so ${HOP} there jumps to the next phrase.`);
	return hints;
};

/**
 * Lists the steps to enter a song in LSDj 9.4.2, in an order that works: one channel at a time, and in it each song
 * row, its chain, the phrases of that chain, and each instrument right after the first phrase that uses it.
 */
export const listSteps = (song: LsdjSong): Step[] => {
	const steps: Step[] = [tempoStep(song)];
	if (song.ticksPerRow !== DEFAULT_TICKS) steps.push(grooveStep(song));

	const enteredChains = new Set<number>();
	const enteredPhrases = new Set<number>();
	const enteredInstruments = new Set<number>();
	/** The screen that the step before leaves open. */
	let open: 'song' | 'chain' | 'phrase' = 'song';

	const chainScreen = (chain: number, row: number): LsdjScreen => ({
		name: 'chain',
		chain,
		phrases: (song.chains[chain]?.phrases ?? []).slice(0, row + 1),
		cursor: { row }
	});

	const goToChainRow = (chain: number, row: number): StepText =>
		open === 'phrase'
			? line`Press ${SCREEN_LEFT} to go back to chain ${toHex(chain)}, and move to row ${toHex(row, 1)}.`
			: line`In chain ${toHex(chain)}, move to row ${toHex(row, 1)}.`;

	const enterPhrase = (channel: Channel, chain: number, chainRow: number, phrase: number, memory: NoteMemory) => {
		const rows = song.phrases[phrase]?.rows ?? [];
		const isFirstNote = memory.last === undefined;
		const entries = enterRows(rows, memory);
		const isEmpty = entries.length === 0;
		const bar = song.phrases[phrase]?.bar ?? 1;
		const toChain = goToChainRow(chain, chainRow);
		const make = line` Tap ${A} twice for a new phrase, which should be ${toHex(phrase)}.`;
		const cursor = { row: entries[0]?.row ?? 0 };
		steps.push({
			id: `phrase-${phrase}`,
			title: `Phrase ${toHex(phrase)}: ${channel}, bar ${bar}`,
			channel,
			bar,
			press: A_TWICE,
			text: isEmpty
				? [[...toChain, ...make], line`Leave this phrase empty. It keeps the channel in time while the others play.`]
				: [
						[...toChain, ...make, ...line` Press ${SCREEN_RIGHT} to open it, and enter these rows.`],
						...phraseHints(
							channel,
							entries,
							isFirstNote ? entries.find(({ instrument }) => instrument !== undefined)?.instrument : undefined
						),
						line`Press ${{ button: 'Start' }} to hear the phrase, and again to stop.`
					],
			entries,
			screen: isEmpty ? chainScreen(chain, chainRow) : { name: 'phrase', phrase, rows, cursor }
		});
		open = isEmpty ? 'chain' : 'phrase';
		for (const { row, instrument: number } of entries) {
			const instrument = number === undefined ? undefined : song.instruments[number];
			if (number === undefined || !instrument || enteredInstruments.has(number)) continue;
			enteredInstruments.add(number);
			steps.push(instrumentStep(instrument, number, row));
		}
	};

	const repeatPhrase = (channel: Channel, chain: number, chainRow: number, phrase: number) => {
		steps.push({
			id: `chain-${chain}-${chainRow}`,
			title: `Chain ${toHex(chain)}, row ${toHex(chainRow, 1)}: phrase ${toHex(phrase)} again`,
			channel,
			press: A,
			text: [
				goToChainRow(chain, chainRow),
				line`Tap ${A}. Then hold ${A} and press a direction until it reads ${toHex(phrase)}.`
			],
			entries: [],
			screen: chainScreen(chain, chainRow)
		});
		open = 'chain';
	};

	const enterSongRow = (channel: Channel, row: number, chain: number): boolean => {
		const isNew = !enteredChains.has(chain);
		enteredChains.add(chain);
		const place = `row ${toHex(row)} of the ${channel} column`;
		const goBack = {
			phrase: line`Press ${SCREEN_LEFT}, then ${SCREEN_LEFT} again, to go back to the Song screen. Move to ${place}.`,
			chain: line`Press ${SCREEN_LEFT} to go back to the Song screen. Move to ${place}.`,
			song: line`In the Song screen, move to ${place}.`
		}[open];
		steps.push({
			id: `song-${channel}-${row}`,
			title: `Song row ${toHex(row)}, ${channel}: ${isNew ? `new chain ${toHex(chain)}` : `chain ${toHex(chain)} again`}`,
			channel,
			press: isNew ? A_TWICE : A,
			text: isNew
				? [
						goBack,
						line`Tap ${A} twice for a new chain, which should be ${toHex(chain)}.`,
						line`Press ${SCREEN_RIGHT} to open the chain.`
					]
				: [goBack, line`Tap ${A}. Then hold ${A} and press a direction until it reads ${toHex(chain)}.`],
			entries: [],
			screen: songScreen(song, channel, row)
		});
		open = isNew ? 'chain' : 'song';
		return isNew;
	};

	for (const channel of CHANNELS) {
		const memory: NoteMemory = { last: undefined, drumNotes: new Map() };
		for (const [row, { [channel]: chain }] of song.songRows.entries()) {
			if (chain === undefined || !enterSongRow(channel, row, chain)) continue;
			for (const [chainRow, phrase] of (song.chains[chain]?.phrases ?? []).entries()) {
				if (enteredPhrases.has(phrase)) repeatPhrase(channel, chain, chainRow, phrase);
				else {
					enteredPhrases.add(phrase);
					enterPhrase(channel, chain, chainRow, phrase, memory);
				}
			}
		}
	}
	return steps;
};
