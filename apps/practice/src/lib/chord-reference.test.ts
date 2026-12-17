import { CHORD_QUALITIES, chordShapes } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import {
	chordName,
	chordSearch,
	conceptsUsing,
	keysOf,
	keysVoicing,
	neckDots,
	readChord,
	TYPE_LABELS,
	shapeForm,
	shapePlace,
	spellChord
} from './chord-reference';
import { CONCEPTS } from './concepts';

const names = (root: number, quality: Parameters<typeof spellChord>[0]['quality']) =>
	spellChord({ root, quality }).map((tone) => tone.name);

describe('spellChord', () => {
	it('names each note and what it is', () => {
		expect(spellChord({ root: 0, quality: '' })).toEqual([
			{ name: 'C', role: 'root', pitchClass: 0 },
			{ name: 'E', role: 'major third', pitchClass: 4 },
			{ name: 'G', role: 'fifth', pitchClass: 7 }
		]);
	});

	it('spells each note on its own letter', () => {
		expect(names(3, 'm')).toEqual(['E♭', 'G♭', 'B♭']);
		expect(names(1, 'aug')).toEqual(['C♯', 'E♯', 'G𝄪']);
		expect(names(11, 'dim7')).toEqual(['B', 'D', 'F', 'A♭']);
		expect(names(2, 'add9')).toEqual(['D', 'F♯', 'A', 'E']);
		expect(names(7, 'sus4')).toEqual(['G', 'C', 'D']);
	});

	it('spells and names the ninth, eleventh and thirteenth above the octave', () => {
		expect(names(7, '13')).toEqual(['G', 'B', 'D', 'F', 'A', 'C', 'E']);
		expect(spellChord({ root: 7, quality: '13' }).map((tone) => tone.role)).toEqual([
			'root',
			'major third',
			'fifth',
			'minor seventh',
			'ninth',
			'eleventh',
			'thirteenth'
		]);
		expect(names(2, 'm9')).toEqual(['D', 'F', 'A', 'C', 'E']);
		expect(names(3, 'maj9')).toEqual(['E♭', 'G', 'B♭', 'D', 'F']);
		expect(names(2, '7sus4')).toEqual(['D', 'G', 'A', 'C']);
	});

	it('calls the 9 of a diminished seventh a seventh', () => {
		expect(spellChord({ root: 0, quality: 'dim7' })[3]).toMatchObject({ name: 'B𝄫', role: 'diminished seventh' });
	});

	it('knows every chord type in every root', () => {
		for (const quality of CHORD_QUALITIES)
			for (let root = 0; root < 12; root++) expect(names(root, quality).every(Boolean)).toBe(true);
	});
});

describe('TYPE_LABELS', () => {
	it('labels the six extended types as they are written', () => {
		expect((['9', 'maj9', 'm9', '11', '13', '7sus4'] as const).map((quality) => TYPE_LABELS[quality])).toEqual([
			'9',
			'maj9',
			'm9',
			'11',
			'13',
			'7sus4'
		]);
	});
});

describe('chordName', () => {
	it('writes the root and the type in words', () => {
		expect(chordName({ root: 0, quality: '' })).toBe('C major');
		expect(chordName({ root: 6, quality: 'm7b5' })).toBe('F♯ half-diminished seventh');
		expect(chordName({ root: 2, quality: 'm9' })).toBe('D minor ninth');
		expect(chordName({ root: 7, quality: '13' })).toBe('G thirteenth');
	});
});

describe('the address', () => {
	it('reads back what it writes, for every chord', () => {
		for (const quality of CHORD_QUALITIES)
			for (let root = 0; root < 12; root++) {
				const params = new URLSearchParams(chordSearch({ root, quality }));
				expect(readChord(params)).toEqual({ root, quality });
			}
	});

	it('writes sharps and flats as # and b', () => {
		expect(chordSearch({ root: 6, quality: 'm7' })).toBe('?root=F%23&type=m7');
		expect(chordSearch({ root: 10, quality: '' })).toBe('?root=Bb&type=major');
	});

	it('opens on C major when the address names no chord', () => {
		expect(readChord(new URLSearchParams(''))).toEqual({ root: 0, quality: '' });
		expect(readChord(new URLSearchParams('root=H&type=nope'))).toEqual({ root: 0, quality: '' });
		expect(readChord(new URLSearchParams('root=Db'))).toEqual({ root: 1, quality: '' });
	});
});

describe('shape captions', () => {
	it('names the place and the form of each C major shape', () => {
		const shapes = chordShapes('guitar', 0, '');
		expect(shapes.map(shapePlace)).toEqual(['Open', 'Fret 3', 'Fret 5', 'Fret 8', 'Fret 10']);
		expect(shapes.map(shapeForm)).toEqual(['C form', 'A form', 'G form', 'E form', 'D form']);
	});

	it('names the root string of a power chord', () => {
		expect(chordShapes('guitar', 7, '5').map(shapeForm)).toContain('Root on string 6');
	});
});

