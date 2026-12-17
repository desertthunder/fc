import { NOTE_NAMES_FLAT, NOTE_NAMES_SHARP, TUNINGS } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import {
	clampPlace,
	describeBoard,
	type FretDot,
	harmonicOnBoard,
	harmonicWire,
	harmonicWords,
	markerCount,
	moveCursor,
	onBoard,
	placePitchClass,
	ROLE_COLORS,
	spokenPlace,
	stringNumber
} from './fretboard';
import { contrast, THEMES } from './testing/tokens';

const guitar = TUNINGS.guitar.strings;
const ukulele = TUNINGS.ukulele.strings;
const dropD = [38, ...guitar.slice(1)];
const neck = { from: 0, to: 12 };

describe('placePitchClass', () => {
	it('adds the fret to the open string', () => {
		expect(placePitchClass(guitar, { string: 3, fret: 5 })).toBe(0);
		expect(placePitchClass(guitar, { string: 0, fret: 0 })).toBe(4);
		expect(placePitchClass(dropD, { string: 0, fret: 0 })).toBe(2);
		expect(placePitchClass(guitar, { string: 5, fret: 12 })).toBe(4);
	});
});

describe('stringNumber', () => {
	it('numbers the highest string 1', () => {
		expect(stringNumber(guitar, 5)).toBe(1);
		expect(stringNumber(guitar, 0)).toBe(6);
		expect(stringNumber(ukulele, 0)).toBe(4);
	});
});

describe('markerCount', () => {
	it('puts one dot at the odd frets and two at each octave', () => {
		expect([0, 1, 3, 5, 7, 9, 12, 15, 24].map(markerCount)).toEqual([0, 0, 1, 1, 1, 1, 2, 1, 2]);
	});
});

describe('onBoard and clampPlace', () => {
	it('keeps places inside the strings and the frets drawn', () => {
		expect(onBoard(guitar, { from: 5, to: 8 }, { string: 2, fret: 5 })).toBe(true);
		expect(onBoard(guitar, { from: 5, to: 8 }, { string: 2, fret: 4 })).toBe(false);
		expect(onBoard(guitar, neck, { string: 6, fret: 0 })).toBe(false);
		expect(onBoard(guitar, neck, { string: 1.5, fret: 0 })).toBe(false);
		expect(clampPlace(guitar, { from: 5, to: 8 }, { string: 9, fret: 0 })).toEqual({ string: 5, fret: 5 });
	});
});

describe('moveCursor', () => {
	const at = { string: 2, fret: 5 };

	it('moves up to the higher string and right up the neck', () => {
		expect(moveCursor(guitar, neck, at, 'ArrowUp')).toEqual({ string: 3, fret: 5 });
		expect(moveCursor(guitar, neck, at, 'ArrowDown')).toEqual({ string: 1, fret: 5 });
		expect(moveCursor(guitar, neck, at, 'ArrowRight')).toEqual({ string: 2, fret: 6 });
		expect(moveCursor(guitar, neck, at, 'ArrowLeft')).toEqual({ string: 2, fret: 4 });
	});

	it('swaps left and right on a left-handed board', () => {
		expect(moveCursor(guitar, neck, at, 'ArrowRight', true)).toEqual({ string: 2, fret: 4 });
		expect(moveCursor(guitar, neck, at, 'ArrowLeft', true)).toEqual({ string: 2, fret: 6 });
	});

	it('stops at the edges', () => {
		expect(moveCursor(guitar, neck, { string: 5, fret: 12 }, 'ArrowUp')).toEqual({ string: 5, fret: 12 });
		expect(moveCursor(guitar, neck, { string: 5, fret: 12 }, 'ArrowRight')).toEqual({ string: 5, fret: 12 });
		expect(moveCursor(guitar, { from: 3, to: 9 }, { string: 0, fret: 3 }, 'ArrowLeft')).toEqual({ string: 0, fret: 3 });
	});

	it('goes to the ends of the string with Home and End, and ignores other keys', () => {
		expect(moveCursor(guitar, { from: 3, to: 9 }, at, 'Home')).toEqual({ string: 2, fret: 3 });
		expect(moveCursor(guitar, { from: 3, to: 9 }, at, 'End')).toEqual({ string: 2, fret: 9 });
		expect(moveCursor(guitar, neck, at, 'a')).toBeNull();
	});
});

/** No name for any pitch class, as a board that asks for the note passes. */
const UNNAMED: readonly string[] = Array.from({ length: 12 }, () => '');

describe('spokenPlace', () => {
	it('says the string number, the fret and the note', () => {
		expect(spokenPlace(guitar, { string: 3, fret: 5 }, NOTE_NAMES_SHARP)).toBe('String 3, fret 5, C');
		expect(spokenPlace(guitar, { string: 0, fret: 0 }, NOTE_NAMES_SHARP)).toBe('String 6, open, E');
		expect(spokenPlace(guitar, { string: 1, fret: 1 }, NOTE_NAMES_FLAT)).toBe('String 5, fret 1, B♭');
	});

	it('leaves the note out when its name is blank, as on a board that asks for it', () => {
		expect(spokenPlace(guitar, { string: 3, fret: 5 }, UNNAMED, { role: 'next' })).toBe('String 3, fret 5, next note');
	});

	it('adds the role, and a label that is not the note name', () => {
		const place = { string: 1, fret: 3 };
		expect(spokenPlace(guitar, place, NOTE_NAMES_SHARP, { role: 'root', label: 'C' })).toBe(
			'String 5, fret 3, C, root'
		);
		expect(spokenPlace(guitar, place, NOTE_NAMES_SHARP, { role: 'next', label: '2' })).toBe(
			'String 5, fret 3, C, next note, marked 2'
		);
	});
});

