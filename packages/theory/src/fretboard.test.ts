import { describe, expect, it } from 'vitest';
import { noteAt, placesOf, scalePositions } from './fretboard';
import { pitchClass } from './notes';
import { SCALES, type ScaleName } from './scales';
import { TUNINGS } from './shapes';

const DROP_D = TUNINGS.dropD;
const GUITARS = [TUNINGS.guitar, DROP_D];
const ROOTS = Array.from({ length: 12 }, (_, root) => root);
/** The scales that have guitar positions: the major scale and its modes, pentatonic, blues, harmonic and melodic minor. */
const NAMES = (Object.keys(SCALES) as ScaleName[]).filter(
	(name) => ['major', 'pentatonic'].includes(SCALES[name].group) || name === 'harmonicMinor' || name === 'melodicMinor'
);

describe('noteAt', () => {
	it('adds the fret to the open string', () => {
		expect(noteAt(TUNINGS.guitar, 0, 0)).toBe(40);
		expect(noteAt(TUNINGS.guitar, 0, 5)).toBe(45);
		expect(noteAt(TUNINGS.guitar, 5, 12)).toBe(76);
		expect(noteAt(TUNINGS.ukulele, 0, 2)).toBe(69);
	});

	it('follows a lowered string', () => {
		expect(noteAt(DROP_D, 0, 0)).toBe(38);
		expect(noteAt(DROP_D, 0, 7)).toBe(noteAt(TUNINGS.guitar, 1, 0));
		expect(noteAt(DROP_D, 1, 3)).toBe(noteAt(TUNINGS.guitar, 1, 3));
	});

	it('refuses a string the tuning does not have', () => {
		expect(() => noteAt(TUNINGS.ukulele, 4, 0)).toThrow(RangeError);
	});
});

describe('placesOf', () => {
	it('finds every A in the first twelve frets of a guitar', () => {
		expect(placesOf(TUNINGS.guitar, 9)).toEqual([
			{ string: 0, fret: 5 },
			{ string: 1, fret: 0 },
			{ string: 1, fret: 12 },
			{ string: 2, fret: 7 },
			{ string: 3, fret: 2 },
			{ string: 4, fret: 10 },
			{ string: 5, fret: 5 }
		]);
	});

	it('keeps to the frets asked for', () => {
		expect(placesOf(TUNINGS.guitar, 4, { from: 3, to: 7 })).toEqual([
			{ string: 1, fret: 7 },
			{ string: 4, fret: 5 }
		]);
		expect(placesOf(TUNINGS.guitar, 4, { from: 12, to: 12 }).map((place) => place.string)).toEqual([0, 5]);
	});

	it('finds the open D string on a dropped sixth string', () => {
		expect(placesOf(DROP_D, 2, { from: 0, to: 0 })).toEqual([
			{ string: 0, fret: 0 },
			{ string: 2, fret: 0 }
		]);
	});

	it('gives every place that sounds the note and nothing else, on every tuning', () => {
		for (const tuning of Object.values(TUNINGS)) {
			for (const note of ROOTS) {
				const places = placesOf(tuning, note, { from: 2, to: 15 });
				const expected = tuning.strings.flatMap((_, string) =>
					Array.from({ length: 14 }, (_, i) => ({ string, fret: i + 2 })).filter(
						({ fret }) => pitchClass(noteAt(tuning, string, fret)) === note
					)
				);
				expect(places).toEqual(expected);
			}
		}
	});
});

describe('scalePositions', () => {
	it('starts the five A minor pentatonic positions at frets 5, 7, 9, 12 and 14', () => {
		const positions = scalePositions(TUNINGS.guitar, 9, 'minorPentatonic');
		expect(positions.map((position) => position.lowest)).toEqual([5, 7, 9, 12, 14]);
		expect(positions.map((position) => position.form)).toEqual(['E', 'D', 'C', 'A', 'G']);
	});

	it('lays out the first A minor pentatonic position the way it is taught', () => {
		const [first] = scalePositions(TUNINGS.guitar, 9, 'minorPentatonic');
		const byString = [0, 1, 2, 3, 4, 5].map((string) =>
			first.places.filter((place) => place.string === string).map((place) => [place.fret, place.finger])
		);
		expect(byString).toEqual([
			[
				[5, 1],
				[8, 4]
			],
			[
				[5, 1],
				[7, 3]
			],
			[
				[5, 1],
				[7, 3]
			],
			[
				[5, 1],
				[7, 3]
			],
			[
				[5, 1],
				[8, 4]
			],
			[
				[5, 1],
				[8, 4]
			]
		]);
	});

	it('puts the C major E-form position on frets 7 to 10, three notes on most strings', () => {
		const [first] = scalePositions(TUNINGS.guitar, 0, 'major');
		const frets = [0, 1, 2, 3, 4, 5].map((string) =>
			first.places.filter((place) => place.string === string).map((place) => place.fret)
		);
		expect(frets).toEqual([
			[7, 8, 10],
			[7, 8, 10],
			[7, 9, 10],
			[7, 9, 10],
			[8, 10],
			[7, 8, 10]
		]);
	});

	it('moves only the sixth string, two frets up, in drop D', () => {
		const standard = scalePositions(TUNINGS.guitar, 9, 'minorPentatonic');
		const dropped = scalePositions(DROP_D, 9, 'minorPentatonic');
		dropped.forEach((position, i) => {
			position.places.forEach((place, k) => {
				const before = standard[i].places[k];
				expect(place.note).toBe(before.note);
				expect(place.finger).toBe(before.finger);
				expect(place.fret).toBe(before.fret + (place.string === 0 ? 2 : 0));
			});
		});
	});

	it('refuses a tuning without six strings', () => {
		expect(() => scalePositions(TUNINGS.ukulele, 0, 'major')).toThrow(RangeError);
	});

	describe.each(GUITARS.map((tuning) => [tuning.name, tuning] as const))('in %s tuning', (_, tuning) => {
		it.each(NAMES)('plays every note of %s once, in every key, with a finger for each', (name) => {
			const scale = SCALES[name].intervals;
			for (const root of ROOTS) {
				const positions = scalePositions(tuning, root, name);
				expect(positions).toHaveLength(5);
				positions.forEach((position, i) => {
					const { places } = position;
					const notes = places.map((place) => place.note);
					for (const place of places) {
						expect(scale).toContain(pitchClass(place.note - root));
						expect(noteAt(tuning, place.string, place.fret)).toBe(place.note);
						expect(place.fret).toBeGreaterThanOrEqual(0);
						expect(place.finger).toBeGreaterThanOrEqual(1);
						expect(place.finger).toBeLessThanOrEqual(4);
					}
					for (let k = 1; k < places.length; k++) {
						expect(notes[k]).toBeGreaterThan(notes[k - 1]);
						expect(places[k].string).toBeGreaterThanOrEqual(places[k - 1].string);
						for (let note = notes[k - 1] + 1; note < notes[k]; note++) {
							expect(scale).not.toContain(pitchClass(note - root));
						}
						if (places[k].string === places[k - 1].string) {
							expect(places[k].finger).toBeGreaterThan(places[k - 1].finger);
						}
					}
					expect(notes[notes.length - 1] - notes[0]).toBeGreaterThanOrEqual(24);
					expect(position.highest - position.lowest).toBeLessThanOrEqual(tuning === DROP_D ? 7 : 5);
					if (i > 0) expect(position.lowest).toBeGreaterThan(positions[i - 1].lowest);
				});
				expect(positions[0].lowest).toBeLessThan(12);
			}
		});
	});
});
