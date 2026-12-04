import { describe, expect, it } from 'vitest';
import { hitSteps, otherHand, RHYTHMS, rhythmSteps, usesSixteenths } from './rhythms';

describe('RHYTHMS', () => {
	const all = Object.entries(RHYTHMS);

	it('writes every pattern as whole bars of 16 or 12 steps', () => {
		for (const [name, rhythm] of all) {
			expect(rhythm.pattern, name).toMatch(/^[x.]+$/);
			expect(rhythm.pattern.length % (rhythm.stepsPerBar ?? 16), name).toBe(0);
		}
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
