import { describe, expect, it } from 'vitest';
import {
	CIRCLE_KEYS,
	circleIndex,
	circleNeighbors,
	circleStep,
	describeCircle,
	describeCircleKey,
	describePicked,
	spokenMinor,
	writtenSignature
} from './circle-of-fifths';

const PITCH_CLASS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitchClass = (name: string) =>
	(PITCH_CLASS[name[0]] + (name.includes('♯') ? 1 : 0) - (name.includes('♭') ? 1 : 0) + 12) % 12;

describe('CIRCLE_KEYS', () => {
	it('goes up a fifth each step and comes back to C', () => {
		CIRCLE_KEYS.forEach((entry, index) => {
			const next = CIRCLE_KEYS[(index + 1) % 12];
			expect((pitchClass(next.major) - pitchClass(entry.major) + 12) % 12).toBe(7);
		});
	});

	it('puts each relative minor three half steps below its major key', () => {
		for (const entry of CIRCLE_KEYS) {
			expect((pitchClass(entry.major) - pitchClass(entry.minor) + 12) % 12).toBe(3);
		}
	});

	it('adds a sharp going clockwise and a flat going back from C', () => {
		expect(CIRCLE_KEYS.map((entry) => entry.key)).toEqual([0, 1, 2, 3, 4, 5, 6, -5, -4, -3, -2, -1]);
	});
});

describe('circleIndex and circleNeighbors', () => {
	it('finds a key as written and nothing for another spelling', () => {
		expect(circleIndex('B♭')).toBe(10);
		expect(circleIndex('Bb')).toBe(-1);
		expect(circleIndex('G♭')).toBe(-1);
	});

	it('wraps around past C', () => {
		expect(circleNeighbors(0)).toEqual([11, 1]);
		expect(circleNeighbors(11)).toEqual([10, 0]);
	});
});

describe('circleStep', () => {
	it('moves clockwise with right and down, back with left and up, and jumps with Home and End', () => {
		expect(circleStep(11, 'ArrowRight')).toBe(0);
		expect(circleStep(3, 'ArrowDown')).toBe(4);
		expect(circleStep(0, 'ArrowLeft')).toBe(11);
		expect(circleStep(3, 'ArrowUp')).toBe(2);
		expect(circleStep(5, 'Home')).toBe(0);
		expect(circleStep(5, 'End')).toBe(11);
		expect(circleStep(5, 'a')).toBeUndefined();
	});
});

describe('describing the circle', () => {
	it('writes a signature in short', () => {
		expect([0, 3, -2].map(writtenSignature)).toEqual(['0', '3♯', '2♭']);
	});

	it('says a minor key in words', () => {
		expect(spokenMinor(CIRCLE_KEYS[7])).toBe('B flat minor');
	});

	it('says a key with its sharps or flats and its relative minor', () => {
		expect(describeCircleKey(CIRCLE_KEYS[2])).toBe('D major, 2 sharps, F sharp and C sharp. Relative minor B minor.');
		expect(describeCircleKey(CIRCLE_KEYS[0])).toBe('C major, no sharps or flats. Relative minor A minor.');
	});

	it('names the picked key, its relative minor and its neighbors', () => {
		expect(describePicked(1)).toBe(
			'G major is picked: 1 sharp, F sharp. Its relative minor is E minor. Its closest keys are C major and D major.'
		);
		expect(describePicked(11)).toBe(
			'F major is picked: 1 flat, B flat. Its relative minor is D minor. Its closest keys are B flat major and C major.'
		);
	});

	it('describes the circle with or without a picked key', () => {
		expect(describeCircle()).toBe(
			'Circle of fifths: the twelve major keys a fifth apart, each with its relative minor and its sharps or flats.'
		);
		expect(describeCircle(0)).toMatch(/sharps or flats\. C major is picked: no sharps or flats\./);
	});
});
