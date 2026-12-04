import { describe, expect, it } from 'vitest';
import { clampTempo, midiToFrequency, secondsPerBeat, TEMPO_MAX, TEMPO_MIN, transportPosition } from './clock';

describe('tempo', () => {
	it('keeps tempo between 40 and 168 as a whole number', () => {
		expect([TEMPO_MIN, TEMPO_MAX]).toEqual([40, 168]);
		expect([10, 72.4, 300].map(clampTempo)).toEqual([40, 72, 168]);
	});

	it('gives the length of a beat in seconds', () => {
		expect(secondsPerBeat(60)).toBe(1);
		expect(secondsPerBeat(120)).toBe(0.5);
		expect(secondsPerBeat(40)).toBe(1.5);
	});
});

describe('midiToFrequency', () => {
	it('tunes A4 to 440 Hz and doubles every octave', () => {
		expect(midiToFrequency(69)).toBe(440);
		expect(midiToFrequency(81)).toBe(880);
		expect(midiToFrequency(57)).toBe(220);
		expect(midiToFrequency(60)).toBeCloseTo(261.63, 2);
	});
});

describe('transportPosition', () => {
	const at = (beat: number) => transportPosition(beat, { totalBeats: 16 });

	it('counts in from 1 to 4 over the bar before the start', () => {
		expect([-4, -3.01, -3, -2, -1, -0.01].map((beat) => at(beat))).toEqual(
			[1, 1, 2, 3, 4, 4].map((count) => ({ phase: 'count-in', count }))
		);
	});

	it('stays on 1 if asked about a time before the count-in', () => {
		expect(at(-6)).toEqual({ phase: 'count-in', count: 1 });
	});

	it('supports other count-in lengths', () => {
		expect(transportPosition(-2, { totalBeats: 8, countIn: 2 })).toEqual({ phase: 'count-in', count: 1 });
		expect(transportPosition(-0.5, { totalBeats: 8, countIn: 2 })).toEqual({ phase: 'count-in', count: 2 });
	});

	it('reports bar, beat and sixteenth step while playing', () => {
		expect(at(0)).toEqual({ phase: 'playing', beat: 0, bar: 0, beatInBar: 0, step: 0 });
		expect(at(5.5)).toEqual({ phase: 'playing', beat: 5.5, bar: 1, beatInBar: 1, step: 6 });
		expect(at(15.75)).toMatchObject({ bar: 3, beatInBar: 3, step: 15 });
	});

	it('lights a step a touch early so the display does not trail the sound', () => {
		expect(at(0.24)).toMatchObject({ step: 1 });
		expect(at(0.2)).toMatchObject({ step: 0 });
	});

	it('is done at the last beat', () => {
		expect(at(15.99).phase).toBe('playing');
		expect(at(16)).toEqual({ phase: 'done' });
	});
});
