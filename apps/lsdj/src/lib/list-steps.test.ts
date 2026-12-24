import { describe, expect, it } from 'vitest';
import type { Meter, Note, Song } from '@fc/midi-file';
import { EXAMPLE_SONG } from './example-song';
import { fitSong } from './fit-song';
import { listSteps, type Step } from './list-steps';
import type { LsdjScreen } from './lsdj-screen';
import { type LsdjSong, noteName } from './lsdj-song';
import { plainText } from './step-text';

const note = (pitch: number, start: number, length = 1): Note => ({ pitch, start, length, channel: 0 });
const drum = (pitch: number, start: number): Note => ({ pitch, start, length: 0.25, channel: 9 });

const songOf = (
	parts: readonly (readonly Note[])[],
	meter: Meter = { beat: 0, numerator: 4, denominator: 4 }
): Song => ({
	name: 'test.mid',
	tracks: parts.map((notes, index) => ({ name: `Track ${index + 1}`, channel: notes[0]?.channel ?? 0, notes })),
	tempos: [{ beat: 0, bpm: 120 }],
	meters: [meter],
	ticksPerBeat: 96
});

const titles = (steps: readonly Step[]): string[] => steps.map(({ title }) => title);
const textOf = ({ text }: Step): string => text.map(plainText).join('\n');
const buttonsOf = (steps: readonly Step[]): string[] =>
	steps.flatMap(({ entries }) => entries.map(({ buttons }) => plainText(buttons)));
const noteButtonsOf = (steps: readonly Step[]): string[] =>
	buttonsOf(steps.map((step) => ({ ...step, entries: step.entries.filter((entry) => entry.note !== undefined) })));

/** Follows the presses of Select and the D-pad in a step, from the screen that is open. Returns each screen on the way. */
const followScreens = ({ text }: Step, from: LsdjScreen['name']): LsdjScreen['name'][] => {
	const row: LsdjScreen['name'][] = ['song', 'chain', 'phrase', 'instrument'];
	const visited = [from];
	for (const part of text.flat()) {
		if (typeof part === 'string' || part.hold !== 'Select') continue;
		const now = visited.at(-1) ?? from;
		let next: LsdjScreen['name'] | undefined;
		if (part.button === 'Up') next = now === 'groove' ? 'song' : now === 'song' ? 'project' : undefined;
		if (part.button === 'Down') next = now === 'project' ? 'song' : row.includes(now) ? 'groove' : undefined;
		if (part.button === 'Left' || part.button === 'Right') {
			next = row.includes(now) ? row[row.indexOf(now) + (part.button === 'Left' ? -1 : 1)] : undefined;
		}
		if (!next) throw new Error(`Select + ${part.button} leads nowhere from the ${now} screen`);
		visited.push(next);
	}
	return visited;
};

