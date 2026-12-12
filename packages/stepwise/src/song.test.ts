import { describe, expect, it } from 'vitest';
import { gridFrom, type Key } from './grid';
import { chordName, DEFAULT_SOUND, eventsAt, filterHz, type Layer, PROGRESSIONS, type Song } from './song';

const key: Key = { tonic: 9, scale: 'minor:pentatonic' };
const none = { kick: false, bass: false, hats: false, clap: false, pad: false, shimmer: false, rise: false };
const only = (...layers: Layer[]) => ({ ...none, ...Object.fromEntries(layers.map((layer) => [layer, true])) });
const song = (layers = none, grid = gridFrom(key, 16, [])): Song => ({ grid, sound: { ...DEFAULT_SOUND, layers } });
const voices = (s: Song, i: number) => eventsAt(s, i).map((event) => event.voice);

describe('eventsAt', () => {
	it('plays the lit rows of the step, accenting each beat', () => {
		const grid = gridFrom(key, 16, [
			[0, 0],
			[0, 4],
			[1, 11]
		]);
		expect(eventsAt(song(none, grid), 0)).toEqual([
			{ voice: 'lead', midi: 57, velocity: 1, length: 1 },
			{ voice: 'lead', midi: 67, velocity: 1, length: 1 }
		]);
		expect(eventsAt(song(none, grid), 1)).toEqual([{ voice: 'lead', midi: 84, velocity: 0.85, length: 1 }]);
	});

	it('loops the grid on its own length while the bar stays 16 steps', () => {
		const grid = gridFrom(key, 6, [[0, 0]]);
		const s = song(only('kick'), grid);
		expect(voices(s, 6)).toEqual(['lead']);
		expect(voices(s, 16)).toEqual(['kick']);
		expect(voices(s, 12)).toEqual(['kick', 'lead']);
	});

	it('doubles the lead an octave up when shimmer is on', () => {
		const grid = gridFrom(key, 16, [[2, 1]]);
		expect(eventsAt(song(only('shimmer'), grid), 2)).toEqual([
			{ voice: 'lead', midi: 60, velocity: 0.85, length: 1 },
			{ voice: 'shimmer', midi: 72, velocity: 0.85, length: 1 }
		]);
	});

	it('plays four on the floor, claps on two and four, and an open hat between beats', () => {
		const bar = Array.from({ length: 16 }, (_, i) => voices(song(only('kick', 'clap', 'hats')), i).join('+'));
		expect(bar.slice(0, 8)).toEqual(['kick+hat', 'hat', 'openHat', 'hat', 'kick+clap+hat', 'hat', 'openHat', 'hat']);
		expect(bar.filter((v) => v.includes('kick'))).toHaveLength(4);
		expect(bar.filter((v) => v.includes('clap'))).toHaveLength(2);
	});

	it('follows the progression one chord per bar with the bass off the beat and the pad on the bar', () => {
		const s = song(only('bass', 'pad'));
		expect(eventsAt(s, 0)).toEqual([
			{ voice: 'pad', midi: 57, velocity: 1, length: 16 },
			{ voice: 'pad', midi: 60, velocity: 1, length: 16 },
			{ voice: 'pad', midi: 64, velocity: 1, length: 16 }
		]);
		expect(eventsAt(s, 1)).toEqual([{ voice: 'bass', midi: 45, velocity: 1, length: 1 }]);
		expect(eventsAt(s, 4)).toEqual([]);
		expect(eventsAt(s, 17)).toEqual([{ voice: 'bass', midi: 41, velocity: 1, length: 1 }]);
		expect(eventsAt(s, 16 * 4 + 1)).toEqual(eventsAt(s, 1));
	});

	it('moves the progression with the key', () => {
		const grid = gridFrom({ tonic: 1, scale: 'major' }, 16, []);
		const names = PROGRESSIONS.uplift.map((chord) => chordName(grid, chord));
		expect(names).toEqual(['D♭m', 'A', 'E', 'B']);
		expect(PROGRESSIONS.uplift.map((chord) => chordName(gridFrom(key, 16, []), chord))).toEqual(['Am', 'F', 'C', 'G']);
	});

	it('plays nothing on its own for the rise layer', () => {
		for (let i = 0; i < 16; i++) expect(eventsAt(song(only('rise')), i)).toEqual([]);
	});
});

describe('filterHz', () => {
	it('runs from 300 Hz to 9 kHz', () => {
		expect(filterHz(0)).toBe(300);
		expect(filterHz(100)).toBeCloseTo(9000);
	});
});
