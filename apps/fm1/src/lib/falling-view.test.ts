import { describe, expect, it } from 'vitest';
import { keysAt, nextChords, octaveAtPlace, stepTime, viewFalling } from './falling-view';
import { note, passageOf } from './testing/songs';

/** The first keys are F, G and A, at 53, 55 and 57. */
const F = 53;
const G = 55;
const A = 57;
const HIGH = 84;

const at = (time: number, from = 0) => ({ time, from });

describe('what is on screen', () => {
	const passage = passageOf([
		[note(F, 0), note(G, 2), note(A, 5)],
		[note(60, 0, 4), note(100, 0)]
	]);
	const startsAt = (time: number, ahead: number, { from = 0, showOther = true } = {}) =>
		viewFalling(passage, at(time, from), ahead, showOther).notes.map(({ start, isMine }) => [start, isMine]);

	it('shows notes from the ones that sound now to those that come into view', () => {
		expect(startsAt(0.5, 2)).toEqual([
			[0, true],
			[0, false],
			[2, true]
		]);
		expect(startsAt(1, 1)).toEqual([[0, false]]);
		expect(startsAt(4, 1.1)).toEqual([[5, true]]);
	});

	it('leaves out the other hand when it is off', () => {
		expect(startsAt(0, 3, { showOther: false })).toEqual([
			[0, true],
			[2, true]
		]);
	});

	it('leaves out the bar before the place in a count-in', () => {
		expect(startsAt(0, 6, { from: 4 })).toEqual([[5, true]]);
	});

	it('shows the start of a loop after its end, each note with an id of its own', () => {
		const loop = passageOf([[note(F, 0), note(HIGH, 3)]], { loop: { from: 1, to: 1 } });
		const { notes, changes } = viewFalling(loop, at(3.5), 4, true);
		expect(notes.map(({ start }) => start)).toEqual([3, 4, 7]);
		expect(new Set(notes.map(({ id }) => id)).size).toBe(notes.length);
		// Back to the first octave in this time round, then up again in the next.
		expect(changes.map(({ change }) => change.to)).toEqual([0, 1]);
		expect(changes[1].start).toBeGreaterThan(4);
	});
});

describe('the keys that are lit', () => {
	const passage = passageOf([[note(F, 0), note(G, 1), note(A, 5)], [note(60, 0, 2)]]);

	it('are those of the notes that sound', () => {
		expect(keysAt(passage, at(0))).toEqual({ mine: [0], other: [7] });
		expect(keysAt(passage, at(1))).toEqual({ mine: [2], other: [7] });
		expect(keysAt(passage, at(3))).toEqual({ mine: [], other: [] });
	});

	it('are none in a count-in, nor for a note from before the place', () => {
		expect(keysAt(passage, at(1, 4))).toEqual({ mine: [], other: [] });
		const held = passageOf([[note(F, 0, 8)]]);
		expect(keysAt(held, at(5, 4)).mine).toEqual([]);
	});

	it('are those of the start of the loop when it starts again', () => {
		const loop = passageOf([[note(F, 0), note(G, 3, 9)]], { loop: { from: 1, to: 1 } });
		expect(keysAt(loop, at(3.9)).mine).toEqual([2]);
		expect(keysAt(loop, at(4)).mine).toEqual([0]);
		// It started past the first note, which plays the next time round.
		expect(keysAt(loop, at(4.5, 2)).mine).toEqual([0]);
	});
});

it('keeps the octave of the bar to come in a count-in', () => {
	const passage = passageOf([[note(F, 0), note(HIGH, 4)]]);
	expect(octaveAtPlace(passage, at(0))).toBe(0);
	expect(octaveAtPlace(passage, at(0, 4))).toBe(1);
	expect(octaveAtPlace(passage, at(4.5))).toBe(1);
});

describe('the next chords', () => {
	const pitchesOf = (...args: Parameters<typeof nextChords>) =>
		nextChords(...args).map((chord) => chord.map(({ pitch }) => pitch));

	it('groups the notes pressed together, and leaves out the one that sounds', () => {
		const passage = passageOf([[note(F, 0), note(G, 1), note(A, 1), note(F, 2)], [note(60, 0.5)]]);
		expect(pitchesOf(passage, at(0), 2)).toEqual([[F], [G, A]]);
		expect(pitchesOf(passage, at(0.5), 2)).toEqual([[G, A], [F]]);
		expect(pitchesOf(passage, at(2.5), 2)).toEqual([]);
	});

	it('goes on to the start of the loop', () => {
		const loop = passageOf([[note(F, 0), note(G, 3)]], { loop: { from: 1, to: 1 } });
		expect(pitchesOf(loop, at(2), 3)).toEqual([[G], [F], [G]]);
	});

	it('are none when the part has no notes in the loop', () => {
		const loop = passageOf([[note(F, 0)], [note(60, 4)]], { loop: { from: 2, to: 2 } });
		expect(pitchesOf(loop, at(4, 4), 2)).toEqual([]);
	});
});

it('steps to each beat and each note of the player, and stands still in a count-in', () => {
	const passage = passageOf([[note(F, 0), note(G, 1.5), note(A, 5)]], { loop: { from: 1, to: 2 } });
	expect([-2, 0.9, 1.4, 1.6, 2.1].map((time) => stepTime(passage, at(time)))).toEqual([0, 0, 1, 1.5, 2]);
	expect(stepTime(passage, at(9.7))).toBe(9.5);
});