/** Enters a song step by step, and checks that each step starts where the one before it ended. */
const followSteps = (song: LsdjSong, steps: readonly Step[]) => {
	let open: LsdjScreen['name'] = 'song';
	let chain = -1;
	let chainRow = -1;
	let phrase = -1;
	const enteredPhrases = new Set<number>();
	const enteredChains = new Set<number>();
	const instruments = new Set<number>();
	for (const step of steps) {
		const { title, text, press, screen } = step;
		const visited = followScreens(step, open);
		expect(visited, title).toContain(screen.name);
		open = visited.at(-1) ?? open;
		if (screen.name === 'song') {
			const { row, channel } = screen.cursor;
			chain = screen.rows[row - screen.firstRow]?.[channel] ?? -1;
			expect(open, title).toBe(enteredChains.has(chain) ? 'song' : 'chain');
			if (!enteredChains.has(chain)) expect(chain, title).toBe(enteredChains.size);
			enteredChains.add(chain);
			chainRow = -1;
		} else if (screen.name === 'chain') {
			expect(screen.chain, title).toBe(chain);
			expect(screen.cursor.row, title).toBe(++chainRow);
			const number = screen.phrases.at(-1) ?? -1;
			if (press.times === 2) expect(number, title).toBe(enteredPhrases.size);
			else expect(enteredPhrases, title).toContain(number);
			enteredPhrases.add(number);
		} else if (screen.name === 'phrase') {
			chainRow++;
			phrase = screen.phrase;
			expect(song.chains[chain]?.phrases[chainRow], title).toBe(phrase);
			expect(phrase, title).toBe(enteredPhrases.size);
			enteredPhrases.add(phrase);
		} else if (screen.name === 'instrument') {
			expect(open, title).toBe('phrase');
			expect(instruments, title).not.toContain(screen.instrument);
			instruments.add(screen.instrument);
			const row = song.phrases[phrase]?.rows.findIndex(({ instrument }) => instrument === screen.instrument) ?? -1;
			expect(row, title).toBeGreaterThanOrEqual(0);
			expect(plainText(text[0] ?? []), title).toContain(`row ${row.toString(16).toUpperCase()}`);
		} else expect(open, title).toBe('song');
	}
	expect(enteredPhrases.size).toBe(song.phrases.length);
	expect(enteredChains.size).toBe(song.chains.length);
	expect(instruments.size).toBe(song.instruments.length);
	expect(steps.filter(({ screen }) => screen.name === 'song')).toHaveLength(
		song.songRows.flatMap((row) => Object.keys(row)).length
	);
};

/** Presses the buttons of each entry in turn, and checks the note they give. */
const playButtons = (steps: readonly Step[]) => {
	const semitones = { Up: 12, Down: -12, Left: -1, Right: 1 } as const;
	let pitch: number | undefined;
	let channel: string | undefined;
	for (const step of steps.filter(({ channel: each }) => each !== 'NOI')) {
		if (step.channel !== channel) pitch = undefined;
		channel = step.channel;
		for (const { row, buttons, note: expected } of step.entries) {
			if (expected === undefined) continue;
			if (pitch === undefined) {
				pitch = step.screen.name === 'phrase' ? step.screen.rows[row]?.pitch : undefined;
				expect(plainText(buttons)).toMatch(/^A, then change it to this note/);
				continue;
			}
			for (const part of buttons) {
				if (typeof part === 'string' || part.hold !== 'A') continue;
				pitch += (semitones[part.button as keyof typeof semitones] ?? Number.NaN) * (part.times ?? 1);
				expect(pitch).toBeGreaterThanOrEqual(36);
			}
			expect(noteName(pitch), step.title).toBe(expected);
		}
	}
};

