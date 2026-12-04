import { describe, expect, it } from 'vitest';
import { CHORD_QUALITIES, chordIntervals } from './chords';
import { pitchClass } from './notes';
import { chordShape, fingerShape, shapeNotes, solveShape, type StringedInstrument, TUNINGS } from './shapes';

const X = null;
const ROOTS = Array.from({ length: 12 }, (_, root) => root);
const sorted = (values: Iterable<number>) => [...new Set(values)].sort((a, b) => a - b);

describe('chordIntervals', () => {
	it('gives the tones of a quality above its root', () => {
		expect(chordIntervals('')).toEqual([0, 4, 7]);
		expect(chordIntervals('m7b5')).toEqual([0, 3, 6, 10]);
		expect(CHORD_QUALITIES).toHaveLength(12);
	});
});

describe('fingerShape', () => {
	it('fingers open chords the way they are taught', () => {
		expect(fingerShape([X, 3, 2, 0, 1, 0]).fingers).toEqual([0, 3, 2, 0, 1, 0]);
		expect(fingerShape([0, 2, 2, 1, 0, 0]).fingers).toEqual([0, 2, 3, 1, 0, 0]);
		expect(fingerShape([X, X, 0, 2, 3, 2]).fingers).toEqual([0, 0, 0, 1, 3, 2]);
		expect(fingerShape([X, 2, 1, 2, 0, 2]).fingers).toEqual([0, 2, 1, 3, 0, 4]);
	});

	it('uses a barre when four or more strings are fretted', () => {
		const f = fingerShape([1, 3, 3, 2, 1, 1]);
		expect(f.barre).toEqual({ fret: 1, from: 0, to: 5 });
		expect(f.fingers).toEqual([1, 3, 4, 2, 1, 1]);
		expect(fingerShape([X, 2, 4, 4, 3, 2]).fingers).toEqual([0, 1, 3, 4, 2, 1]);
	});

	it('does not barre across an open string, or for three notes', () => {
		expect(fingerShape([X, 0, 2, 2, 2, 0]).barre).toBeUndefined();
		expect(fingerShape([3, 2, 0, 0, 0, 3]).barre).toBeUndefined();
	});

	it('draws from the nut when the shape fits and from its lowest fret when it does not', () => {
		expect(fingerShape([1, 3, 3, 2, 1, 1]).base).toBe(1);
		expect(fingerShape([X, 3, 5, 5, 5, 3]).base).toBe(3);
		expect(fingerShape([0, 0, 0, 0]).base).toBe(1);
	});
});

describe('chordShape on guitar', () => {
	const frets = (root: number, quality: Parameters<typeof chordShape>[2]) => chordShape('guitar', root, quality).frets;

	it('gives the familiar open chords', () => {
		expect(frets(0, '')).toEqual([X, 3, 2, 0, 1, 0]);
		expect(frets(7, '')).toEqual([3, 2, 0, 0, 0, 3]);
		expect(frets(2, '')).toEqual([X, X, 0, 2, 3, 2]);
		expect(frets(9, '')).toEqual([X, 0, 2, 2, 2, 0]);
		expect(frets(4, '')).toEqual([0, 2, 2, 1, 0, 0]);
		expect(frets(9, 'm')).toEqual([X, 0, 2, 2, 1, 0]);
		expect(frets(4, 'm')).toEqual([0, 2, 2, 0, 0, 0]);
		expect(frets(2, 'm')).toEqual([X, X, 0, 2, 3, 1]);
		expect(frets(7, '7')).toEqual([3, 2, 0, 0, 0, 1]);
	});

	it('gives barre chords where there is no open shape', () => {
		expect(frets(5, '')).toEqual([1, 3, 3, 2, 1, 1]);
		expect(frets(11, 'm')).toEqual([X, 2, 4, 4, 3, 2]);
		expect(frets(10, '')).toEqual([X, 1, 3, 3, 3, 1]);
		expect(frets(11, 'dim')).toEqual([X, 2, 3, 4, 3, X]);
	});
});

describe('chordShape on ukulele', () => {
	const frets = (root: number, quality: Parameters<typeof chordShape>[2]) => chordShape('ukulele', root, quality).frets;

	it('gives the shapes in every chord chart', () => {
		expect(frets(0, '')).toEqual([0, 0, 0, 3]);
		expect(frets(7, '')).toEqual([0, 2, 3, 2]);
		expect(frets(9, 'm')).toEqual([2, 0, 0, 0]);
		expect(frets(5, '')).toEqual([2, 0, 1, 0]);
		expect(frets(2, '')).toEqual([2, 2, 2, 0]);
		expect(frets(2, 'm')).toEqual([2, 2, 1, 0]);
		expect(frets(9, '')).toEqual([2, 1, 0, 0]);
		expect(frets(4, 'm')).toEqual([0, 4, 0, 2]);
		expect(frets(10, '')).toEqual([3, 2, 1, 1]);
		expect(frets(7, '7')).toEqual([0, 2, 1, 2]);
		expect(frets(0, '7')).toEqual([0, 0, 0, 1]);
		expect(frets(9, 'm7')).toEqual([0, 0, 0, 0]);
	});
});

describe('every chord', () => {
	for (const instrument of ['guitar', 'ukulele'] as StringedInstrument[]) {
		it(`sounds only its own notes on ${instrument}, and can be held`, () => {
			for (const root of ROOTS) {
				for (const quality of CHORD_QUALITIES) {
					const shape = chordShape(instrument, root, quality);
					const where = `${instrument} ${root} ${quality || 'major'} ${JSON.stringify(shape.frets)}`;
					const sounded = sorted(shapeNotes(TUNINGS[instrument], shape).map(pitchClass));
					const tones = chordIntervals(quality).map((interval) => pitchClass(root + interval));
					expect(
						sounded.every((pc) => tones.includes(pc)),
						where
					).toBe(true);
					// A seventh chord may leave out its fifth, as the open C7 does. Nothing else may go missing.
					const missing = tones.filter((pc) => !sounded.includes(pc));
					expect(tones.length === 4 ? missing.every((pc) => pc === tones[2]) : missing.length === 0, where).toBe(true);
					expect(Math.max(...shape.fingers), where).toBeLessThanOrEqual(4);
					// One hand has to reach it.
					const fretted = shape.frets.flatMap((fret) => (fret ? [fret] : []));
					if (fretted.length) expect(Math.max(...fretted) - Math.min(...fretted), where).toBeLessThanOrEqual(3);
				}
			}
		});
	}

	it('puts the root in the bass on guitar', () => {
		for (const root of ROOTS) {
			for (const quality of CHORD_QUALITIES) {
				const notes = shapeNotes(TUNINGS.guitar, chordShape('guitar', root, quality));
				expect(pitchClass(notes[0]), `${root} ${quality}`).toBe(root);
			}
		}
	});
});

describe('solveShape', () => {
	it('works on a tuning with no written forms', () => {
		const dropD = { name: 'Drop D', strings: [38, 45, 50, 55, 59, 64] };
		const shape = solveShape(dropD, [2, 6, 9]);
		expect(shape).not.toBeNull();
		expect(sorted(shapeNotes(dropD, shape!).map(pitchClass))).toEqual([2, 6, 9]);
	});

	it('returns nothing when the chord has more notes than there are strings', () => {
		expect(solveShape({ name: 'Two strings', strings: [60, 67] }, [0, 4, 7])).toBeNull();
	});
});
