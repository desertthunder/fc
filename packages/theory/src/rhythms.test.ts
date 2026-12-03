import { describe, expect, it } from 'vitest';
import { hitSteps, RHYTHMS, usesSixteenths } from './rhythms';

describe('RHYTHMS', () => {
	it('writes every pattern as one bar of sixteen steps', () => {
		for (const [name, rhythm] of Object.entries(RHYTHMS)) {
			expect(rhythm.pattern, name).toMatch(/^[x.]{16}$/);
			if (rhythm.sticking) expect(rhythm.sticking, name).toMatch(/^[RL]{16}$/);
		}
	});

	it('gives each hand eight strokes in the rudiments', () => {
		for (const name of ['singles', 'doubles', 'paradiddle'] as const) {
			expect(
				[...RHYTHMS[name].sticking!].filter((hand) => hand === 'R'),
				name
			).toHaveLength(8);
		}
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
