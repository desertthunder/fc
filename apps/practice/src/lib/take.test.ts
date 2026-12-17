import { buildDrill, gradeTake } from '@fc/drills';
import { describe, expect, it } from 'vitest';
import {
	barsOf,
	biasLabel,
	eventAtBeat,
	footSteps,
	gridBars,
	handEventsAtBeat,
	handScores,
	staffChords,
	staffPitch,
	stepAtBeat,
	takeAdvice,
	timingLabel
} from './take';

const scale = buildDrill({ type: 'scale', key: 9, scale: 'minor', pattern: 'sequenceDown' });
const paradiddle = buildDrill({ type: 'rhythm', rhythm: 'paradiddle', foot: 'all' });
const triplets = buildDrill({ type: 'rhythm', rhythm: 'flamAccent', foot: 'all' });
const twoBars = buildDrill({ type: 'rhythm', rhythm: 'doubleBeat' });
const together = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1', left: 'together' });

/** Play every event of a drill, each `late` milliseconds after its beat, leaving out the ones listed. */
const play = (drill: typeof scale, bpm: number, late = 0, skip: number[] = []) =>
	drill.events
		.filter((_, i) => !skip.includes(i))
		.map((event) => ({ midi: event.midi[0] ?? 60, time: (event.beat * 60_000) / bpm + late }));

describe('barsOf', () => {
	it('groups the events by bar and keeps their place in the drill', () => {
		const bars = barsOf(scale);
		expect(bars.map((bar) => bar.length)).toEqual(Array.from({ length: scale.totalBeats / 4 }, () => 4));
		expect(bars[1][0].index).toBe(4);
		expect(bars.flat().map((placed) => placed.event)).toEqual(scale.events);
	});

	it('gives a chord drill one chord per bar', () => {
		const chords = buildDrill({ type: 'chords', key: 0, scale: 'major', order: 'up' });
		expect(barsOf(chords).every((bar) => bar.length === 1)).toBe(true);
	});
});

describe('gridBars', () => {
	it('lays a paradiddle out as sixteen strokes a bar with its sticking', () => {
		const bars = gridBars(paradiddle);
		expect(bars).toHaveLength(4);
		expect(bars[0].rows).toHaveLength(1);
		expect(bars[0].rows[0].steps.map((step) => step.hand).join('')).toBe('RLRRLRLLRLRRLRLL');
		expect(bars[0].rows[0].steps[0].accent).toBe(true);
		expect(bars[1].rows[0].eventAt[0]).toBe(16);
	});

	it('keeps triplet bars at twelve steps', () => {
		expect(gridBars(triplets)[0].rows[0].steps).toHaveLength(12);
	});

	it('marks rests and points every hit at its event', () => {
		const bars = gridBars(twoBars);
		const hits = bars.flatMap((bar) => bar.rows[0].steps.filter((step) => step.hit));
		expect(hits).toHaveLength(twoBars.events.length);
		expect(bars.flatMap((bar) => Object.values(bar.rows[0].eventAt)).sort((a, b) => a - b)).toEqual(
			twoBars.events.map((_, i) => i)
		);
	});

	it('lays a bar of 6/8 out in six steps', () => {
		const bars = gridBars(buildDrill({ type: 'rhythm', rhythm: 'sixEight' }));
		expect(bars).toHaveLength(4);
		expect(bars[0].rows[0].steps).toHaveLength(6);
		expect(bars[1].rows[0].eventAt[0]).toBe(6);
	});

	it('gives each hand of a polyrhythm its own row, left first', () => {
		const bars = gridBars(buildDrill({ type: 'rhythm', rhythm: 'threeAgainstTwo' }));
		const [left, right] = bars[0].rows;
		expect([left.hand, right.hand]).toEqual(['L', 'R']);
		expect(left.steps.flatMap((step, i) => (step.hit ? [i] : []))).toEqual([0, 6]);
		expect(right.steps.flatMap((step, i) => (step.hit ? [i] : []))).toEqual([0, 4, 8]);
		expect([left.eventAt[0], right.eventAt[0]]).toEqual([0, 1]);
	});
});

describe('footSteps', () => {
	it('keeps the foot on the beat in sixteenths and in triplets', () => {
		expect(footSteps(paradiddle)).toEqual([0, 4, 8, 12]);
		expect(footSteps(triplets)).toEqual([0, 3, 6, 9]);
		expect(footSteps(buildDrill({ type: 'rhythm', rhythm: 'sixEight' }))).toEqual([0, 3]);
		expect(footSteps(buildDrill({ type: 'rhythm', rhythm: 'waltz' }))).toEqual([0, 2, 4]);
	});
});

