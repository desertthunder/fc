import { buildDrill } from '@fc/drills';
import { describe, expect, it } from 'vitest';
import { clefFor, spellPitch, staffBars } from './keys-staff';
import { barsOf } from './take';

describe('spellPitch', () => {
	it('counts the octave from the letter', () => {
		expect(spellPitch(60, 'C')).toBe('C4');
		expect(spellPitch(61, 'D♭')).toBe('D♭4');
		expect(spellPitch(60, 'B♯')).toBe('B♯3');
		expect(spellPitch(59, 'C♭')).toBe('C♭4');
		expect(spellPitch(47, 'B')).toBe('B2');
	});
});

describe('staffBars', () => {
	it('writes each bar of a scale drill as its notes, spelled in the key', () => {
		const drill = buildDrill({ type: 'scale', key: 7, scale: 'major', pattern: 'upDown1', octave: 1 });
		const bars = staffBars(drill, barsOf(drill));
		expect(bars[0].map((chord) => chord.pitches[0])).toEqual(['G4', 'A4', 'B4', 'C5']);
		expect(bars[1].map((chord) => chord.pitches[0])).toEqual(['D5', 'E5', 'F♯5', 'G5']);
	});
});

describe('clefFor', () => {
	it('picks bass below middle C and treble from it up', () => {
		expect(clefFor(buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1' }))).toBe('bass');
		expect(clefFor(buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1', octave: 1 }))).toBe(
			'treble'
		);
	});
});
