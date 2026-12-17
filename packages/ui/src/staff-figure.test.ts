import { describe, expect, it } from 'vitest';
import {
	accidentalIn,
	describeKey,
	describeStaffFigure,
	isKey,
	keyLetters,
	keySteps,
	ledgerLines,
	MIDDLE_C,
	parsePitch,
	staffFor,
	STAFF_LINES
} from './staff-figure';

/** A step as a note name, such as 38 as "F5", to read places on the staff. */
const named = (step: number) => `${'CDEFGAB'[step % 7]}${Math.floor(step / 7)}`;

describe('parsePitch', () => {
	it('reads a letter, a sharp or flat and an octave', () => {
		expect(parsePitch('C4')).toEqual({ name: 'C', letter: 'C', alter: 0, octave: 4, step: MIDDLE_C });
		expect(parsePitch('F♯5')).toMatchObject({ name: 'F♯', alter: 1, step: 38 });
		expect(parsePitch('B♭2')).toMatchObject({ name: 'B♭', alter: -1, step: 20 });
	});

	it('refuses anything else', () => {
		for (const text of ['H4', 'C', 'C#4', 'Cb4', 'C♯♯4', 'C9', 'c4', ' C4'])
			expect(parsePitch(text), text).toBeUndefined();
	});
});

describe('the staves', () => {
	it('puts E4 to F5 on the treble staff and G2 to A3 on the bass staff', () => {
		expect([STAFF_LINES.treble.bottom, STAFF_LINES.treble.top].map(named)).toEqual(['E4', 'F5']);
		expect([STAFF_LINES.bass.bottom, STAFF_LINES.bass.top].map(named)).toEqual(['G2', 'A3']);
	});

	it('writes middle C and above on the treble staff of a grand staff, and the rest on the bass', () => {
		expect(staffFor(MIDDLE_C, 'grand')).toBe('treble');
		expect(staffFor(MIDDLE_C - 1, 'grand')).toBe('bass');
		expect(staffFor(10, 'treble')).toBe('treble');
		expect(staffFor(40, 'bass')).toBe('bass');
	});

	it('draws middle C on one ledger line on either staff', () => {
		expect(ledgerLines(MIDDLE_C, 'treble')).toEqual([MIDDLE_C]);
		expect(ledgerLines(MIDDLE_C, 'bass')).toEqual([MIDDLE_C]);
	});

	it('draws ledger lines out from the staff, and none for a note just outside it', () => {
		expect(ledgerLines(29, 'treble')).toEqual([]);
		expect(ledgerLines(39, 'treble')).toEqual([]);
		expect(ledgerLines(25, 'treble').map(named)).toEqual(['C4', 'A3']);
		expect(ledgerLines(42, 'treble').map(named)).toEqual(['A5', 'C6']);
		expect(ledgerLines(14, 'bass').map(named)).toEqual(['E2', 'C2']);
		expect(ledgerLines(15, 'bass').map(named)).toEqual(['E2']);
		expect(ledgerLines(33, 'treble')).toEqual([]);
	});
});

describe('key signatures', () => {
	it('adds sharps from F and flats from B, in the order of fifths', () => {
		expect(keyLetters(7).join('')).toBe('FCGDAEB');
		expect(keyLetters(-7).join('')).toBe('BEADGCF');
		expect(keyLetters(2)).toEqual(['F', 'C']);
		expect(keyLetters(0)).toEqual([]);
	});

	it('writes each sign in its usual place on the treble staff', () => {
		expect(keySteps(7, 'treble').map(named)).toEqual(['F5', 'C5', 'G5', 'D5', 'A4', 'E5', 'B4']);
		expect(keySteps(-7, 'treble').map(named)).toEqual(['B4', 'E5', 'A4', 'D5', 'G4', 'C5', 'F4']);
	});

	it('writes them two octaves lower on the bass staff', () => {
		expect(keySteps(7, 'bass').map(named)).toEqual(['F3', 'C3', 'G3', 'D3', 'A2', 'E3', 'B2']);
		expect(keySteps(-3, 'bass').map(named)).toEqual(['B2', 'E3', 'A2']);
	});

	it('keeps every sign on the staff', () => {
		for (const staff of ['treble', 'bass'] as const)
			for (const step of [...keySteps(7, staff), ...keySteps(-7, staff)]) {
				expect(step).toBeGreaterThanOrEqual(STAFF_LINES[staff].bottom - 1);
				expect(step).toBeLessThanOrEqual(STAFF_LINES[staff].top + 1);
			}
	});

	it('takes up to seven sharps or flats', () => {
		expect([0, 7, -7, 3].every(isKey)).toBe(true);
		expect([8, -8, 1.5, Number.NaN].some(isKey)).toBe(false);
	});
});

describe('accidentalIn', () => {
	it('leaves out a sign the key signature gives', () => {
		expect(accidentalIn({ letter: 'F', alter: 1 }, 1)).toBeUndefined();
		expect(accidentalIn({ letter: 'B', alter: -1 }, -2)).toBeUndefined();
		expect(accidentalIn({ letter: 'C', alter: 0 }, 0)).toBeUndefined();
	});

	it('writes a natural on a letter the key signature changes', () => {
		expect(accidentalIn({ letter: 'F', alter: 0 }, 1)).toBe('♮');
		expect(accidentalIn({ letter: 'E', alter: 0 }, -3)).toBe('♮');
	});

	it('writes a sharp or flat the key signature does not give', () => {
		expect(accidentalIn({ letter: 'G', alter: 1 }, 2)).toBe('♯');
		expect(accidentalIn({ letter: 'A', alter: -1 }, 2)).toBe('♭');
		expect(accidentalIn({ letter: 'F', alter: -1 }, 1)).toBe('♭');
	});
});

describe('describeStaffFigure', () => {
	it('says the key signature in words', () => {
		expect(describeKey(0)).toBe('no sharps or flats');
		expect(describeKey(1)).toBe('1 sharp, F sharp');
		expect(describeKey(-3)).toBe('3 flats, B flat, E flat and A flat');
	});

	it('says the clef, the key signature and each note from left to right', () => {
		expect(
			describeStaffFigure('treble', 1, [
				{ pitches: ['G4'], name: 'G' },
				{ pitches: ['B4', 'G4', 'D4'], name: 'G major' },
				{ pitches: ['F♯5'] }
			])
		).toBe('Treble clef, 1 sharp, F sharp. Notes: G 4; D 4, G 4 and B 4 together, named G major; F sharp 5.');
	});

	it('names the grand staff and the bass clef', () => {
		expect(describeStaffFigure('grand', -1, [{ pitches: ['C4'], name: 'Middle C' }])).toBe(
			'Grand staff, treble clef above bass clef, 1 flat, B flat. Notes: C 4, named Middle C.'
		);
		expect(describeStaffFigure('bass', 0, [])).toBe('Bass clef, no sharps or flats. No notes.');
	});
});
