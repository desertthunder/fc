import { buildEarDrill, seededRandom } from '@fc/drills';
import { describe, expect, it } from 'vitest';
import { answerForKey, earPrompt, earRange } from './ear';

describe('earPrompt', () => {
	it('says how an interval sounds', () => {
		expect(earPrompt({ type: 'ear', kind: 'interval', direction: 'up', answers: [5, 7] })).toBe(
			'Two notes, going up. Which interval is it?'
		);
		expect(earPrompt({ type: 'ear', kind: 'interval', direction: 'down', answers: [5, 7] })).toBe(
			'Two notes, going down. Which interval is it?'
		);
		expect(earPrompt({ type: 'ear', kind: 'interval', direction: 'together', answers: [5, 7] })).toBe(
			'Two notes at once. Which interval is it?'
		);
	});

	it('has a line for every other kind', () => {
		expect(earPrompt({ type: 'ear', kind: 'chord', answers: ['', 'm'] })).toBe('One chord. What type is it?');
		expect(earPrompt({ type: 'ear', kind: 'cadence', answers: ['authentic', 'plagal'] })).toMatch(/cadence/);
	});
});

describe('earRange', () => {
	it('spans every note of every question', () => {
		const drill = buildEarDrill({ type: 'ear', kind: 'interval', direction: 'up', answers: [5, 7] }, seededRandom(3));
		const notes = drill.questions.flatMap((question) => question.sounds.flatMap((sound) => sound.midi));
		expect(earRange(drill)).toEqual([Math.min(...notes), Math.max(...notes)]);
	});
});

describe('answerForKey', () => {
	const choices = [{ id: '5' }, { id: '6' }, { id: '7' }];

	it('presses the buttons in order with 1 to 7', () => {
		expect(answerForKey('1', choices)).toBe('5');
		expect(answerForKey('3', choices)).toBe('7');
	});

	it('ignores a number with no button and any other key', () => {
		expect(answerForKey('4', choices)).toBeUndefined();
		expect(answerForKey('8', choices)).toBeUndefined();
		expect(answerForKey('0', choices)).toBeUndefined();
		expect(answerForKey('a', choices)).toBeUndefined();
	});
});
