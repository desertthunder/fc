import { describe, expect, it } from 'vitest';
import { HARMONIC_NODES, harmonicNode, harmonicNote, harmonicPosition } from './harmonics';
import { TUNINGS } from './shapes';

const guitar = TUNINGS.guitar;

describe('harmonicNote', () => {
	it('sounds an octave at 12, an octave and a fifth at 7, two octaves at 5 and two octaves and a third at 4', () => {
		for (const [string, open] of guitar.strings.entries()) {
			expect(harmonicNote(guitar, string, 12)).toBe(open + 12);
			expect(harmonicNote(guitar, string, 7)).toBe(open + 19);
			expect(harmonicNote(guitar, string, 5)).toBe(open + 24);
			expect(harmonicNote(guitar, string, 4)).toBe(open + 28);
		}
	});

	it('gives the same note at 19 as at 7, at 24 as at 5 and at 9 as at 4', () => {
		expect(harmonicNote(guitar, 0, 19)).toBe(harmonicNote(guitar, 0, 7));
		expect(harmonicNote(guitar, 0, 24)).toBe(harmonicNote(guitar, 0, 5));
		expect(harmonicNote(guitar, 0, 9)).toBe(harmonicNote(guitar, 0, 4));
	});

	it('counts an artificial harmonic from the fretted note', () => {
		expect(harmonicNote(guitar, 3, 17, 5)).toBe(guitar.strings[3] + 5 + 12);
		expect(harmonicNote(guitar, 1, 9, 2)).toBe(guitar.strings[1] + 2 + 19);
	});

	it('refuses a touch where no harmonic rings', () => {
		expect(() => harmonicNote(guitar, 0, 6)).toThrow(RangeError);
		expect(() => harmonicNote(guitar, 0, 13, 3)).toThrow(RangeError);
	});
});

describe('harmonic nodes', () => {
	it('puts 12 and 24 on the wire, 7 and 19 a hair past it, and 4 and 9 just behind it', () => {
		expect(harmonicNode(12)?.at).toBe(12);
		expect(harmonicNode(24)?.at).toBeCloseTo(24, 10);
		expect(harmonicNode(7)?.at).toBeCloseTo(7.02, 2);
		expect(harmonicNode(19)?.at).toBeCloseTo(19.02, 2);
		expect(harmonicNode(5)?.at).toBeCloseTo(4.98, 2);
		expect(harmonicNode(4)?.at).toBeCloseTo(3.86, 2);
		expect(harmonicNode(9)?.at).toBeCloseTo(8.84, 2);
	});

	it('marks only the nodes at 4 and 9 as just behind the wire', () => {
		expect(HARMONIC_NODES.filter((found) => found.behind).map((found) => found.fret)).toEqual([4, 9]);
	});

	it('lists the nodes from the nut up', () => {
		const at = HARMONIC_NODES.map((found) => found.at);
		expect(at).toEqual([...at].sort((a, b) => a - b));
	});

	it('moves with the fretted note', () => {
		expect(harmonicPosition(12)).toBe(12);
		expect(harmonicPosition(16, 12)).toBeCloseTo(15.86, 2);
		expect(harmonicPosition(6)).toBe(6);
	});
});
