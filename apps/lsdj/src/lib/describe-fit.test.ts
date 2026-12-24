import { describe, expect, it } from 'vitest';
import { describeFit, fitWarnings } from './describe-fit';
import { EXAMPLE_SONG } from './example-song';
import { fitSong } from './fit-song';
import type { FitCounts } from './lsdj-song';

const counts = (changed: Partial<FitCounts> = {}): FitCounts => ({
	phrases: { count: 255, limit: 255 },
	chains: { count: 128, limit: 128 },
	songRows: 1,
	notesFitted: 10,
	notesLeftOut: 0,
	notesMoved: 0,
	notesShiftedByOctaves: 0,
	commandsLeftOut: 0,
	...changed
});

describe('fitWarnings', () => {
	it('says nothing about a song that fills LSDj exactly', () => {
		expect(fitWarnings(counts())).toEqual([]);
	});

	it('gives the count and the limit of what does not fit', () => {
		const warnings = fitWarnings(
			counts({ phrases: { count: 312, limit: 255 }, chains: { count: 129, limit: 128 }, notesMoved: 14 })
		);
		expect(warnings).toEqual([
			{
				title: 'Too many phrases',
				detail: 'This song needs 312 phrases and LSDj holds 255. Pick fewer bars or a longer row.'
			},
			{
				title: 'Too many chains',
				detail: 'This song needs 129 chains and LSDj holds 128. Pick fewer bars or put more phrases in a chain.'
			},
			{ title: 'Some notes were moved', detail: '14 notes start between rows. Each one moved to the nearest row.' }
		]);
	});
});

describe('describeFit', () => {
	it('counts the notes that fit and the ones left out', () => {
		expect(describeFit(fitSong(EXAMPLE_SONG).counts)).toBe(
			'206 of 254 notes fit. 48 were left out because a channel plays one note at a time.'
		);
		expect(describeFit(counts())).toBe('All 10 notes fit.');
	});

	it('says what else changed', () => {
		expect(describeFit(counts({ notesShiftedByOctaves: 1, commandsLeftOut: 2 }))).toBe(
			'All 10 notes fit. 1 was moved by octaves to stay in the range LSDj plays. 2 tempo changes and note ends were left out because a row holds one command.'
		);
	});

	it('asks for a channel when there is nothing to enter', () => {
		expect(describeFit(counts({ notesFitted: 0 }))).toContain('There are no notes to enter.');
	});
});
