import { describe, expect, it } from 'vitest';
import { buildDrill } from './build';
import { gradeTake, type PlayedNote, timingScore } from './grade';

/** 60 bpm keeps the arithmetic readable: one beat is 1000 ms. */
const bpm = 60;
const scale = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1' });
const chords = buildDrill({ type: 'progression', key: 0, scale: 'major', progression: '1564', voicing: 'root' });
const rhythm = buildDrill({ type: 'rhythm', rhythm: 'quarters' });

/** Every note of the scale drill, each shifted by `late` milliseconds. */
const perfect = (late = 0): PlayedNote[] =>
	scale.events.map((event) => ({ midi: event.midi[0], time: event.beat * 1000 + late }));
/** The notes of one chord of the progression, starting `late` milliseconds after its bar. */
const chord = (index: number, late = 0, midi = chords.events[index].midi): PlayedNote[] =>
	midi.map((note, i) => ({ midi: note, time: chords.events[index].beat * 1000 + late + i * 10 }));

describe('timingScore', () => {
	it('gives full marks within 60 ms either side', () => {
		expect([0, 60, -60].map(timingScore)).toEqual([1, 1, 1]);
	});

	it('falls in a straight line to 0.4 at 200 ms', () => {
		expect(timingScore(130)).toBeCloseTo(0.7);
		expect(timingScore(-130)).toBeCloseTo(0.7);
		expect(timingScore(200)).toBeCloseTo(0.4);
	});

	it('never drops below 0.4', () => {
		expect(timingScore(900)).toBe(0.4);
	});
});

describe('gradeTake: single notes', () => {
	it('scores a take played exactly on time as perfect', () => {
		const result = gradeTake(scale, perfect(), { bpm });
		expect(result.events.every((event) => event.status === 'right' && event.timing === 0)).toBe(true);
		expect(result).toMatchObject({ right: 15, extra: 0, score: 1, averageTiming: 0, bias: 0 });
	});

	it('reports early notes as a negative bias', () => {
		const result = gradeTake(scale, perfect(-40), { bpm });
		expect(result.events[3]).toEqual({ status: 'right', timing: -40 });
		expect(result.bias).toBeCloseTo(-40);
		expect(result.averageTiming).toBeCloseTo(40);
		expect(result.score).toBe(1);
	});

	it('reports late notes as a positive bias and lowers the score', () => {
		const result = gradeTake(scale, perfect(130), { bpm });
		expect(result.bias).toBeCloseTo(130);
		expect(result.right).toBe(15);
		expect(result.score).toBeCloseTo(0.7);
	});

	it('averages distance without direction, so early and late do not cancel out', () => {
		const played = perfect().map((note, i) => ({ ...note, time: note.time + (i % 2 ? 50 : -50) }));
		const result = gradeTake(scale, played.slice(0, 14), { bpm });
		expect(result.averageTiming).toBeCloseTo(50);
		expect(result.bias).toBeCloseTo(0);
	});

	it('marks a wrong note and gives it no points', () => {
		const played = perfect();
		played[2] = { ...played[2], midi: played[2].midi + 1 };
		const result = gradeTake(scale, played, { bpm });
		expect(result.events[2]).toEqual({ status: 'wrong', timing: 0 });
		expect(result.right).toBe(14);
		expect(result.score).toBeCloseTo(14 / 15);
	});

	it('accepts the right note in any octave', () => {
		const result = gradeTake(
			scale,
			perfect().map((note) => ({ ...note, midi: note.midi + 24 })),
			{ bpm }
		);
		expect(result.right).toBe(15);
	});

	it('marks notes that were never played as missed', () => {
		const result = gradeTake(scale, perfect().slice(0, 10), { bpm });
		expect(result.events.slice(10)).toEqual(Array(5).fill({ status: 'missed' }));
		expect(result.right).toBe(10);
		expect(result.score).toBeCloseTo(10 / 15);
	});

	it('counts a second note on the same beat as extra and keeps the first', () => {
		const result = gradeTake(scale, [...perfect(), { midi: 61, time: 20 }], { bpm });
		expect(result.events[0]).toEqual({ status: 'right', timing: 0 });
		expect(result.extra).toBe(1);
		expect(result.score).toBe(1);
	});

	it('counts a note too far from any beat as extra', () => {
		const result = gradeTake(scale, [...perfect().slice(1), { midi: 48, time: 400 }], { bpm });
		expect(result.events[0]).toEqual({ status: 'missed' });
		expect(result.extra).toBe(1);
	});

	it('narrows the window to half the gap between notes when they are close together', () => {
		const eighths = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1', noteLength: 0.5 });
		const at = (time: number) => gradeTake(eighths, [{ midi: 48, time }], { bpm: 120 });
		expect(at(120).events[0].status).toBe('right');
		expect(at(-124).events[0].status).toBe('right');
		expect(at(-130)).toMatchObject({ extra: 1, right: 0 });
	});

	it('takes the timing offset off before grading', () => {
		const result = gradeTake(scale, perfect(85), { bpm, offset: 85 });
		expect(result.bias).toBeCloseTo(0);
		expect(result.score).toBe(1);
	});

	it('does not depend on the order the notes arrive in', () => {
		expect(gradeTake(scale, perfect().reverse(), { bpm })).toEqual(gradeTake(scale, perfect(), { bpm }));
	});

	it('scores an empty take as zero with no timing', () => {
		expect(gradeTake(scale, [], { bpm })).toMatchObject({
			right: 0,
			extra: 0,
			score: 0,
			averageTiming: null,
			bias: null
		});
	});
});