describe('the steps of a song', () => {
	const fit = fitSong(EXAMPLE_SONG);
	const steps = listSteps(fit);

	it('sets the tempo, then enters one song row, its chain and its phrases at a time', () => {
		expect(titles(steps).slice(0, 9)).toEqual([
			'Set the tempo to 104',
			'Song row 00, PU1: new chain 00',
			'Phrase 00: PU1, bar 1',
			'Instrument 00: LEAD',
			'Phrase 01: PU1, bar 2',
			'Phrase 02: PU1, bar 3',
			'Phrase 03: PU1, bar 4',
			'Song row 01, PU1: new chain 01',
			'Chain 01, row 0: phrase 00 again'
		]);
	});

	it('never asks for a screen or a place that is not open yet', () => {
		followSteps(fit, steps);
	});

	it.each([
		[
			'bars of three beats',
			songOf([[note(60, 0), note(62, 3), note(64, 6)]], { beat: 0, numerator: 3, denominator: 4 }),
			{}
		],
		['bars longer than a phrase', songOf([[note(60, 0), note(62, 6)]], { beat: 0, numerator: 6, denominator: 4 }), {}],
		['rows of another length', songOf([[note(60, 0), note(62, 1.5)]]), { rowsPerBeat: 3 as const }],
		['an empty first bar', songOf([[note(60, 4, 4)], [drum(36, 0), drum(42, 4), drum(36, 8)]]), {}],
		[
			'one phrase in each chain',
			songOf([Array.from({ length: 20 }, (_, bar) => note(48 + bar, bar * 4, 4))]),
			{ phrasesPerChain: 1 }
		]
	])('can be followed for a song with %s', (_, song, settings) => {
		const other = fitSong(song, settings);
		followSteps(other, listSteps(other));
		playButtons(listSteps(other));
	});

	it('puts each instrument after the first phrase that uses it', () => {
		for (const [number] of fit.instruments.entries()) {
			const at = steps.findIndex(({ screen }) => screen.name === 'instrument' && screen.instrument === number);
			const firstUse = steps.findIndex(({ entries }) => entries.some(({ instrument }) => instrument === number));
			expect(firstUse).toBeGreaterThanOrEqual(0);
			expect(at).toBeGreaterThan(firstUse);
			const between = steps.slice(firstUse + 1, at);
			expect(between.every(({ screen }) => screen.name === 'instrument')).toBe(true);
		}
	});

	it('gives every step its own id', () => {
		expect(new Set(steps.map(({ id }) => id)).size).toBe(steps.length);
	});

	it('sets the groove only when a row does not last 6 ticks', () => {
		expect(titles(steps).some((title) => title.includes('groove'))).toBe(false);
		const eighths = listSteps(fitSong(EXAMPLE_SONG, { rowsPerBeat: 2 }));
		expect(eighths[1]?.title).toBe('Set groove 00 to 12 ticks');
		expect(eighths.slice(0, 2).map(textOf).join()).toContain('Set rows 0 and 1 to C.');
	});

	it('shows on the Song screen only the chains entered so far', () => {
		const secondWave = steps.find(({ id }) => id === 'song-WAV-1');
		expect(secondWave?.screen).toMatchObject({
			name: 'song',
			firstRow: 0,
			cursor: { row: 1, channel: 'WAV' },
			rows: [{ PU1: 0, WAV: 3 }, { PU1: 1, WAV: 3 }, { PU1: 2 }, { PU1: 1 }]
		});
	});
});

describe('the buttons of a row', () => {
	const pitched = (...pitches: number[]) =>
		noteButtonsOf(listSteps(fitSong(songOf([pitches.map((pitch, beat) => note(pitch, beat))]))));

	it('repeats a note with A, and moves by semitones and octaves from the note before', () => {
		expect(pitched(60, 60, 61, 73, 60)).toEqual([
			'A, then change it to this note',
			'A',
			'A, A + Right',
			'A, A + Up',
			'A, A + Down, A + Left'
		]);
	});

	it('takes the shorter way to a far note', () => {
		expect(pitched(60, 71, 48)).toEqual([
			'A, then change it to this note',
			'A, A + Up, A + Left',
			'A, A + Down, twice, A + Right'
		]);
	});

	it('does not go below the lowest note on the way', () => {
		expect(pitched(45, 37)[1]).toBe('A, A + Right, 4 times, A + Down');
	});

	it('gives the note shown on every row of the example song', () => {
		playButtons(listSteps(fitSong(EXAMPLE_SONG)));
	});

	it('names the command of a row, with or without a note', () => {
		const chord = [note(60, 0, 1), note(64, 0, 1), note(67, 0, 1)];
		const steps = listSteps(fitSong(songOf([chord]), { overlaps: { PU1: 'chord', PU2: 'top', WAV: 'top' } }));
		expect(buttonsOf(steps)).toEqual([
			'A, then change it to this note. Set the command to C47',
			'Set the command to K00'
		]);
	});

	it('makes a drum instrument once, and then picks it by its number', () => {
		const beat = [drum(36, 0), drum(42, 1), drum(42, 2), drum(36, 3)];
		expect(buttonsOf(listSteps(fitSong(songOf([beat]))))).toEqual([
			'A, then change it to this note',
			'A. In the instrument column, A, twice, for new instrument 01. Then change the note to 38',
			'A',
			'A, then change the instrument to 00'
		]);
	});
});
