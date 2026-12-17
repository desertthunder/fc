import { describe, expect, it } from 'vitest';
import {
	KEY_NAMES,
	majorKeyOf,
	nameOnLetter,
	namePitchClass,
	noteAbove,
	NOTE_NAMES_FLAT,
	NOTE_NAMES_SHARP,
	noteNames,
	pitchClass,
	readNote,
	relativeMinor,
	spellScale
} from './notes';
import { SCALES } from './scales';

const spell = (root: number, intervals: readonly number[]) => {
	const names = noteNames(root, intervals);
	return intervals.map((i) => names[pitchClass(root + i)]);
};

describe('pitchClass', () => {
	it('wraps notes above and below the octave', () => {
		expect(pitchClass(12)).toBe(0);
		expect(pitchClass(61)).toBe(1);
		expect(pitchClass(-1)).toBe(11);
	});
});

describe('noteNames', () => {
	it('spells sharp keys with sharps', () => {
		expect(spell(7, SCALES.major.intervals)).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F♯']);
		expect(spell(4, SCALES.major.intervals)).toEqual(['E', 'F♯', 'G♯', 'A', 'B', 'C♯', 'D♯']);
	});

	it('spells flat keys with flats', () => {
		expect(spell(5, SCALES.major.intervals)).toEqual(['F', 'G', 'A', 'B♭', 'C', 'D', 'E']);
		expect(spell(3, SCALES.major.intervals)).toEqual(['E♭', 'F', 'G', 'A♭', 'B♭', 'C', 'D']);
	});

	it('follows the mode, not the root', () => {
		expect(spell(2, SCALES.minor.intervals)).toEqual(['D', 'E', 'F', 'G', 'A', 'B♭', 'C']);
		expect(spell(2, SCALES.major.intervals)).toEqual(['D', 'E', 'F♯', 'G', 'A', 'B', 'C♯']);
	});

	it('uses each letter once in every major and natural minor key that allows it', () => {
		for (const scale of [SCALES.major, SCALES.minor]) {
			for (let root = 0; root < 12; root++) {
				const letters = spell(root, scale.intervals).map((name) => name[0]);
				const possible = [NOTE_NAMES_SHARP, NOTE_NAMES_FLAT].some(
					(names) => new Set(scale.intervals.map((i) => names[pitchClass(root + i)][0])).size === 7
				);
				if (possible) expect(new Set(letters).size, `${KEY_NAMES[root]} ${scale.name}`).toBe(7);
			}
		}
	});

	it('falls back to flats on flat roots and sharps elsewhere when neither spelling is clean', () => {
		expect(noteNames(1, SCALES.harmonicMinor.intervals)).toBe(NOTE_NAMES_FLAT);
		expect(noteNames(0, [0, 1, 2])).toBe(NOTE_NAMES_SHARP);
	});
});

describe('spelling by letter', () => {
	it('spells an interval on the letter it counts to', () => {
		expect(noteAbove('E', 3, 2)).toBe('G');
		expect(noteAbove('C♯', 3, 2)).toBe('E');
		expect(noteAbove('F', 6, 3)).toBe('B');
		expect(noteAbove('B', 6, 3)).toBe('E♯');
		expect(noteAbove('D♭', 8, 5)).toBe('B𝄫');
		expect(noteAbove('A', 12, 7)).toBe('A');
	});

	it('spells every major and natural minor scale with each letter once', () => {
		expect(spellScale('F♯', SCALES.major.intervals)).toEqual(['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯']);
		expect(spellScale('F♯', SCALES.minor.intervals)).toEqual(['F♯', 'G♯', 'A', 'B', 'C♯', 'D', 'E']);
		expect(spellScale('E♭', SCALES.minor.intervals)).toEqual(['E♭', 'F', 'G♭', 'A♭', 'B♭', 'C♭', 'D♭']);
		for (const root of KEY_NAMES) {
			const names = spellScale(root, SCALES.major.intervals);
			expect(new Set(names.map((name) => name[0])).size).toBe(7);
			expect(names.map(namePitchClass)).toEqual(
				SCALES.major.intervals.map((i) => pitchClass(namePitchClass(root) + i))
			);
		}
	});

	it('agrees with noteNames wherever noteNames can spell the scale', () => {
		for (const root of ['C', 'D', 'E♭', 'A♭', 'B'])
			expect(spellScale(root, SCALES.major.intervals)).toEqual(
				SCALES.major.intervals.map(
					(i) => noteNames(namePitchClass(root), SCALES.major.intervals)[pitchClass(namePitchClass(root) + i)]
				)
			);
	});

	it('names the major key and relative minor of each signature', () => {
		expect(majorKeyOf(0)).toBe('C');
		expect(majorKeyOf(3)).toBe('A');
		expect(majorKeyOf(7)).toBe('C♯');
		expect(majorKeyOf(-2)).toBe('B♭');
		expect(majorKeyOf(-7)).toBe('C♭');
		expect(relativeMinor('C')).toBe('A');
		expect(relativeMinor('E')).toBe('C♯');
		expect(relativeMinor('G♭')).toBe('E♭');
		expect(() => majorKeyOf(8)).toThrow();
	});

	it('reads and names notes', () => {
		expect(readNote('F♯')).toEqual({ letter: 'F', alter: 1 });
		expect(readNote('H')).toBeUndefined();
		expect(namePitchClass('C♭')).toBe(11);
		expect(nameOnLetter('E', 5)).toBe('E♯');
		expect(nameOnLetter('C', 6)).toBeUndefined();
	});
});
