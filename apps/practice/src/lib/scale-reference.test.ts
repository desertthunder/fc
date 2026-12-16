import { SCALES, type ScaleName } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import {
	describeScale,
	hasPositions,
	keyNotes,
	neckEnd,
	NECK_FRETS,
	positionsOf,
	readScale,
	SCALE_LIST,
	scaleDots,
	scaleSearch,
	scaleTitle,
	spellScale,
	upAndDown
} from './scale-reference';

const params = (search: string) => new URLSearchParams(search);
const names = (root: number, scale: ScaleName) => spellScale({ root, scale }).map((note) => note.name);

describe('the address', () => {
	it('opens on C major with no query string', () => {
		expect(readScale(params(''))).toEqual({ root: 0, scale: 'major' });
	});

	it('reads back what it writes for every root and scale', () => {
		for (const { scales } of SCALE_LIST) {
			for (const scale of scales) {
				for (let root = 0; root < 12; root++) {
					expect(readScale(params(scaleSearch({ root, scale })))).toEqual({ root, scale });
				}
			}
		}
	});

	it('writes sharps and flats as # and b', () => {
		expect(scaleSearch({ root: 6, scale: 'dorian' })).toBe('?root=F%23&scale=dorian');
		expect(scaleSearch({ root: 10, scale: 'altered' })).toBe('?root=Bb&scale=altered');
	});

	it('falls back to C or major on a root or scale it does not know', () => {
		expect(readScale(params('?root=H&scale=dorian'))).toEqual({ root: 0, scale: 'dorian' });
		expect(readScale(params('?root=D&scale=bebop'))).toEqual({ root: 2, scale: 'major' });
	});
});

describe('the list', () => {
	it('holds all 31 scales once, under five groups', () => {
		const listed = SCALE_LIST.flatMap(({ scales }) => scales);
		expect(SCALE_LIST).toHaveLength(5);
		expect(listed).toHaveLength(31);
		expect(new Set(listed)).toEqual(new Set(Object.keys(SCALES)));
	});

	it('shows positions for the twelve scales that have them and hides them for the rest', () => {
		const withPositions = SCALE_LIST.flatMap(({ scales }) => scales).filter(hasPositions);
		expect(withPositions).toHaveLength(12);
		expect(hasPositions('altered')).toBe(false);
		expect(positionsOf({ root: 0, scale: 'wholeTone' })).toEqual([]);
		expect(positionsOf({ root: 9, scale: 'minorPentatonic' })).toHaveLength(5);
	});
});

describe('spelling', () => {
	it('writes each degree on its own letter', () => {
		expect(names(2, 'dorian')).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C']);
		expect(names(0, 'altered')).toEqual(['C', 'D♭', 'E♭', 'F♭', 'G♭', 'A♭', 'B♭']);
		expect(names(0, 'ultralocrian')).toEqual(['C', 'D♭', 'E♭', 'F♭', 'G♭', 'A♭', 'B𝄫']);
		expect(names(6, 'major')).toEqual(['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯']);
	});

	it('names the notes of a scale that is not seven notes by its degrees', () => {
		expect(names(0, 'wholeTone')).toEqual(['C', 'D', 'E', 'F♯', 'G♯', 'B♭']);
		expect(names(9, 'blues')).toEqual(['A', 'C', 'D', 'E♭', 'E', 'G']);
		expect(names(0, 'chromatic')).toHaveLength(12);
	});

	it('gives each note its degree', () => {
		expect(spellScale({ root: 0, scale: 'lydian' }).map((note) => note.degree)).toEqual([
			'1',
			'2',
			'3',
			'♯4',
			'5',
			'6',
			'7'
		]);
	});
});

describe('the description', () => {
	it('says which scale a mode shares its notes with', () => {
		expect(describeScale({ root: 2, scale: 'dorian' })).toBe(
			'A minor scale with a raised sixth. The notes of C major, started from D.'
		);
		expect(describeScale({ root: 4, scale: 'phrygianDominant' })).toMatch(
			/The notes of A harmonic minor, started from E\.$/
		);
		expect(describeScale({ root: 7, scale: 'altered' })).toMatch(/The notes of A♭ melodic minor, started from G\.$/);
	});

	it('leaves that out for a scale that is not a mode', () => {
		expect(describeScale({ root: 0, scale: 'major' })).not.toMatch(/started from/);
		expect(describeScale({ root: 0, scale: 'wholeTone' })).not.toMatch(/started from/);
	});

	it('has a line for every scale', () => {
		for (const scale of Object.keys(SCALES) as ScaleName[]) {
			expect(describeScale({ root: 0, scale }).length).toBeGreaterThan(10);
		}
	});
});

describe('the neck', () => {
	it('draws every note of the scale across the neck, the root as the root', () => {
		const dots = scaleDots({ root: 0, scale: 'wholeTone' }, NECK_FRETS);
		expect(dots).toHaveLength((6 * 16) / 2);
		expect(dots.filter((dot) => dot.role === 'root').every((dot) => dot.label === 'C')).toBe(true);
		expect(dots.every((dot) => dot.role === 'root' || dot.role === 'scale')).toBe(true);
	});

	it('names only the picked position and fades the rest', () => {
		const picked = { root: 9, scale: 'minorPentatonic' } as const;
		const positions = positionsOf(picked);
		const dots = scaleDots(picked, neckEnd(positions), positions[0]);
		const named = dots.filter((dot) => dot.role !== 'quiet');
		expect(named).toHaveLength(positions[0].places.length);
		expect(named.every((dot) => dot.fret >= positions[0].lowest && dot.fret <= positions[0].highest)).toBe(true);
	});

	it('reaches past fret 15 when a position does', () => {
		const positions = positionsOf({ root: 9, scale: 'minorPentatonic' });
		expect(neckEnd(positions)).toBe(Math.max(15, ...positions.map((p) => p.highest)));
		expect(neckEnd([])).toBe(15);
	});
});

describe('keys and playback', () => {
	it('marks the scale from its root up an octave', () => {
		expect(keyNotes({ root: 2, scale: 'dorian' }).map(({ midi }) => midi)).toEqual([62, 64, 65, 67, 69, 71, 72, 74]);
	});

	it('plays up an octave and back down, the top note once', () => {
		const steps = upAndDown({ root: 0, scale: 'majorPentatonic' }).steps.map((step) => step.notes?.[0]);
		expect(steps).toEqual([60, 62, 64, 67, 69, 72, 69, 67, 64, 62, 60]);
	});

	it('titles the scale with its root', () => {
		expect(scaleTitle({ root: 2, scale: 'dorian' })).toBe('D Dorian');
	});
});
