import { describe, expect, it } from 'vitest';
import {
	degreeLabel,
	findScale,
	parentIntervals,
	parseScale,
	SCALE_GROUPS,
	scaleNames,
	SCALES,
	type ScaleName,
	stepToSemitones
} from './scales';

const names = Object.keys(SCALES) as ScaleName[];

const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as const;
const SHIFT: Record<string, number> = { '': 0, '♯': 1, '♭': -1, '𝄫': -2 };

/** Semitones from C of notes written out, such as `C D♭ E♭ F♭`. */
const fromC = (written: string) =>
	written.split(' ').map((note) => (LETTER[note[0] as keyof typeof LETTER] + SHIFT[note.slice(1)] + 12) % 12);

/** Each new scale, written out from C. */
const WRITTEN: Partial<Record<ScaleName, string>> = {
	locrianNatural6: 'C D♭ E♭ F G♭ A B♭',
	ionianSharp5: 'C D E F G♯ A B',
	dorianSharp4: 'C D E♭ F♯ G A B♭',
	phrygianDominant: 'C D♭ E F G A♭ B♭',
	lydianSharp2: 'C D♯ E F♯ G A B',
	ultralocrian: 'C D♭ E♭ F♭ G♭ A♭ B𝄫',
	dorianFlat2: 'C D♭ E♭ F G A B♭',
	lydianAugmented: 'C D E F♯ G♯ A B',
	lydianDominant: 'C D E F♯ G A B♭',
	mixolydianFlat6: 'C D E F G A♭ B♭',
	locrianNatural2: 'C D E♭ F G♭ A♭ B♭',
	altered: 'C D♭ E♭ F♭ G♭ A♭ B♭',
	wholeTone: 'C D E F♯ G♯ A♯',
	halfWholeDiminished: 'C D♭ D♯ E F♯ G A B♭',
	wholeHalfDiminished: 'C D E♭ F G♭ G♯ A B',
	chromatic: 'C C♯ D D♯ E F F♯ G G♯ A A♯ B',
	harmonicMajor: 'C D E F G A♭ B',
	doubleHarmonic: 'C D♭ E F G A♭ B',
	hungarianMinor: 'C D E♭ F♯ G A♭ B'
};

describe('SCALES', () => {
	it('starts every scale on the root and stays inside one octave, rising', () => {
		for (const name of names) {
			const { intervals } = SCALES[name];
			expect(intervals[0], name).toBe(0);
			expect(
				[...intervals].sort((a, b) => a - b),
				name
			).toEqual(intervals);
			expect(intervals.at(-1), name).toBeLessThan(12);
		}
	});

	it('builds each mode by rotating the major scale', () => {
		const major = SCALES.major.intervals;
		const rotate = (from: number) => major.map((_, i) => (major[(i + from) % 7] - major[from] + 12) % 12);
		expect(rotate(1)).toEqual(SCALES.dorian.intervals);
		expect(rotate(2)).toEqual(SCALES.phrygian.intervals);
		expect(rotate(3)).toEqual(SCALES.lydian.intervals);
		expect(rotate(4)).toEqual(SCALES.mixolydian.intervals);
		expect(rotate(5)).toEqual(SCALES.minor.intervals);
		expect(rotate(6)).toEqual(SCALES.locrian.intervals);
	});

	it('builds the modes of harmonic and melodic minor by rotating them', () => {
		const modes = (parent: readonly number[]) =>
			parent.map((_, from) => parent.map((_, i) => (parent[(i + from) % 7] - parent[from] + 12) % 12));
		expect(modes(SCALES.harmonicMinor.intervals)).toEqual(
			(
				[
					'harmonicMinor',
					'locrianNatural6',
					'ionianSharp5',
					'dorianSharp4',
					'phrygianDominant',
					'lydianSharp2',
					'ultralocrian'
				] as const
			).map((name) => SCALES[name].intervals)
		);
		expect(modes(SCALES.melodicMinor.intervals)).toEqual(
			(
				[
					'melodicMinor',
					'dorianFlat2',
					'lydianAugmented',
					'lydianDominant',
					'mixolydianFlat6',
					'locrianNatural2',
					'altered'
				] as const
			).map((name) => SCALES[name].intervals)
		);
	});

	it.each(Object.entries(WRITTEN))('has the notes of %s written out from C', (name, written) => {
		expect(SCALES[name as ScaleName].intervals).toEqual(fromC(written));
	});

	it('has 31 scales, each in one of the five groups', () => {
		expect(names).toHaveLength(31);
		expect(Object.keys(WRITTEN)).toHaveLength(19);
		const groups = Object.keys(SCALE_GROUPS);
		expect([...new Set(names.map((name) => SCALES[name].group))]).toEqual(groups);
		expect(groups.map((group) => names.filter((name) => SCALES[name].group === group).length)).toEqual([7, 3, 7, 7, 7]);
	});

	it('gives every name, display or other, to one scale only', () => {
		const all = names.flatMap((name) => scaleNames(name).map((other) => [other, name] as const));
		for (const [other, name] of all) expect(findScale(other), other).toBe(name);
	});
});

