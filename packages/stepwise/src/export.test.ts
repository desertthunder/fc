import { evaluateHaps, type TestHap } from '@fc/strudel/testing';
import { describe, expect, it } from 'vitest';
import { BAR, gridFrom, type Key, ROWS, STEPWISE_SCALES, type StepwiseScale } from './grid';
import { gridNotation, toStrudel } from './export';
import { presetGrid } from './presets';
import { DEFAULT_SOUND, eventsAt, LAYERS, type Song } from './song';

const aMinorPentatonic: Key = { tonic: 9, scale: 'minor:pentatonic' };
const all = Object.fromEntries(LAYERS.map((layer) => [layer, true])) as Song['sound']['layers'];

const LETTERS: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const DRUMS: Record<string, string> = { bd: 'kick', cp: 'clap', hh: 'hat', oh: 'openHat' };

/** A note name such as `Db3` or `f#4` as a MIDI note. */
const midiOf = (name: string): number => {
	const match = /^([a-g])([#b]*)(-?\d+)$/i.exec(name);
	if (!match) throw new Error(`Not a note: ${name}`);
	const accidentals = [...match[2]].reduce((sum, c) => sum + (c === '#' ? 1 : -1), 0);
	return LETTERS[match[1].toLowerCase()] + accidentals + 12 * (Number(match[3]) + 1);
};

/** A drum is a one-shot, so its hap's length means nothing and only pitched voices carry one. */
type Sounded = { voice: string; step: number; midi?: number; length?: number };

const toSounded = (voice: string, hap: TestHap): Sounded => {
	const { note, s } = hap.value as { note?: string; s?: string };
	if (note === undefined) return { voice: DRUMS[s!], step: hap.begin * BAR };
	return { voice, step: hap.begin * BAR, midi: midiOf(note), length: (hap.end - hap.begin) * BAR };
};

/** Evaluate one part of the export by ending the code with that part's name, as the REPL would play it alone. */
const playPart = async (code: string, part: string, bars: number) => {
	const lines = code.split('\n');
	lines[lines.length - 1] = part;
	return (await evaluateHaps(lines.join('\n'), bars)).map((hap) => toSounded(part, hap));
};

/** What the model says sounds in the first `bars` bars, in the same shape. */
const modelSays = (song: Song, bars: number, voices: string[]): Sounded[] => {
	const out: Sounded[] = [];
	for (let step = 0; step < bars * BAR; step++) {
		for (const event of eventsAt(song, step)) {
			if (!voices.includes(event.voice)) continue;
			out.push(
				'midi' in event
					? { voice: event.voice, step, midi: event.midi, length: event.length }
					: { voice: event.voice, step }
			);
		}
	}
	return out;
};

const order = (list: Sounded[]) =>
	[...list].sort((a, b) => a.step - b.step || a.voice.localeCompare(b.voice) || (a.midi ?? 0) - (b.midi ?? 0));

/** Check every part of the export against the model over `bars` bars. */
const expectExportMatches = async (song: Song, bars: number) => {
	const code = toStrudel(song);
	const parts: [string, string[]][] = [
		['lead', ['lead']],
		['shimmer', ['shimmer']],
		['bass', ['bass']],
		['pad', ['pad']],
		['drums', ['kick', 'clap', 'hat', 'openHat']]
	];
	for (const [part, voices] of parts) {
		const expected = modelSays(song, bars, voices);
		if (!code.includes(`const ${part} =`)) {
			expect(expected, part).toEqual([]);
			continue;
		}
		expect(order(await playPart(code, part, bars)), part).toEqual(order(expected));
	}
};

describe('toStrudel', () => {
	it('exports the balanced preset in A minor pentatonic as Strudel 1.3.0 plays it: the same notes at the same steps', async () => {
		const song: Song = { grid: presetGrid('balanced', aMinorPentatonic), sound: DEFAULT_SOUND };
		await expectExportMatches(song, 4);
	});

	it('matches the model with every layer on, over a whole progression', async () => {
		const song: Song = { grid: presetGrid('dense', aMinorPentatonic), sound: { ...DEFAULT_SOUND, layers: all } };
		await expectExportMatches(song, 4);
	});

	it('lands the same grid in D♭ major on D♭ major notes', async () => {
		const key: Key = { tonic: 1, scale: 'major' };
		const song: Song = { grid: presetGrid('balanced', key), sound: { ...DEFAULT_SOUND, layers: all } };
		await expectExportMatches(song, 4);
		const lead = await playPart(toStrudel(song), 'lead', 1);
		const dFlatMajor = new Set([1, 3, 5, 6, 8, 10, 0]);
		expect(lead.every(({ midi }) => dFlatMajor.has(midi! % 12))).toBe(true);
		expect(toStrudel(song)).toContain('.scale("Db3:major")');
	});

	it('plays every row of every scale on the note the model gives it', async () => {
		const diagonal = Array.from({ length: ROWS }, (_, row): [number, number] => [row, row]);
		for (const scale of Object.keys(STEPWISE_SCALES) as StepwiseScale[]) {
			for (const tonic of [0, 6, 11]) {
				const song: Song = { grid: gridFrom({ tonic, scale }, 12, diagonal), sound: DEFAULT_SOUND };
				expect(order(await playPart(toStrudel(song), 'lead', 1)), `${tonic} ${scale}`).toEqual(
					order(modelSays(song, 1, ['lead']))
				);
			}
		}
	});

	it('keeps step times for grids shorter and longer than a bar', async () => {
		for (const steps of [4, 6, 13, 24, 32]) {
			const grid = gridFrom(aMinorPentatonic, steps, [
				[0, 0],
				[steps - 1, 11],
				[Math.floor(steps / 2), 3]
			]);
			await expectExportMatches({ grid, sound: { ...DEFAULT_SOUND, layers: all } }, 3);
		}
	});

	it('follows a progression of any length up to eight chords', async () => {
		const progression = [
			{ offset: 0, quality: 'minor' },
			{ offset: 5, quality: 'minor' },
			{ offset: 7, quality: 'major' }
		] as const;
		const song: Song = {
			grid: presetGrid('sparse', aMinorPentatonic),
			sound: { ...DEFAULT_SOUND, layers: all, progression }
		};
		await expectExportMatches(song, 6);
		expect(toStrudel(song)).toContain('// stepwise: Am Dm E at 138 bpm, 16 steps');
	});

	it('writes only the parts whose layers are on', () => {
		const layers = { ...DEFAULT_SOUND.layers, bass: false, pad: false, kick: false, clap: false, hats: false };
		const code = toStrudel({ grid: presetGrid('sparse', aMinorPentatonic), sound: { ...DEFAULT_SOUND, layers } });
		expect(code.split('\n').at(-1)).toBe('stack(lead)');
		expect(code).not.toContain('const drums');
	});

	it('writes the sound settings', () => {
		const code = toStrudel({ grid: presetGrid('sparse', aMinorPentatonic), sound: DEFAULT_SOUND });
		expect(code).toContain('setcpm(138/4)');
		expect(code).toContain('.lpf(3031)');
		expect(code).toContain('.delay(0.36).delaytime(0.326)');
	});
});

describe('gridNotation', () => {
	it('writes rests, single rows and chords in groups of four', () => {
		const grid = gridFrom(aMinorPentatonic, 6, [
			[0, 4],
			[2, 0],
			[2, 7],
			[5, 11]
		]);
		expect(gridNotation(grid)).toBe('4 ~ [0,7] ~  ~ 11');
	});
});
