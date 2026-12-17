import { describe, expect, it } from 'vitest';
import { hitSteps, METERS, otherHand, RHYTHMS, rhythmMeter, rhythmSteps, usesSixteenths } from './rhythms';

describe('RHYTHMS', () => {
	const all = Object.entries(RHYTHMS);

	it('writes every pattern as whole bars of its meter', () => {
		for (const [name, rhythm] of all) {
			expect(rhythm.pattern, name).toMatch(/^[x.]+$/);
			expect(rhythm.pattern.length % rhythmMeter(rhythm).stepsPerBar, name).toBe(0);
		}
	});

	it('groups every bar into beats that add up to it', () => {
		for (const [name, rhythm] of all) {
			const { beats, groups } = rhythmMeter(rhythm);
			expect(
				groups.reduce((sum, group) => sum + group, 0),
				name
			).toBe(beats);
		}
	});

	it('gives a polyrhythm an even division of the bar in each hand, starting together', () => {
		for (const [name, rhythm] of all) {
			expect(rhythm.left !== undefined, name).toBe(rhythm.family === 'polyrhythm');
			if (!rhythm.left) continue;
			expect(rhythm.left, name).toHaveLength(rhythm.pattern.length);
			for (const pattern of [rhythm.pattern, rhythm.left]) {
				const steps = hitSteps(pattern);
				const gap = steps[1] - steps[0];
				expect(steps[0], name).toBe(0);
				expect(pattern.length % gap, name).toBe(0);
				expect(steps, name).toEqual(Array.from({ length: pattern.length / gap }, (_, i) => i * gap));
			}
		}
		expect(hitSteps(RHYTHMS.threeAgainstTwo.pattern)).toHaveLength(3);
		expect(hitSteps(RHYTHMS.threeAgainstTwo.left!)).toHaveLength(2);
	});

	it('lines sticking, accents and grace notes up with the hits', () => {
		for (const [name, rhythm] of all) {
			for (const [field, allowed] of [
				['sticking', /^[RL.]+$/],
				['accents', /^[>.]+$/],
				['grace', /^[fd.]+$/]
			] as const) {
				const marks = rhythm[field];
				if (marks === undefined) continue;
				expect(marks, `${name} ${field}`).toMatch(allowed);
				expect(marks, `${name} ${field}`).toHaveLength(rhythm.pattern.length);
				[...marks].forEach((mark, i) => {
					if (mark !== '.') expect(rhythm.pattern[i], `${name} ${field} at ${i}`).toBe('x');
					if (field === 'sticking' && rhythm.pattern[i] === 'x') expect(mark, `${name} hand at ${i}`).not.toBe('.');
				});
			}
		}
	});

	it('gives each hand the same number of strokes in every rudiment and warm-up', () => {
		for (const [name, rhythm] of all) {
			if (!rhythm.sticking) continue;
			const right = [...rhythm.sticking].filter((hand) => hand === 'R').length;
			const left = [...rhythm.sticking].filter((hand) => hand === 'L').length;
			expect(right, name).toBe(left);
		}
	});

	it('numbers each rudiment as the PAS list does, and only rudiments', () => {
		const numbers = Object.fromEntries(all.flatMap(([name, rhythm]) => (rhythm.pas ? [[name, rhythm.pas]] : [])));
		expect(numbers).toEqual({
			singles: 1,
			doubles: 6,
			fiveStroke: 7,
			paradiddle: 16,
			doubleParadiddle: 17,
			paradiddleDiddle: 19,
			flam: 20,
			flamAccent: 21,
			flamTap: 22,
			drag: 31,
			singleDragTap: 32
		});
		for (const [name, rhythm] of all) {
			const rudiment = ['roll', 'diddle', 'flam', 'drag'].includes(rhythm.family);
			expect(rhythm.pas !== undefined, name).toBe(rudiment);
		}
	});

	it('puts each rudiment in the PAS family its number belongs to', () => {
		const family = (pas: number) => (pas <= 15 ? 'roll' : pas <= 19 ? 'diddle' : pas <= 30 ? 'flam' : 'drag');
		for (const [name, rhythm] of all) if (rhythm.pas) expect(rhythm.family, name).toBe(family(rhythm.pas));
	});

	it('spells the stickings out', () => {
		expect(RHYTHMS.paradiddle.sticking).toBe('RLRR' + 'LRLL' + 'RLRR' + 'LRLL');
		expect(RHYTHMS.doubleParadiddle.sticking).toBe('RLRLRR' + 'LRLRLL');
		expect(RHYTHMS.paradiddleDiddle.sticking).toBe('RLRRLL' + 'RLRRLL');
		expect(RHYTHMS.fiveStroke.sticking).toBe('RRLLR...' + 'LLRRL...');
	});
});

