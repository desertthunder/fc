import { shapeNotes, TUNINGS } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import {
	keyChords,
	keyName,
	keySymbol,
	type PickedProgression,
	PROGRESSION_ORDER,
	progressionChords,
	progressionDrill,
	progressionNumerals,
	progressionSearch,
	progressionShapes,
	readProgression
} from './progression-reference';

const G_MAJOR: PickedProgression = { key: 7, scale: 'major', progression: '1564' };

const symbols = (picked: PickedProgression) => progressionChords(picked).map((chord) => keySymbol(chord, picked));

describe('progressionChords', () => {
	it('puts the key on each degree of the progression', () => {
		expect(symbols(G_MAJOR)).toEqual(['G', 'D', 'Em', 'C']);
		expect(symbols({ key: 10, scale: 'major', progression: '251' })).toEqual(['Cm', 'F', 'B♭', 'B♭']);
	});

	it('takes the chords of the natural minor in a minor key', () => {
		expect(symbols({ key: 9, scale: 'minor', progression: '1637' })).toEqual(['Am', 'F', 'C', 'G']);
	});
});

describe('progressionNumerals', () => {
	it('names the progressions by their numerals', () => {
		expect(PROGRESSION_ORDER.map((name) => progressionNumerals(name, 'major'))).toEqual([
			'I V vi IV',
			'I vi IV V',
			'vi IV I V',
			'I IV V I',
			'ii V I I',
			'I vi iii vii°'
		]);
	});

	it('gives i VI III VII in a minor key', () => {
		expect(progressionNumerals('1637', 'minor')).toBe('i ♭VI ♭III ♭VII');
	});
});

describe('keyChords', () => {
	it('lists the seven chords of the key and marks the ones the progression plays', () => {
		const chords = keyChords(G_MAJOR);
		expect(chords.map((each) => each.symbol)).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯°']);
		expect(chords.filter((each) => each.inUse).map((each) => each.numeral)).toEqual(['I', 'IV', 'V', 'vi']);
	});
});

describe('the address', () => {
	it('reads back what it writes', () => {
		for (const picked of [G_MAJOR, { key: 6, scale: 'minor', progression: '6415' } as const]) {
			expect(readProgression(new URLSearchParams(progressionSearch(picked)))).toEqual(picked);
		}
	});

	it('writes the key as it is spelled, with plain sharps and flats', () => {
		expect(progressionSearch({ key: 10, scale: 'major', progression: '1451' })).toBe(
			'?key=Bb&scale=major&progression=1451'
		);
		expect(keyName({ key: 6, scale: 'minor' })).toBe('F♯');
	});

	it('opens on I V vi IV in G major when the address is missing or wrong', () => {
		expect(readProgression(new URLSearchParams())).toEqual(G_MAJOR);
		expect(readProgression(new URLSearchParams('?key=H&scale=lydian&progression=999'))).toEqual(G_MAJOR);
	});
});

describe('progressionShapes', () => {
	const chords = progressionChords(G_MAJOR);
	const sounds = (frets: (number | null)[]) => new Set(shapeNotes(TUNINGS.guitar, { frets, fingers: [], base: 1 }));

	it('plays each chord in its open shape', () => {
		expect(progressionShapes(chords, 'open').map((shape) => shape.frets)).toEqual([
			[3, 2, 0, 0, 0, 3],
			[null, null, 0, 2, 3, 2],
			[0, 2, 2, 0, 0, 0],
			[null, 3, 2, 0, 1, 0]
		]);
	});

	it('plays barre shapes with no open strings', () => {
		for (const shape of progressionShapes(chords, 'barre')) {
			expect(shape.frets).not.toContain(0);
			expect(shape.barre).toBeDefined();
		}
	});

	it('keeps triads on the top three strings close together', () => {
		const shapes = progressionShapes(chords, 'top');
		for (const [index, shape] of shapes.entries()) {
			expect(shape.frets.slice(0, 3)).toEqual([null, null, null]);
			const pitchClasses = [...sounds(shape.frets)].map((midi) => midi % 12).sort((a, b) => a - b);
			expect(pitchClasses).toEqual([...chords[index].pitchClasses].sort((a, b) => a - b));
		}
		const fretted = shapes.map((shape) => shape.frets.filter((fret): fret is number => fret !== null));
		for (let i = 1; i < fretted.length; i++) {
			expect(Math.abs(Math.max(...fretted[i]) - Math.max(...fretted[i - 1]))).toBeLessThanOrEqual(4);
		}
	});
});

describe('progressionDrill', () => {
	it('is one time through, strummed in the pattern', () => {
		const drill = progressionDrill(G_MAJOR, 'downDownUp');
		expect(drill.totalBeats).toBe(16);
		expect(drill.events.map((event) => event.label)).toEqual(['G', 'D', 'Em', 'C']);
		expect(drill.events.map((event) => event.detail)).toEqual(['I', 'V', 'vi', 'IV']);
		expect(drill.events[0].strum?.map((step) => step.stroke)).toEqual([
			'down',
			'miss',
			'down',
			'up',
			'down',
			'miss',
			'down',
			'up'
		]);
	});
});
