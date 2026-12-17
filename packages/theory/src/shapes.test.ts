import { describe, expect, it } from 'vitest';
import { CHORD_QUALITIES, type ChordQuality, chordIntervals } from './chords';
import { pitchClass } from './notes';
import {
	chordShape,
	chordShapes,
	fingerShape,
	shapeNotes,
	slashShape,
	solveShape,
	type StringedInstrument,
	TUNINGS
} from './shapes';

const X = null;
const ROOTS = Array.from({ length: 12 }, (_, root) => root);
const sorted = (values: Iterable<number>) => [...new Set(values)].sort((a, b) => a - b);

describe('chordIntervals', () => {
	it('gives the tones of a quality above its root', () => {
		expect(chordIntervals('')).toEqual([0, 4, 7]);
		expect(chordIntervals('m7b5')).toEqual([0, 3, 6, 10]);
		expect(chordIntervals('5')).toEqual([0, 7]);
		expect(chordIntervals('sus2')).toEqual([0, 2, 7]);
		expect(chordIntervals('sus4')).toEqual([0, 5, 7]);
		expect(chordIntervals('6')).toEqual([0, 4, 7, 9]);
		expect(chordIntervals('add9')).toEqual([0, 4, 7, 14]);
	});

	it('lists every quality once, triads first', () => {
		expect(CHORD_QUALITIES).toHaveLength(23);
		expect(new Set(CHORD_QUALITIES).size).toBe(23);
		expect(CHORD_QUALITIES.slice(0, 4)).toEqual(['', 'm', 'dim', 'aug']);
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

	it('gives the new qualities a shape low on the neck', () => {
		expect(frets(4, '5')).toEqual([0, 2, 2, X, X, X]);
		expect(frets(0, '5')).toEqual([X, 3, 5, 5, X, X]);
		expect(frets(9, 'sus4')).toEqual([X, 0, 2, 2, 3, 0]);
		expect(frets(2, 'sus2')).toEqual([X, X, 0, 2, 3, 0]);
		expect(frets(0, 'add9')).toEqual([X, 3, 2, 0, 3, 3]);
		expect(frets(2, '5')).toEqual([X, X, 0, 2, 3, X]);
		expect(frets(9, 'add9')).toEqual([5, 2, 2, 4, 2, 5]);
		expect(frets(7, '6')).toEqual([3, 2, 0, 0, 0, 0]);
	});
});

describe('chordShape on guitar in drop D', () => {
	const dropD = (root: number, quality: Parameters<typeof chordShape>[2]) =>
		chordShape('guitar', root, quality, TUNINGS.dropD);

	it('plays every power chord with one finger across strings 6, 5 and 4', () => {
		for (const root of Array.from({ length: 12 }, (_, i) => i)) {
			const shape = dropD(root, '5');
			const [fret] = shape.frets;
			expect(shape.frets).toEqual([fret, fret, fret, X, X, X]);
			const notes = shapeNotes(TUNINGS.dropD, shape);
			expect(notes.map(pitchClass)).toEqual([root, (root + 7) % 12, root]);
			expect(notes[2] - notes[0]).toBe(12);
			if (fret) expect(shape.barre).toEqual({ fret, from: 0, to: 2 });
		}
	});

	it('plays D5 on the open strings and E5 at fret 2', () => {
		expect(dropD(2, '5')).toEqual({ frets: [0, 0, 0, X, X, X], fingers: [0, 0, 0, 0, 0, 0], base: 1 });
		expect(dropD(4, '5').fingers).toEqual([1, 1, 1, 0, 0, 0]);
		expect(dropD(4, '5').frets[0]).toBe(2);
		expect(dropD(11, '5').base).toBe(9);
	});

	it('keeps the notes of every other chord, fretting the sixth string two higher', () => {
		expect(dropD(4, '').frets).toEqual([2, 2, 2, 1, 0, 0]);
		expect(dropD(9, 'm').frets).toEqual([X, 0, 2, 2, 1, 0]);
		for (const root of Array.from({ length: 12 }, (_, i) => i)) {
			const standard = shapeNotes(TUNINGS.guitar, chordShape('guitar', root, 'm7'));
			const dropped = shapeNotes(TUNINGS.dropD, dropD(root, 'm7'));
			expect(dropped.every((note) => standard.includes(note))).toBe(true);
			expect(Math.max(...dropD(root, 'm7').fingers)).toBeLessThanOrEqual(4);
		}
	});

	it('leaves standard tuning as it was', () => {
		expect(chordShape('guitar', 4, '5', TUNINGS.guitar)).toEqual(chordShape('guitar', 4, '5'));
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
	/** The chord types with no guitar form yet. */
	const EXTENDED: readonly ChordQuality[] = ['9', 'maj9', 'm9', '11', '13', '7sus4'];

	it('has no guitar shape yet for a ninth, an eleventh, a thirteenth or a seventh sus4, and says so', () => {
		for (const quality of EXTENDED) {
			expect(chordShapes('guitar', 7, quality), quality).toEqual([]);
			expect(() => chordShape('guitar', 7, quality), quality).toThrow(/No guitar shape/);
		}
		expect(chordShapes('ukulele', 7, '13')).toEqual([]);
		expect(() => chordShape('ukulele', 7, '13')).toThrow(RangeError);
	});

	for (const instrument of ['guitar', 'ukulele'] as StringedInstrument[]) {
		it(`sounds only its own notes on ${instrument}, and can be held`, () => {
			for (const root of ROOTS) {
				for (const quality of CHORD_QUALITIES) {
					if (chordShapes(instrument, root, quality).length === 0) {
						// Only the chord types with no guitar form yet, and chords with more notes than strings, go without.
						const notes = chordIntervals(quality).length;
						expect(
							instrument === 'guitar' ? EXTENDED.includes(quality) : notes > 4,
							`${instrument} ${root} ${quality}`
						).toBe(true);
						continue;
					}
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
			for (const quality of CHORD_QUALITIES.filter((one) => !EXTENDED.includes(one))) {
				const notes = shapeNotes(TUNINGS.guitar, chordShape('guitar', root, quality));
				expect(pitchClass(notes[0]), `${root} ${quality}`).toBe(root);
			}
		}
	});
});

describe('chordShapes on guitar', () => {
	const frets = (root: number, quality: Parameters<typeof chordShapes>[2]) =>
		chordShapes('guitar', root, quality).map((shape) => shape.frets);

	it('gives C major in all five forms, up the neck', () => {
		expect(frets(0, '')).toEqual([
			[X, 3, 2, 0, 1, 0],
			[X, 3, 5, 5, 5, 3],
			[8, 7, 5, 5, 5, 8],
			[8, 10, 10, 9, 8, 8],
			[X, X, 10, 12, 13, 12]
		]);
		expect(chordShapes('guitar', 0, '').map((shape) => shape.form)).toEqual(['C', 'A', 'G', 'E', 'D']);
	});

	it('fingers and barres the moved forms the way they are taught', () => {
		const [c, a, g, e, d] = chordShapes('guitar', 0, '');
		expect(c.fingers).toEqual([0, 3, 2, 0, 1, 0]);
		expect(a).toMatchObject({ fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 3, from: 1, to: 5 }, base: 3 });
		expect(g).toMatchObject({ fingers: [3, 2, 1, 1, 1, 4], barre: { fret: 5, from: 2, to: 4 }, base: 5 });
		expect(e).toMatchObject({ fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 8, from: 0, to: 5 }, base: 8 });
		expect(d).toMatchObject({ fingers: [0, 0, 1, 2, 4, 3], base: 10 });
		expect(d.barre).toBeUndefined();
	});

	it('gives a power chord on two and three strings, rooted on strings 6 and 5', () => {
		const shapes = chordShapes('guitar', 9, '5');
		expect(shapes.map((shape) => shape.frets)).toEqual([
			[X, 0, 2, X, X, X],
			[X, 0, 2, 2, X, X],
			[5, 7, X, X, X, X],
			[5, 7, 7, X, X, X]
		]);
		expect(shapes[2].fingers).toEqual([1, 3, 0, 0, 0, 0]);
		expect(shapes[3].fingers).toEqual([1, 3, 4, 0, 0, 0]);
		expect(shapes.every((shape) => shape.form === undefined)).toBe(true);
	});

	it('puts a familiar open shape in place of the form it matches, or first', () => {
		expect(frets(7, '7')[0]).toEqual([3, 2, 0, 0, 0, 1]);
		expect(chordShapes('guitar', 7, '7')[0].form).toBe('G');
		expect(frets(11, '7')[0]).toEqual([X, 2, 1, 2, 0, 2]);
		expect(chordShapes('guitar', 11, '7')[0].form).toBeUndefined();
	});

	it('gives every major and minor chord all five forms', () => {
		for (const root of ROOTS) {
			for (const quality of ['', 'm'] as const) {
				const forms = chordShapes('guitar', root, quality).map((shape) => shape.form);
				expect(sorted(forms.map((form) => 'CAGED'.indexOf(form!))), `${root} ${quality}`).toEqual([0, 1, 2, 3, 4]);
			}
		}
	});

	it('sounds only the chord, roots it in the bass and fits one hand, for every root and quality', () => {
		for (const root of ROOTS) {
			for (const quality of CHORD_QUALITIES) {
				const tones = chordIntervals(quality).map((interval) => pitchClass(root + interval));
				let last = -1;
				for (const shape of chordShapes('guitar', root, quality)) {
					const where = `${root} ${quality || 'major'} ${JSON.stringify(shape.frets)}`;
					const notes = shapeNotes(TUNINGS.guitar, shape);
					const sounded = sorted(notes.map(pitchClass));
					expect(
						sounded.every((pc) => tones.includes(pc)),
						where
					).toBe(true);
					const missing = tones.filter((pc) => !sounded.includes(pc));
					expect(tones.length === 4 ? missing.every((pc) => pc === tones[2]) : missing.length === 0, where).toBe(true);
					expect(pitchClass(notes[0]), where).toBe(root);
					expect(Math.max(...shape.fingers), where).toBeLessThanOrEqual(4);
					const fretted = shape.frets.flatMap((fret) => (fret ? [fret] : []));
					expect(Math.max(...fretted) - Math.min(...fretted), where).toBeLessThanOrEqual(3);
					const lowest = Math.min(...shape.frets.flatMap((fret) => (fret === null ? [] : [fret])));
					expect(lowest, where).toBeGreaterThanOrEqual(last);
					last = lowest;
				}
			}
		}
	});

	it('gives a ukulele its one shape', () => {
		expect(chordShapes('ukulele', 0, '')).toEqual([chordShape('ukulele', 0, '')]);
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

describe('slashShape', () => {
	const slash = (root: number, quality: ChordQuality, bass: number) =>
		slashShape(TUNINGS.guitar, chordShape('guitar', root, quality), bass)?.frets;

	it('frets the bass on a string below the shape and leaves out the strings under it', () => {
		expect(slash(2, '', 6)).toEqual([2, X, 0, 2, 3, 2]);
		expect(slash(0, '', 7)).toEqual([3, 3, 2, 0, 1, 0]);
		expect(slash(0, '', 4)).toEqual([0, 3, 2, 0, 1, 0]);
	});

	it('lets a string the shape plays become the bass when its note is the one asked for', () => {
		expect(slash(7, '', 11)).toEqual([X, 2, 0, 0, 0, 3]);
	});

	it('puts the bass lowest and keeps every note of the chord', () => {
		for (const [root, quality, bass] of [
			[2, '', 6],
			[7, '', 11],
			[0, '', 7],
			[9, 'm', 7]
		] as const) {
			const shape = slashShape(TUNINGS.guitar, chordShape('guitar', root, quality), bass)!;
			const notes = shapeNotes(TUNINGS.guitar, shape);
			expect(pitchClass(notes[0])).toBe(bass);
			for (const interval of chordIntervals(quality))
				expect(notes.map(pitchClass)).toContain(pitchClass(root + interval));
		}
	});

	it('finds nothing when no string in reach has the bass, or it takes a fifth finger', () => {
		expect(slashShape(TUNINGS.guitar, fingerShape([X, 3, 5, 5, 5, 3]), 10)).toBeNull();
	});
});
