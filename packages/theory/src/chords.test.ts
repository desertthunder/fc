import { describe, expect, it } from 'vitest';
import {
	CHORD_ORDERS,
	CHORD_QUALITIES,
	type ChordQuality,
	chordIntervals,
	chordSymbol,
	chordTypeName,
	diatonicChord,
	parseChordSymbol,
	progressionChords,
	PROGRESSIONS,
	romanNumeral,
	voicedIntervals
} from './chords';
import { NOTE_NAMES_FLAT, NOTE_NAMES_SHARP, noteNames } from './notes';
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

describe('progressionChords', () => {
	const bluesIn = (key: number) =>
		progressionChords(key, 'major', 'blues').map((chord) =>
			chordSymbol(chord, noteNames(key, parentIntervals('major')))
		);

	it('plays the twelve-bar blues in A as I I I I, IV IV I I, V IV I I, each a dominant seventh', () => {
		expect(bluesIn(9)).toEqual(['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'A7']);
		expect(progressionChords(9, 'major', 'blues').map((chord) => romanNumeral(chord, 'major'))).toEqual([
			'I7',
			'I7',
			'I7',
			'I7',
			'IV7',
			'IV7',
			'I7',
			'I7',
			'V7',
			'IV7',
			'I7',
			'I7'
		]);
	});

	it('plays the twelve-bar blues in E', () => {
		expect(bluesIn(4)).toEqual(['E7', 'E7', 'E7', 'E7', 'A7', 'A7', 'E7', 'E7', 'B7', 'A7', 'E7', 'E7']);
		expect(progressionChords(4, 'minor', 'blues', true)[8].pitchClasses).toEqual([11, 3, 6, 9]);
	});

	it('builds the other progressions on the scale, as diatonicChord does', () => {
		expect(progressionChords(0, 'major', '251', true)).toEqual(
			[1, 4, 0, 0].map((degree) => diatonicChord(0, 'major', degree, true))
		);
	});
});

describe('PROGRESSIONS and CHORD_ORDERS', () => {
	it('names each four-bar progression by its degrees, counting from 1', () => {
		for (const [name, steps] of Object.entries(PROGRESSIONS).filter(([name]) => name !== 'blues')) {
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

describe('parseChordSymbol', () => {
	it('reads what chordSymbol writes, for every root and quality', () => {
		for (const names of [NOTE_NAMES_SHARP, NOTE_NAMES_FLAT])
			for (let root = 0; root < 12; root++)
				for (const quality of CHORD_QUALITIES)
					expect(parseChordSymbol(chordSymbol({ root, quality }, names))).toEqual({ root, quality });
	});

	it('takes # and b for sharps and flats, and quality keys as suffixes', () => {
		expect(parseChordSymbol('F#m')).toEqual({ root: 6, quality: 'm' });
		expect(parseChordSymbol('Bb7')).toEqual({ root: 10, quality: '7' });
		expect(parseChordSymbol('Cb')).toEqual({ root: 11, quality: '' });
		expect(parseChordSymbol('Bdim')).toEqual({ root: 11, quality: 'dim' });
		expect(parseChordSymbol('Am7b5')).toEqual({ root: 9, quality: 'm7b5' });
	});

	it('reads ninths, elevenths, thirteenths and the seventh sus4', () => {
		expect(parseChordSymbol('Dm9')).toEqual({ root: 2, quality: 'm9' });
		expect(parseChordSymbol('G13')).toEqual({ root: 7, quality: '13' });
		expect(parseChordSymbol('Ebmaj9')).toEqual({ root: 3, quality: 'maj9' });
		expect(parseChordSymbol('C11')).toEqual({ root: 0, quality: '11' });
		expect(parseChordSymbol('A9')).toEqual({ root: 9, quality: '9' });
		expect(parseChordSymbol('D7sus4')).toEqual({ root: 2, quality: '7sus4' });
	});

	it('refuses anything else', () => {
		for (const symbol of ['', 'H', 'em', 'Csus', 'C#b', 'Am add9']) expect(() => parseChordSymbol(symbol)).toThrow();
	});
});

describe('the extended chords', () => {
	/** Each chord's notes on C, written out, as names from C upward. */
	const ON_C: readonly [ChordQuality, string, string[]][] = [
		['9', 'C9', ['C', 'E', 'G', 'B♭', 'D']],
		['maj9', 'Cmaj9', ['C', 'E', 'G', 'B', 'D']],
		['m9', 'Cm9', ['C', 'E♭', 'G', 'B♭', 'D']],
		['11', 'C11', ['C', 'E', 'G', 'B♭', 'D', 'F']],
		['13', 'C13', ['C', 'E', 'G', 'B♭', 'D', 'F', 'A']],
		['7sus4', 'C7sus4', ['C', 'F', 'G', 'B♭']]
	];

	it('builds each one on C from the notes it is written with', () => {
		for (const [quality, symbol, notes] of ON_C) {
			expect(
				chordIntervals(quality).map((interval) => NOTE_NAMES_FLAT[interval % 12]),
				quality
			).toEqual(notes);
			expect(chordSymbol({ root: 0, quality }, NOTE_NAMES_FLAT)).toBe(symbol);
		}
	});

	it('stacks the ninth, eleventh and thirteenth above the octave', () => {
		expect(chordIntervals('13')).toEqual([0, 4, 7, 10, 14, 17, 21]);
	});

	it('names each one', () => {
		expect(ON_C.map(([quality]) => chordTypeName(quality))).toEqual([
			'dominant ninth',
			'major ninth',
			'minor ninth',
			'eleventh',
			'thirteenth',
			'seventh sus4'
		]);
		for (const quality of CHORD_QUALITIES) expect(chordTypeName(quality), quality).not.toBe('');
	});

	it('leaves out the fifth of a ninth, the third of an eleventh, and the fifth and eleventh of a thirteenth', () => {
		expect(voicedIntervals('9')).toEqual([0, 4, 10, 14]);
		expect(voicedIntervals('11')).toEqual([0, 7, 10, 14, 17]);
		expect(voicedIntervals('13')).toEqual([0, 4, 10, 14, 21]);
		expect(voicedIntervals('maj9')).toEqual(chordIntervals('maj9'));
		expect(voicedIntervals('m7')).toEqual(chordIntervals('m7'));
	});

	it('is never one of the chords a key is built from', () => {
		for (const scale of ['major', 'minor'] as const)
			for (const degree of degrees) {
				expect(['9', 'maj9', 'm9', '11', '13', '7sus4']).not.toContain(diatonicChord(0, scale, degree).quality);
				expect(['9', 'maj9', 'm9', '11', '13', '7sus4']).not.toContain(diatonicChord(0, scale, degree, true).quality);
			}
	});
});
