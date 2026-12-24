import { describe, expect, it } from 'vitest';
import type { Meter, Tempo } from './song';
import { barAt, secondsAt } from './timing';

/** 4/4 at 120 BPM, then 3/4 from bar 3 and 60 BPM from the middle of bar 3. */
const song: { meters: Meter[]; tempos: Tempo[] } = {
	meters: [
		{ beat: 0, numerator: 4, denominator: 4 },
		{ beat: 8, numerator: 3, denominator: 4 }
	],
	tempos: [
		{ beat: 0, bpm: 120 },
		{ beat: 9.5, bpm: 60 }
	]
};

describe('the bar of a beat', () => {
	it('counts bars across a change of time signature', () => {
		expect(barAt(song, 0)).toEqual({ number: 1, beat: 0, length: 4 });
		expect(barAt(song, 7.99)).toEqual({ number: 2, beat: 4, length: 4 });
		expect(barAt(song, 8)).toEqual({ number: 3, beat: 8, length: 3 });
		expect(barAt(song, 11)).toEqual({ number: 4, beat: 11, length: 3 });
		expect(barAt(song, 16.5)).toEqual({ number: 5, beat: 14, length: 3 });
	});

	it('measures a bar of eighth notes in quarter-note beats', () => {
		const meters = [{ beat: 0, numerator: 6, denominator: 8 }];
		expect(barAt({ meters }, 3)).toEqual({ number: 2, beat: 3, length: 3 });
	});

	it('starts a time signature set inside a bar at the next bar line', () => {
		const meters = [
			{ beat: 0, numerator: 4, denominator: 4 },
			{ beat: 1, numerator: 7, denominator: 4 },
			{ beat: 2, numerator: 1, denominator: 4 }
		];
		expect(barAt({ meters }, 3)).toEqual({ number: 1, beat: 0, length: 4 });
		expect(barAt({ meters }, 4)).toEqual({ number: 2, beat: 4, length: 1 });
		expect(barAt({ meters }, 6)).toEqual({ number: 4, beat: 6, length: 1 });
	});

	it('puts a beat that rounds to just before a bar line in the bar it starts', () => {
		expect(barAt(song, 4 - 1e-9).number).toBe(2);
		expect(barAt(song, 8 - 1e-9)).toEqual({ number: 3, beat: 8, length: 3 });
	});

	it('counts back before the song in its first time signature', () => {
		const meters = [{ beat: 0, numerator: 3, denominator: 4 }];
		expect(barAt({ meters }, -1)).toEqual({ number: 0, beat: -3, length: 3 });
	});
});

describe('the time of a beat', () => {
	it('adds up the time at each tempo', () => {
		expect(secondsAt(song, 0)).toBe(0);
		expect(secondsAt(song, 8)).toBe(4);
		expect(secondsAt(song, 9.5)).toBe(4.75);
		expect(secondsAt(song, 11)).toBe(6.25);
	});

	it('is negative before the song, at its first tempo', () => {
		expect(secondsAt({ tempos: [{ beat: 0, bpm: 60 }] }, -2)).toBe(-2);
	});
});
