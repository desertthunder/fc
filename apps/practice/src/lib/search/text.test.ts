import { describe, expect, it } from 'vitest';
import { markLine, searchWords } from './text';

describe('searchWords', () => {
	it('ignores case and accents', () => {
		expect(searchWords('Aéolian MODE')).toEqual(['aeolian', 'mode']);
	});

	it('reads #, ♯ and "sharp" as one word', () => {
		for (const text of ['F#', 'F♯', 'f sharp']) expect(searchWords(text)).toEqual(['f', 'sharp']);
		expect(searchWords('C#m7')).toEqual(['c', 'sharp', 'm7']);
	});

	it('reads b after a note letter, ♭ and "flat" as one word', () => {
		for (const text of ['Bb', 'B♭', 'b flat']) expect(searchWords(text)).toEqual(['b', 'flat']);
		expect(searchWords('Ebm7')).toEqual(['e', 'flat', 'm7']);
		expect(searchWords('m7b5')).toEqual(['m7', 'flat', '5']);
	});

	it('leaves words that only start like a flat note alone', () => {
		expect(searchWords('abbey dbase B3')).toEqual(['abbey', 'dbase', 'b3']);
	});

	it('reads roman numerals as digits', () => {
		expect(searchWords('I IV vii ♭VII V7')).toEqual(['1', '4', '7', 'flat', '7', '5', '7']);
	});

	it('reads hyphens and dashes as spaces', () => {
		for (const text of ['ii-V-I', 'ii–V–I', 'ii V I', '2 5 1']) expect(searchWords(text)).toEqual(['2', '5', '1']);
		expect(searchWords('hammer-ons')).toEqual(['hammer', 'ons']);
	});
});

describe('markLine', () => {
	it('marks each word holding a matched word and keeps the text whole', () => {
		const parts = markLine('Every pair has a sharp or ♭ between', new Set(['sharp', 'flat']));
		expect(parts.map((part) => part.text).join('')).toBe('Every pair has a sharp or ♭ between');
		expect(parts.filter((part) => part.marked).map((part) => part.text)).toEqual(['sharp', '♭']);
	});

	it('marks a word whose spelling search reads as several words', () => {
		expect(markLine('Play the ii–V–I now', new Set(['5']))).toEqual([
			{ text: 'Play the ', marked: false },
			{ text: 'ii–V–I', marked: true },
			{ text: ' now', marked: false }
		]);
	});
});