describe('neckDots', () => {
	it('keeps the roles of the picked shape and quiets the rest', () => {
		const chord = { root: 0, quality: '' as const };
		const [open] = chordShapes('guitar', 0, '');
		const dots = neckDots(chord, open);
		const lit = dots.filter((dot) => dot.role !== 'quiet');
		expect(lit.map(({ string, fret }) => [string, fret])).toEqual([
			[1, 3],
			[2, 2],
			[3, 0],
			[4, 1],
			[5, 0]
		]);
		expect(lit.find((dot) => dot.string === 1)).toMatchObject({ role: 'root', label: 'C' });
		expect(lit.find((dot) => dot.string === 2)).toMatchObject({ role: 'tone', label: 'E' });
		expect(dots.every((dot) => dot.fret <= 15)).toBe(true);
		expect(dots.filter((dot) => dot.string === 0).map((dot) => dot.fret)).toEqual([0, 3, 8, 12, 15]);
	});
});

describe('neckDots with no shape', () => {
	it('marks every root and quiets the other chord notes', () => {
		const dots = neckDots({ root: 7, quality: '13' }, undefined);
		expect(new Set(dots.filter((dot) => dot.role === 'root').map((dot) => dot.label))).toEqual(new Set(['G']));
		expect(dots.filter((dot) => dot.role === 'tone')).toEqual([]);
		expect(dots.filter((dot) => dot.role === 'quiet').length).toBeGreaterThan(0);
	});
});

describe('keysVoicing', () => {
	it('stacks the chord from a root between C3 and B3', () => {
		expect(keysVoicing({ root: 9, quality: 'm7' })).toEqual([57, 60, 64, 67]);
	});

	it('leaves out the notes players leave out of a ninth, an eleventh and a thirteenth', () => {
		expect(keysVoicing({ root: 0, quality: '9' })).toEqual([48, 52, 58, 62]);
		expect(keysVoicing({ root: 0, quality: '11' })).toEqual([48, 55, 58, 62, 65]);
		expect(keysVoicing({ root: 7, quality: '13' })).toEqual([55, 59, 65, 69, 76]);
		expect(keysVoicing({ root: 2, quality: 'm9' })).toEqual([50, 53, 57, 60, 64]);
	});

	it('keeps every chord on the keys the page draws, C3 to C6', () => {
		for (const quality of CHORD_QUALITIES)
			for (let root = 0; root < 12; root++)
				for (const midi of keysVoicing({ root, quality })) expect(midi).toBeLessThanOrEqual(84);
	});
});

describe('keysOf', () => {
	it('finds each major and minor key a triad belongs to', () => {
		expect(keysOf({ root: 0, quality: '' })).toEqual([
			{ numeral: 'I', key: 'C major', root: 0, scale: 'major' },
			{ numeral: 'IV', key: 'G major', root: 7, scale: 'major' },
			{ numeral: 'V', key: 'F major', root: 5, scale: 'major' },
			{ numeral: '♭III', key: 'A minor', root: 9, scale: 'minor' },
			{ numeral: '♭VI', key: 'E minor', root: 4, scale: 'minor' },
			{ numeral: '♭VII', key: 'D minor', root: 2, scale: 'minor' }
		]);
	});

	it('looks for seventh chords among sevenths', () => {
		expect(keysOf({ root: 7, quality: '7' })).toEqual([
			{ numeral: 'V7', key: 'C major', root: 0, scale: 'major' },
			{ numeral: '♭VII7', key: 'A minor', root: 9, scale: 'minor' }
		]);
	});

	it('finds none for a chord no key is built from', () => {
		expect(keysOf({ root: 0, quality: 'sus4' })).toEqual([]);
		expect(keysOf({ root: 0, quality: 'aug' })).toEqual([]);
	});
});

describe('conceptsUsing', () => {
	it('lists the concepts with a drill that plays the chord', () => {
		const found = conceptsUsing({ root: 0, quality: '' }, CONCEPTS);
		expect(found.map((concept) => concept.id)).toContain('chords-in-a-key');
		expect(found).toEqual(CONCEPTS.filter((concept) => found.includes(concept)));
	});

	it('lists none for a chord no drill plays', () => {
		expect(conceptsUsing({ root: 1, quality: 'maj7#5' }, CONCEPTS)).toEqual([]);
	});

	it('counts no chord for an ear drill, which only asks about chords', () => {
		const [first] = CONCEPTS;
		const ear = {
			...first,
			id: 'by-ear-only',
			parts: {},
			ear: [
				{
					id: 'by-ear-only/triads',
					title: 'Triads',
					note: '',
					instrument: 'keys' as const,
					bpm: 0,
					settings: { type: 'ear' as const, kind: 'chord' as const, answers: ['', 'm'] as const }
				}
			]
		};
		expect(conceptsUsing({ root: 0, quality: '' }, [ear])).toEqual([]);
	});
});