describe('describeBoard', () => {
	it('says when nothing is marked', () => {
		expect(describeBoard(guitar, neck, [], NOTE_NAMES_SHARP)).toBe('Frets 0 to 12. No notes marked.');
	});

	it('leaves the notes out when their names are blank', () => {
		expect(describeBoard(guitar, neck, [{ string: 3, fret: 5, role: 'next' }], UNNAMED)).toBe(
			'Frets 0 to 12. Next note: string 3, fret 5.'
		);
	});

	it('lists each role in turn, from string 1 down, and leaves out dots off the board', () => {
		const dots: FretDot[] = [
			{ string: 0, fret: 5, role: 'scale' },
			{ string: 0, fret: 8, role: 'root', label: 'C' },
			{ string: 1, fret: 7, role: 'scale', label: '♭3' },
			{ string: 1, fret: 5, role: 'scale' },
			{ string: 1, fret: 6, role: 'next' },
			{ string: 4, fret: 13, role: 'tone' }
		];
		expect(describeBoard(guitar, { from: 5, to: 8 }, dots, NOTE_NAMES_SHARP)).toBe(
			'Frets 5 to 8. Next note: string 5, fret 6 D♯. Root: string 6, fret 8 C. In the scale: string 5, fret 5 D and fret 7 E marked ♭3; string 6, fret 5 A.'
		);
	});

	it('names added notes after chord notes and before the rest of the scale', () => {
		const dots: FretDot[] = [
			{ string: 0, fret: 5, role: 'scale' },
			{ string: 0, fret: 7, role: 'added' },
			{ string: 1, fret: 7, role: 'tone' }
		];
		expect(describeBoard(guitar, { from: 5, to: 8 }, dots, NOTE_NAMES_SHARP)).toBe(
			'Frets 5 to 8. Chord note: string 5, fret 7 E. Added note: string 6, fret 7 B. In the scale: string 6, fret 5 A.'
		);
	});

	it('names each bracket and its frets after the dots', () => {
		expect(
			describeBoard(
				guitar,
				{ from: 0, to: 5 },
				[{ string: 1, fret: 3, role: 'root' }],
				NOTE_NAMES_SHARP,
				[],
				[
					{ from: 0, to: 3, label: 'C form' },
					{ from: 3, to: 3, label: 'Shared' }
				]
			)
		).toBe('Frets 0 to 5. Root: string 5, fret 3 C. Brackets: C form, frets 0 to 3; Shared, fret 3.');
	});

	it('names the strings of a four-string board', () => {
		expect(describeBoard(ukulele, { from: 0, to: 0 }, [{ string: 0, fret: 0, role: 'tone' }], NOTE_NAMES_SHARP)).toBe(
			'Fret 0. Chord note: string 4, open G.'
		);
	});
});

describe('ROLE_COLORS', () => {
	describe.each(Object.entries(THEMES))('on the %s page', (_, tokens) => {
		it.each(Object.entries(ROLE_COLORS))('writes %s labels at 4.5:1 or more', (_, { fill, ink }) => {
			expect(tokens[fill]).toBeDefined();
			expect(tokens[ink]).toBeDefined();
			expect(contrast(tokens[fill], tokens[ink])).toBeGreaterThanOrEqual(4.5);
		});
	});
});

describe('harmonics', () => {
	it('says what a natural harmonic sounds and where it is touched', () => {
		expect(harmonicWords(guitar, { string: 5, touch: 7 }, NOTE_NAMES_SHARP)).toBe('harmonic at fret 7, sounds B');
		expect(harmonicWords(guitar, { string: 0, touch: 4, next: true }, NOTE_NAMES_SHARP)).toBe(
			'harmonic just behind fret 4, sounds G♯, next note'
		);
	});

	it('names the fretted note and the touched fret of an artificial harmonic', () => {
		expect(harmonicWords(guitar, { string: 2, fretted: 5, touch: 17 }, NOTE_NAMES_SHARP)).toBe(
			'artificial harmonic, fret 5 G, touch fret 17, sounds G'
		);
	});

	it('draws a harmonic on its wire, or just behind it for frets 4 and 9', () => {
		expect(harmonicWire({ string: 0, touch: 12 })).toBe(12);
		expect(harmonicWire({ string: 0, touch: 4 })).toBeCloseTo(3.86, 2);
		expect(harmonicWire({ string: 0, fretted: 5, touch: 17 })).toBe(17);
	});

	it('leaves out a harmonic off the board or where none rings', () => {
		expect(harmonicOnBoard(guitar, neck, { string: 0, touch: 12 })).toBe(true);
		expect(harmonicOnBoard(guitar, neck, { string: 0, touch: 19 })).toBe(false);
		expect(harmonicOnBoard(guitar, neck, { string: 0, touch: 6 })).toBe(false);
	});

	it('lists harmonics after the dots in the description', () => {
		expect(
			describeBoard(guitar, neck, [{ string: 2, fret: 5, role: 'tone' }], NOTE_NAMES_SHARP, [
				{ string: 0, touch: 12 },
				{ string: 2, fretted: 5, touch: 17 },
				{ string: 5, touch: 5 }
			])
		).toBe(
			'Frets 0 to 12. Chord note: string 4, fret 5 G. Harmonics: string 1, harmonic at fret 5, sounds E; ' +
				'string 6, harmonic at fret 12, sounds E.'
		);
		expect(describeBoard(guitar, neck, [], NOTE_NAMES_SHARP, [{ string: 0, touch: 7 }])).toBe(
			'Frets 0 to 12. Harmonics: string 6, harmonic at fret 7, sounds B.'
		);
	});
});
