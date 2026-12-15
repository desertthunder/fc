import { describe, expect, it } from 'vitest';
import { CHORD_ORDERS, chordSymbol, diatonicChord, PROGRESSIONS, romanNumeral } from './chords';
import { noteNames } from './notes';
import { parentIntervals, type ScaleName } from './scales';

const degrees = [0, 1, 2, 3, 4, 5, 6];
const symbols = (key: number, scale: ScaleName, seventh = false) => {
	const names = noteNames(key, parentIntervals(scale));
	return degrees.map((degree) => chordSymbol(diatonicChord(key, scale, degree, seventh), names));
};
const numerals = (scale: ScaleName, seventh = false) =>
	degrees.map((degree) => romanNumeral(diatonicChord(0, scale, degree, seventh), scale));

describe('diatonicChord', () => {
	it('builds the triads of a major key', () => {
		expect(symbols(0, 'major')).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°']);
	});

	it('builds the triads of a minor key', () => {
		expect(symbols(9, 'minor')).toEqual(['Am', 'B°', 'C', 'Dm', 'Em', 'F', 'G']);
	});

	it('builds seventh chords', () => {
		expect(symbols(0, 'major', true)).toEqual(['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bø7']);
	});

	it('names the altered chords of harmonic minor', () => {
		expect(symbols(9, 'harmonicMinor')).toEqual(['Am', 'B°', 'C+', 'Dm', 'E', 'F', 'G♯°']);
		expect(symbols(9, 'harmonicMinor', true)).toEqual(['Am(maj7)', 'Bø7', 'Cmaj7♯5', 'Dm7', 'E7', 'Fmaj7', 'G♯°7']);
	});

	it('spells flat keys with flats', () => {
		expect(symbols(3, 'major')).toEqual(['E♭', 'Fm', 'Gm', 'A♭', 'B♭', 'Cm', 'D°']);
	});

	it('takes pentatonic and blues chords from the parent scale', () => {
		expect(symbols(9, 'minorPentatonic')).toEqual(symbols(9, 'minor'));
		expect(symbols(9, 'blues')).toEqual(symbols(9, 'minor'));
		expect(symbols(0, 'majorPentatonic')).toEqual(symbols(0, 'major'));
	});

	it('lists pitch classes root first', () => {
		expect(diatonicChord(0, 'major', 4, true)).toEqual({
			degree: 4,
			intervals: [0, 4, 7, 10],
			quality: '7',
			root: 7,
			pitchClasses: [7, 11, 2, 5]
		});
	});
});

describe('romanNumeral', () => {
	it('uses case for major and minor', () => {
		expect(numerals('major')).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
	});

	it('marks degrees that differ from the major scale', () => {
		expect(numerals('minor')).toEqual(['i', 'ii°', '♭III', 'iv', 'v', '♭VI', '♭VII']);
		expect(numerals('lydian')).toEqual(['I', 'II', 'iii', '♯iv°', 'V', 'vi', 'vii']);
	});

	it('writes sevenths', () => {
		expect(numerals('major', true)).toEqual(['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7']);
	});
});

describe('PROGRESSIONS and CHORD_ORDERS', () => {
	it('names each progression by its degrees, counting from 1', () => {
		for (const [name, steps] of Object.entries(PROGRESSIONS)) {
			expect(
				steps
					.slice(0, name.length)
					.map((step) => step + 1)
					.join(''),
				name
			).toBe(name);
			expect(steps, name).toHaveLength(4);
		}
	});

	it('visits all seven chords and returns to the first', () => {
		for (const [name, order] of Object.entries(CHORD_ORDERS)) {
			expect(new Set(order).size, name).toBe(7);
			expect([order[0], order.at(-1)], name).toEqual([0, 0]);
		}
	});

	it('moves up a fourth each time in the circle order', () => {
		const { circle } = CHORD_ORDERS;
		for (let i = 1; i < circle.length; i++) expect((circle[i] - circle[i - 1] + 7) % 7).toBe(3);
	});
});

describe('chordSymbol', () => {
	it('writes the sus, power, sixth and add9 chords', () => {
		const names = noteNames(0, [0, 2, 4, 5, 7, 9, 11]);
		expect(chordSymbol({ root: 9, quality: 'sus2' }, names)).toBe('Asus2');
		expect(chordSymbol({ root: 2, quality: 'sus4' }, names)).toBe('Dsus4');
		expect(chordSymbol({ root: 4, quality: '5' }, names)).toBe('E5');
		expect(chordSymbol({ root: 7, quality: '6' }, names)).toBe('G6');
		expect(chordSymbol({ root: 0, quality: 'add9' }, names)).toBe('Cadd9');
	});
});
