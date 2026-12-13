import { evaluateHaps } from '@fc/strudel/testing';
import { describe, expect, it } from 'vitest';
import { strudelExport } from './export';
import { DB, DB_PATH } from './fixtures';
import { voicePath } from './path';
import { eventsAt, keyName, outsideKey, type Progression, progressionCode, STEPS_PER_BAR } from './progression';

const all: Progression = { path: DB_PATH, origin: DB, bpm: 130, backing: { drums: true, arp: true, pad: true } };
const none: Progression = { ...all, backing: { drums: false, arp: false, pad: false } };
const DB_MAJOR = { tonic: 1, scale: 'major' } as const;

describe('eventsAt', () => {
	it('strikes each chord of the path for one bar, in its voicing, and loops', () => {
		const voiced = voicePath(DB_PATH, DB);
		for (let bar = 0; bar < 7; bar++) {
			expect(eventsAt(none, bar * STEPS_PER_BAR)).toEqual([
				{ sound: 'chord', notes: voiced[bar % 5], steps: STEPS_PER_BAR }
			]);
			for (let step = 1; step < STEPS_PER_BAR; step++) expect(eventsAt(none, bar * STEPS_PER_BAR + step)).toEqual([]);
		}
	});

	it('adds the pad an octave down, the arp an octave up in eighths, and four drums to the bar', () => {
		const bar = Array.from({ length: STEPS_PER_BAR }, (_, step) => eventsAt(all, STEPS_PER_BAR + step));
		expect(bar[0].find(({ sound }) => sound === 'pad')?.notes).toEqual([36, 39, 44]);
		expect(bar.flatMap((events) => events.filter(({ sound }) => sound === 'arp').map(({ notes }) => notes[0]))).toEqual(
			[60, 63, 68, 63, 60, 63, 68, 63]
		);
		const count = (sound: string) => bar.flat().filter((event) => event.sound === sound).length;
		expect([count('kick'), count('clap'), count('hat')]).toEqual([4, 2, 4]);
	});

	it('is silent with no chords', () => {
		expect(eventsAt({ ...all, path: [] }, 0)).toEqual([]);
	});
});

describe('outsideKey', () => {
	it('names the notes of a chord the key does not hold', () => {
		expect(outsideKey(DB_PATH[0], DB_MAJOR, DB)).toEqual([]);
		expect(outsideKey(DB_PATH[4], DB_MAJOR, DB)).toEqual([7]);
	});
});

describe('progressionCode', () => {
	it('names the chords, sets one bar per cycle and ends in the export', () => {
		expect(keyName(DB_MAJOR)).toBe('D♭ major');
		expect(progressionCode(all, DB_MAJOR)).toBe(
			`/** tonnetz: D♭ → A♭ → E♭m → B♭m → E♭, D♭ major at 130 */\nsetcpm(130/4)\n\n${strudelExport(DB_PATH, DB)}`
		);
	});

	it('plays in Strudel 1.3.0 as the export does', async () => {
		const code = await evaluateHaps(progressionCode(all, DB_MAJOR), 5);
		expect(code).toEqual(await evaluateHaps(strudelExport(DB_PATH, DB), 5));
		expect(code).toHaveLength(15);
	});
});