describe('eventAtBeat and stepAtBeat', () => {
	it('has no event until just before the first beat', () => {
		expect(eventAtBeat(scale, -1)).toBeNull();
		expect(eventAtBeat(scale, -0.05)).toBe(0);
	});

	it('moves to the next event just before its beat', () => {
		expect(eventAtBeat(scale, 0.5)).toBe(0);
		expect(eventAtBeat(scale, 0.95)).toBe(1);
		expect(eventAtBeat(scale, 999)).toBe(scale.events.length - 1);
	});

	it('finds the step and bar of a beat', () => {
		expect(stepAtBeat(paradiddle, 0)).toEqual({ bar: 0, step: 0 });
		expect(stepAtBeat(paradiddle, 5.5)).toEqual({ bar: 1, step: 6 });
		expect(stepAtBeat(triplets, 1)).toEqual({ bar: 0, step: 3 });
		expect(stepAtBeat(buildDrill({ type: 'rhythm', rhythm: 'sevenEight' }), 9)).toEqual({ bar: 1, step: 2 });
		expect(stepAtBeat(paradiddle, -0.5)).toBeNull();
		expect(stepAtBeat(paradiddle, paradiddle.totalBeats)).toBeNull();
	});
});

describe('labels', () => {
	it('writes timing with a sign', () => {
		expect(timingLabel({ status: 'right', timing: 18.4 })).toBe('+18');
		expect(timingLabel({ status: 'right', timing: -9.4 })).toBe('−9');
		expect(timingLabel({ status: 'right', timing: 0.2 })).toBe('0');
		expect(timingLabel({ status: 'wrong', timing: 5 })).toBe('wrong');
		expect(timingLabel({ status: 'missed' })).toBe('miss');
	});

	it('says which way the average leans', () => {
		expect(biasLabel(18.2)).toBe('18 ms late');
		expect(biasLabel(-7)).toBe('7 ms early');
		expect(biasLabel(0.3)).toBe('on the click');
		expect(biasLabel(null)).toBe('none');
	});
});

describe('takeAdvice', () => {
	const advice = (late: number, skip: number[] = []) =>
		takeAdvice(scale, gradeTake(scale, play(scale, 72, late, skip), { bpm: 72 }));

	it('suggests going faster after a clean take', () => {
		expect(advice(5)).toBe('Clean. Try it a little faster.');
	});

	it('names the lean when the take is early or late', () => {
		expect(advice(-90)).toContain('ahead of the click');
		expect(advice(90)).toContain('behind the click');
	});

	it('counts misses and names the worst bar', () => {
		expect(advice(0, [4, 5])).toBe('2 missed, mostly in bar 2. Still a clean take.');
	});

	it('says to slow down after a rough take', () => {
		expect(advice(0, [0, 1, 2, 3, 4, 5, 6, 7, 8])).toContain('Take the tempo down');
	});

	it('counts wrong notes apart from missed ones', () => {
		const played = play(scale, 72).map((note, i) => (i === 0 ? { ...note, midi: note.midi + 1 } : note));
		expect(takeAdvice(scale, gradeTake(scale, played, { bpm: 72 }))).toMatch(/^1 wrong, mostly in bar 1\./);
	});

	it('handles a take where nothing landed', () => {
		expect(takeAdvice(scale, gradeTake(scale, [], { bpm: 72 }))).toContain('Nothing landed');
	});
});

describe('two hands', () => {
	it("finds each hand's event at a beat, and leaves out a hand that has not started", () => {
		expect(handEventsAtBeat(together, -2)).toEqual({});
		const now = handEventsAtBeat(together, 1);
		expect(together.events[now.L!]).toMatchObject({ hand: 'L', beat: 1 });
		expect(together.events[now.R!].beat).toBe(1);
		expect(together.events[now.R!].hand ?? 'R').toBe('R');
	});

	it('scores each graded hand, right first, and nothing for a one-hand drill', () => {
		const both = gradeTake(together, play(together, 72), { bpm: 72 });
		expect(handScores(together, both)).toBe('Right 100%, left 100%');
		const right = gradeTake(together, play(together, 72), { bpm: 72, hand: 'R' });
		expect(handScores(together, right)).toBe('Right 100%');
		expect(handScores(scale, gradeTake(scale, play(scale, 72), { bpm: 72 }))).toBe('');
	});

	it('leaves the skipped hand out of the timing labels and the advice', () => {
		const left = gradeTake(together, play(together, 72), { bpm: 72, hand: 'L' });
		const skipped = left.events.findIndex((event) => event.status === 'skipped');
		expect(timingLabel(left.events[skipped])).toBe('');
		expect(takeAdvice(together, left)).toBe('Clean. Try it a little faster.');
	});

	it('spells staff pitches as the drill does, with B sharp and C flat in the right octave', () => {
		const flats = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
		expect(staffPitch(flats, 70)).toBe('B♭4');
		expect(staffPitch(['B♯', 'C♯', 'D', 'D♯', 'E', 'E♯', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], 72)).toBe('B♯4');
		expect(staffPitch(['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'C♭'], 71)).toBe('C♭5');
		expect(staffPitch(['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F𝄪', 'G', 'G♯', 'A', 'A♯', 'B'], 66)).toBe('F♯4');
	});

	it('stacks both hands that start together into one chord on the grand staff', () => {
		const chords = staffChords(together, 0);
		expect(chords).toHaveLength(4);
		expect(chords[0].pitches).toHaveLength(2);
		expect(chords[0].pitches[0].slice(0, -1)).toBe(chords[0].pitches[1].slice(0, -1));
	});
});