describe('gradeTake: chords', () => {
	it('marks a bar right when exactly the chord is played, timed from its first note', () => {
		const result = gradeTake(
			chords,
			[0, 1, 2, 3].flatMap((i) => chord(i, 30)),
			{ bpm }
		);
		expect(result.events).toEqual(
			Array(4)
				.fill({ status: 'right', timing: 30 })
				.concat(Array(4).fill({ status: 'missed' }))
		);
		expect(result.right).toBe(4);
		expect(result.score).toBeCloseTo(0.5);
	});

	it('accepts any inversion and octave', () => {
		const result = gradeTake(chords, chord(0, 0, [64, 67, 84]), { bpm });
		expect(result.events[0].status).toBe('right');
	});

	it('lets a chord start up to half a beat early', () => {
		const result = gradeTake(chords, chord(1, -300), { bpm });
		expect(result.events[1]).toEqual({ status: 'right', timing: -300 });
		expect(result.events[0].status).toBe('missed');
	});

	it('marks a bar wrong when a chord note is missing', () => {
		const result = gradeTake(chords, chord(0).slice(0, 2), { bpm });
		expect(result.events[0]).toEqual({ status: 'wrong', timing: 0 });
	});

	it('grades a chord changes drill by the bar, as chords', () => {
		const changes = buildDrill({ type: 'changes', chords: [{ chord: 'Em' }, { chord: 'Am' }], strum: 'onTheBeat' });
		const played = changes.events.flatMap((event) =>
			event.midi.map((midi, i) => ({ midi, time: event.beat * 1000 + i * 10 }))
		);
		const result = gradeTake(changes, played, { bpm });
		expect(result).toMatchObject({ right: 4, extra: 0, score: 1 });
	});

	it('marks a bar wrong when a stray note is played in it', () => {
		const result = gradeTake(chords, [...chord(0), { midi: 61, time: 2000 }], { bpm });
		expect(result.events[0].status).toBe('wrong');
		expect(result.extra).toBe(0);
	});
});

describe('gradeTake: rhythm', () => {
	const hits = (late = 0): PlayedNote[] => rhythm.events.map((event) => ({ midi: 0, time: event.beat * 1000 + late }));

	it('counts any key or pad as a hit', () => {
		const result = gradeTake(
			rhythm,
			hits().map((hit, i) => ({ ...hit, midi: 36 + i })),
			{ bpm }
		);
		expect(result).toMatchObject({ right: 16, extra: 0, score: 1 });
	});

	it('shows dragging as a positive bias', () => {
		expect(gradeTake(rhythm, hits(70), { bpm }).bias).toBeCloseTo(70);
	});

	it('counts hits between the beats as extra', () => {
		const result = gradeTake(rhythm, [...hits(), { midi: 0, time: 500 }, { midi: 0, time: 1500 }], { bpm });
		expect(result).toMatchObject({ right: 16, extra: 2 });
	});
});

describe('gradeTake: tab', () => {
	const tab = buildDrill({
		type: 'tab',
		instrument: 'guitar',
		notes: [
			{ string: 5, fret: 0 },
			{ string: 5, fret: 2 },
			{ string: 4, fret: 0 },
			{ string: 4, fret: 2 }
		]
	});

	it('grades note by note, counting the pitch in any octave and extra notes', () => {
		const played = tab.events.map((event, i) => ({
			midi: event.midi[0] + (i === 1 ? 12 : 0),
			time: event.beat * 1000
		}));
		const result = gradeTake(tab, [...played, { midi: 40, time: 2500 }], { bpm });
		expect(result).toMatchObject({ right: 4, extra: 1, score: 1 });
	});
});