describe('rhythmMeter', () => {
	it('counts sixteenths in x/4 and eighths in x/8 unless a rhythm splits its beats', () => {
		expect(rhythmMeter(RHYTHMS.quarters)).toEqual({ meter: '4/4', beats: 4, split: 4, stepsPerBar: 16, groups: [4] });
		expect(rhythmMeter(RHYTHMS.doubleParadiddle).stepsPerBar).toBe(12);
		expect(rhythmMeter(RHYTHMS.waltz)).toMatchObject({ beats: 3, split: 2, stepsPerBar: 6 });
		expect(rhythmMeter(RHYTHMS.sixEight)).toMatchObject({ beats: 6, split: 1, groups: [3, 3] });
	});

	it("takes a rhythm's own grouping over its meter's", () => {
		expect(rhythmMeter(RHYTHMS.sevenEight).groups).toEqual(METERS['7/8'].groups);
		expect(rhythmMeter(RHYTHMS.sevenEightThreeTwoTwo).groups).toEqual([3, 2, 2]);
		expect(rhythmMeter(RHYTHMS.fiveFourTwoThree).groups).toEqual([2, 3]);
	});
});

describe('rhythmSteps', () => {
	it('describes every step of a pattern', () => {
		const steps = rhythmSteps(RHYTHMS.paradiddle);
		expect(steps).toHaveLength(16);
		expect(steps[0]).toEqual({ index: 0, hit: true, hand: 'R', accent: true });
		expect(steps[3]).toEqual({ index: 3, hit: true, hand: 'R', accent: false });
	});

	it('marks rests, with no hand', () => {
		expect(rhythmSteps(RHYTHMS.flam)[1]).toEqual({ index: 1, hit: false, accent: false });
	});

	it('marks flams and drags, played by the other hand', () => {
		expect(rhythmSteps(RHYTHMS.flam)[0]).toEqual({ index: 0, hit: true, hand: 'R', accent: false, grace: 'flam' });
		expect(rhythmSteps(RHYTHMS.singleDragTap)[4]).toMatchObject({ hand: 'L', grace: 'drag' });
		expect(otherHand('R')).toBe('L');
		expect(otherHand('L')).toBe('R');
	});

	it('leaves the hand out when a pattern has no written sticking', () => {
		expect(rhythmSteps(RHYTHMS.tresillo)[0]).toEqual({ index: 0, hit: true, accent: false });
	});
});

describe('hitSteps', () => {
	it('lists the steps that are played', () => {
		expect(hitSteps(RHYTHMS.quarters.pattern)).toEqual([0, 4, 8, 12]);
		expect(hitSteps(RHYTHMS.tresillo.pattern)).toEqual([0, 3, 6, 8, 11, 14]);
		expect(hitSteps('................')).toEqual([]);
	});
});

describe('usesSixteenths', () => {
	it('is false for patterns that stay on the eighth notes', () => {
		expect(usesSixteenths(RHYTHMS.eighths.pattern)).toBe(false);
		expect(usesSixteenths(RHYTHMS.strum.pattern)).toBe(false);
	});

	it('is true for patterns with hits between the eighth notes', () => {
		expect(usesSixteenths(RHYTHMS.tresillo.pattern)).toBe(true);
		expect(usesSixteenths(RHYTHMS.singles.pattern)).toBe(true);
	});
});