describe('findScale', () => {
	it('finds a scale by its other names', () => {
		expect(findScale('Super Locrian')).toBe('altered');
		expect(findScale('Lydian ♭7')).toBe('lydianDominant');
		expect(findScale('Ionian')).toBe('major');
		expect(findScale('Aeolian')).toBe('minor');
	});

	it('ignores case, spacing and how accidentals are typed', () => {
		expect(findScale('  lydian   b7 ')).toBe('lydianDominant');
		expect(findScale('lydian flat 7')).toBe('lydianDominant');
		expect(findScale('lydian # 2')).toBe('lydianSharp2');
		expect(findScale('locrian natural 6')).toBe('locrianNatural6');
		expect(findScale('locrian nat6')).toBe('locrianNatural6');
		expect(findScale('half whole diminished')).toBe('halfWholeDiminished');
	});

	it('finds nothing for a name it does not know', () => {
		expect(findScale('hirajoshi')).toBeUndefined();
		expect(findScale('')).toBeUndefined();
	});
});

describe('parseScale', () => {
	it('reads a root and a scale', () => {
		expect(parseScale('D dorian')).toEqual({ root: 2, scale: 'dorian' });
		expect(parseScale('G lydian b7')).toEqual({ root: 7, scale: 'lydianDominant' });
		expect(parseScale('F♯ super locrian')).toEqual({ root: 6, scale: 'altered' });
		expect(parseScale('Bb whole tone')).toEqual({ root: 10, scale: 'wholeTone' });
		expect(parseScale('c# harmonic minor')).toEqual({ root: 1, scale: 'harmonicMinor' });
		expect(parseScale('B blues')).toEqual({ root: 11, scale: 'blues' });
	});

	it('reads nothing without a root, without a scale or with a name it does not know', () => {
		expect(parseScale('dorian')).toBeUndefined();
		expect(parseScale('D')).toBeUndefined();
		expect(parseScale('H dorian')).toBeUndefined();
		expect(parseScale('D hirajoshi')).toBeUndefined();
	});
});

describe('stepToSemitones', () => {
	it('returns the scale intervals for steps inside the first octave', () => {
		expect(SCALES.major.intervals.map((_, step) => stepToSemitones('major', step))).toEqual([0, 2, 4, 5, 7, 9, 11]);
	});

	it('continues into higher octaves', () => {
		expect(stepToSemitones('major', 7)).toBe(12);
		expect(stepToSemitones('minorPentatonic', 6)).toBe(15);
	});

	it('continues into lower octaves', () => {
		expect(stepToSemitones('major', -1)).toBe(-1);
		expect(stepToSemitones('minor', -7)).toBe(-12);
	});
});

describe('parentIntervals', () => {
	it('returns seven notes for every scale with seven notes or a parent, and the scale itself for the rest', () => {
		for (const name of names) {
			const { intervals, parent } = SCALES[name];
			expect(parentIntervals(name), name).toEqual(parent ? SCALES[parent].intervals : intervals);
			if (parent) expect(parentIntervals(name), name).toHaveLength(7);
		}
	});

	it('contains every note of a pentatonic scale, and all but the blue note of the blues scale', () => {
		expect(parentIntervals('majorPentatonic')).toEqual(expect.arrayContaining([...SCALES.majorPentatonic.intervals]));
		expect(parentIntervals('minorPentatonic')).toEqual(expect.arrayContaining([...SCALES.minorPentatonic.intervals]));
		expect(SCALES.blues.intervals.filter((i) => !parentIntervals('blues').includes(i))).toEqual([6]);
	});
});

describe('degreeLabel', () => {
	it('labels notes by their distance from the root', () => {
		expect(SCALES.minor.intervals.map((i) => degreeLabel('minor', i))).toEqual(['1', '2', '♭3', '4', '5', '♭6', '♭7']);
	});

	it('calls the raised fourth of lydian ♯4 and the blue note ♭5', () => {
		expect(degreeLabel('lydian', 6)).toBe('♯4');
		expect(degreeLabel('blues', 6)).toBe('♭5');
	});

	it('numbers the notes of a seven-note scale 1 to 7 in order', () => {
		const labels = (name: ScaleName) => SCALES[name].intervals.map((i) => degreeLabel(name, i));
		expect(labels('altered')).toEqual(['1', '♭2', '♭3', '♭4', '♭5', '♭6', '♭7']);
		expect(labels('ultralocrian')).toEqual(['1', '♭2', '♭3', '♭4', '♭5', '♭6', '𝄫7']);
		expect(labels('lydianSharp2')).toEqual(['1', '♯2', '3', '♯4', '5', '6', '7']);
		expect(labels('hungarianMinor')).toEqual(['1', '2', '♭3', '♯4', '5', '♭6', '7']);
	});

	it('names the notes of scales without seven notes', () => {
		const labels = (name: ScaleName) => SCALES[name].intervals.map((i) => degreeLabel(name, i));
		expect(labels('wholeTone')).toEqual(['1', '2', '3', '♯4', '♯5', '♭7']);
		expect(labels('halfWholeDiminished')).toEqual(['1', '♭2', '♯2', '3', '♯4', '5', '6', '♭7']);
		expect(labels('wholeHalfDiminished')).toEqual(['1', '2', '♭3', '4', '♭5', '♯5', '6', '7']);
		expect(labels('chromatic')).toHaveLength(12);
		expect(new Set(labels('chromatic')).size).toBe(12);
	});

	it('ignores the octave', () => {
		expect(degreeLabel('major', 16)).toBe('3');
		expect(degreeLabel('major', -5)).toBe('5');
	});
});
