import { describe, expect, it } from 'vitest';
import { diatonicChord } from './chords';
import { scalePositions } from './fretboard';
import { pitchClass } from './notes';
import { TUNINGS } from './shapes';
import { arpeggio, intervalShape, scaleInPairs, triadShapes } from './stringsets';

const GUITAR = TUNINGS.guitar;

/** String indexes count from the low E string, so guitarists' strings 3, 2 and 1 are 3, 4 and 5. */
const [E, A, D, G, B, HIGH_E] = [0, 1, 2, 3, 4, 5];

describe('intervalShape', () => {
	it('places a major third one fret higher when it crosses from the G string to the B string', () => {
		expect(intervalShape(GUITAR, { string: D, fret: 5 }, 4)).toEqual({
			same: { string: D, fret: 9 },
			next: { string: G, fret: 4 }
		});
		expect(intervalShape(GUITAR, { string: G, fret: 5 }, 4)).toEqual({
			same: { string: G, fret: 9 },
			next: { string: B, fret: 5 }
		});
	});

	it('places a fifth one fret higher when it crosses onto the B string', () => {
		expect(intervalShape(GUITAR, { string: E, fret: 5 }, 7).next).toEqual({ string: A, fret: 7 });
		expect(intervalShape(GUITAR, { string: D, fret: 7 }, 7).next).toEqual({ string: G, fret: 9 });
		expect(intervalShape(GUITAR, { string: G, fret: 7 }, 7).next).toEqual({ string: B, fret: 10 });
	});

	it('goes to the lower string for an interval down', () => {
		expect(intervalShape(GUITAR, { string: HIGH_E, fret: 0 }, -3)).toEqual({
			same: { string: HIGH_E, fret: -3 },
			next: { string: B, fret: 2 }
		});
	});

	it('has no next string past the last string or below an open string', () => {
		expect(intervalShape(GUITAR, { string: HIGH_E, fret: 3 }, 4).next).toBeNull();
		expect(intervalShape(GUITAR, { string: A, fret: 0 }, -7).next).toBeNull();
	});
});

describe('triadShapes', () => {
	const frets = (shapes: ReturnType<typeof triadShapes>) => shapes.map((shape) => shape.places.map((p) => p.fret));

	it('places C major on strings 3, 2 and 1', () => {
		const shapes = triadShapes(GUITAR, 0, '', [G, B, HIGH_E]);
		expect(frets(shapes)).toEqual([
			[5, 5, 3],
			[9, 8, 8],
			[12, 13, 12]
		]);
		expect(shapes.map((shape) => shape.top)).toEqual(['fifth', 'root', 'third']);
		expect(shapes.map((shape) => [shape.lowest, shape.highest])).toEqual([
			[3, 5],
			[8, 9],
			[12, 13]
		]);
	});

	it('places G major on strings 3, 2 and 1', () => {
		expect(frets(triadShapes(GUITAR, 7, '', [G, B, HIGH_E]))).toEqual([
			[12, 12, 10],
			[16, 15, 15],
			[19, 20, 19]
		]);
	});

	it('places A minor on the low strings', () => {
		const shapes = triadShapes(GUITAR, 9, 'm', [E, A, D]);
		expect(frets(shapes)).toEqual([
			[5, 3, 2],
			[8, 7, 7],
			[12, 12, 10]
		]);
		expect(shapes[0].places.map((p) => p.note)).toEqual([45, 48, 52]);
	});

	it('puts the named tone on the highest string', () => {
		const tones = { root: 0, third: 3, fifth: 7 };
		for (const shape of triadShapes(GUITAR, 9, 'm', [D, G, B])) {
			expect(pitchClass(shape.places[2].note - 9)).toBe(tones[shape.top]);
		}
	});

	it('refuses a four-note chord and strings out of order', () => {
		expect(() => triadShapes(GUITAR, 0, '7', [G, B, HIGH_E])).toThrow(RangeError);
		expect(() => triadShapes(GUITAR, 0, '', [B, G, HIGH_E])).toThrow(RangeError);
		expect(() => triadShapes(GUITAR, 0, '', [G, B, 6])).toThrow(RangeError);
	});
});

describe('scaleInPairs', () => {
	it('runs G major in thirds on strings 2 and 1', () => {
		const pairs = scaleInPairs(GUITAR, 7, 'major', 'thirds', [B, HIGH_E]);
		expect(pairs.map((pair) => pair.quality)).toEqual(['major', 'minor', 'minor', 'major', 'major', 'minor', 'minor']);
		expect(pairs.map((pair) => [pair.lower.fret, pair.upper.fret])).toEqual([
			[8, 7],
			[10, 8],
			[12, 10],
			[13, 12],
			[15, 14],
			[17, 15],
			[19, 17]
		]);
		expect(pairs.map((pair) => pair.degree)).toEqual([0, 1, 2, 3, 4, 5, 6]);
	});

	it('runs A minor in sixths on strings 3 and 1', () => {
		const pairs = scaleInPairs(GUITAR, 9, 'minor', 'sixths', [G, HIGH_E]);
		expect(pairs.map((pair) => pair.semitones)).toEqual([8, 8, 9, 9, 8, 9, 9]);
		expect(pairs.map((pair) => pair.quality)).toEqual(['minor', 'minor', 'major', 'major', 'minor', 'major', 'major']);
		expect(pairs.map((pair) => [pair.lower.fret, pair.upper.fret])).toEqual([
			[2, 1],
			[4, 3],
			[5, 5],
			[7, 7],
			[9, 8],
			[10, 10],
			[12, 12]
		]);
		expect(pairs[0].lower.note).toBe(57);
	});

	it('refuses a scale without seven notes', () => {
		expect(() => scaleInPairs(GUITAR, 9, 'minorPentatonic', 'thirds', [B, HIGH_E])).toThrow(RangeError);
	});
});

describe('arpeggio', () => {
	it('picks G major out of the first position of C major', () => {
		const position = scalePositions(GUITAR, 0, 'major')[0];
		const places = arpeggio(position, diatonicChord(0, 'major', 4));
		expect(places.map((p) => [p.string, p.fret, p.tone])).toEqual([
			[E, 7, 1],
			[E, 10, 2],
			[A, 10, 0],
			[D, 9, 1],
			[G, 7, 2],
			[B, 8, 0],
			[HIGH_E, 7, 1],
			[HIGH_E, 10, 2]
		]);
		expect(places.every((p) => position.places.some((q) => q.note === p.note && q.finger === p.finger))).toBe(true);
	});

	it('picks every chord tone of A minor out of each position of A minor', () => {
		const chord = diatonicChord(9, 'minor', 0);
		for (const position of scalePositions(GUITAR, 9, 'minor')) {
			const places = arpeggio(position, chord);
			const expected = position.places.filter((p) => chord.pitchClasses.includes(pitchClass(p.note)));
			expect(places.map((p) => p.note)).toEqual(expected.map((p) => p.note));
			expect(new Set(places.map((p) => p.tone))).toEqual(new Set([0, 1, 2]));
		}
	});

	it('leaves out a chord tone the position does not hold', () => {
		const position = scalePositions(GUITAR, 9, 'minor')[0];
		const places = arpeggio(position, { pitchClasses: [4, 8, 11] });
		expect(places.length).toBeGreaterThan(0);
		expect(places.some((p) => p.tone === 1)).toBe(false);
	});
});
