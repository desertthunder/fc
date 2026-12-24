import { TUNINGS } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { centsOff, createSteadyPitch, nearestString, notePitch, offText, pegText, tuneState } from './tuner';

const { guitar, dropD } = TUNINGS;

describe('createSteadyPitch', () => {
	it('waits for the note to settle, then ignores one odd reading', () => {
		const steady = createSteadyPitch();
		expect([40.3, 40.1].map(steady)).toEqual([null, null]);
		expect(steady(40.1)).toBe(40.1);
		expect(steady(40.6)).toBe(40.3);
		expect(steady(40.1)).toBe(40.1);
	});

	it('starts again on another string', () => {
		const steady = createSteadyPitch();
		for (const midi of [40, 40, 40, 40, 40]) steady(midi);
		expect([45, 45].map(steady)).toEqual([null, null]);
		expect(steady(45)).toBe(45);
	});

	it('follows a peg being turned past a half step', () => {
		const steady = createSteadyPitch();
		let shown: number | null = null;
		for (let step = 0; step <= 20; step++) shown = steady(38 + step / 10) ?? shown;
		expect(shown).toBeCloseTo(39.8, 5);
	});

	it('keeps a note through a short gap and drops it after a long one', () => {
		const steady = createSteadyPitch();
		for (const midi of [50, 50, 50, null, null]) steady(midi);
		expect(steady(50.1)).toBe(50);
		for (const midi of [null, null, null]) steady(midi);
		expect(steady(50.1)).toBeNull();
	});
});

describe('nearestString', () => {
	it('finds each open string, and the low D only in drop D', () => {
		guitar.strings.forEach((note, index) => expect(nearestString(guitar, note - 0.4)).toBe(index));
		expect(centsOff(38, guitar.strings[nearestString(guitar, 38)])).toBe(-200);
		expect(centsOff(38, dropD.strings[nearestString(dropD, 38)])).toBe(0);
	});
});

describe('notePitch', () => {
	it.each([
		[40, 'E', 2],
		[38, 'D', 2],
		[64.3, 'E', 4],
		[59.6, 'C', 4],
		[39.2, 'D♯', 2]
	])('names %d', (midi, name, octave) => {
		expect(notePitch(midi)).toEqual({ name, octave });
	});
});

describe('how far off a string is', () => {
	it.each([
		[0, 'in-tune', 'In tune'],
		[5, 'in-tune', 'In tune'],
		[-5, 'in-tune', 'In tune'],
		[5.2, 'sharp', '6 cents sharp'],
		[-12.4, 'flat', '12 cents flat'],
		[-100, 'flat', '1 half step flat'],
		[210, 'sharp', '2 half steps sharp']
	])('says %d cents', (cents, state, text) => {
		expect(tuneState(cents)).toBe(state);
		expect(offText(cents)).toBe(text);
	});
});

describe('pegText', () => {
	it.each([
		[45, 'Leave this one as it is.'],
		[44.8, 'Tighten the string a little.'],
		[43.5, 'Tighten the string.'],
		[45.2, 'Loosen the string a little.'],
		[40, 'This is nearer to string 6. Check that you are playing string 5.']
	])('says what to do with the A string at %d', (midi, text) => {
		expect(pegText(guitar, 1, midi)).toBe(text);
	});
});
