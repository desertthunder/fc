import { RHYTHMS, type RhythmName } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { buildDrill, shuffledOrder } from './build';

const labels = (drill: ReturnType<typeof buildDrill>) => drill.events.map((event) => event.label);

describe('buildDrill: scales', () => {
	it('lays a scale out one note per beat from the C below middle C', () => {
		const drill = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1' });
		expect(labels(drill)).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'B', 'A', 'G', 'F', 'E', 'D', 'C']);
		expect(drill.events.map((event) => event.beat)).toEqual([...Array(15).keys()]);
		expect(drill.events[0]).toEqual({ beat: 0, duration: 1, midi: [48], pitchClasses: [0], label: 'C', detail: '1' });
		expect(drill.events[7].midi).toEqual([60]);
	});

	it('rounds the length up to a whole bar and reports the smallest gap', () => {
		const drill = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1' });
		expect(drill.totalBeats).toBe(16);
		expect(drill.minGap).toBe(1);
	});

	it('plays eighth notes when the note length is half a beat', () => {
		const drill = buildDrill({ type: 'scale', key: 9, scale: 'minor', pattern: 'chordTones', noteLength: 0.5 });
		expect(drill.events[1]).toMatchObject({ beat: 0.5, duration: 0.5 });
		expect(drill.minGap).toBe(0.5);
		expect(drill.totalBeats).toBe(12);
	});

	it('starts an octave up when the pattern dips below the root', () => {
		const drill = buildDrill({ type: 'scale', key: 9, scale: 'minor', pattern: 'sequenceDown' });
		expect(labels(drill)).toEqual(['A', 'C', 'E', 'C', 'G', 'B', 'D', 'B', 'F', 'A', 'C', 'A', 'E', 'G', 'B', 'G']);
		expect(drill.events[0].midi).toEqual([69]);
		expect(Math.min(...drill.events.map((event) => event.midi[0]))).toBeGreaterThanOrEqual(57);
	});

	it('labels each note with its degree and spells flat keys with flats', () => {
		const drill = buildDrill({ type: 'scale', key: 3, scale: 'minor', pattern: 'upDown1' });
		// The sixth is written B here; the note names have no C♭.
		expect(labels(drill).slice(0, 8)).toEqual(['E♭', 'F', 'G♭', 'A♭', 'B♭', 'B', 'D♭', 'E♭']);
		expect(drill.events.slice(0, 7).map((event) => event.detail)).toEqual(['1', '2', '♭3', '4', '5', '♭6', '♭7']);
	});

	it('handles five-note scales', () => {
		const drill = buildDrill({ type: 'scale', key: 9, scale: 'minorPentatonic', pattern: 'upDown1' });
		expect(labels(drill)).toEqual(['A', 'C', 'D', 'E', 'G', 'A', 'G', 'E', 'D', 'C', 'A']);
	});
});

describe('buildDrill: chords and progressions', () => {
	it('plays one chord per bar with its symbol and roman numeral', () => {
		const drill = buildDrill({ type: 'chords', key: 0, scale: 'major', order: 'up', voicing: 'root' });
		expect(labels(drill)).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°', 'C']);
		expect(drill.events.map((event) => event.detail)).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°', 'I']);
		expect(drill.events.map((event) => event.beat)).toEqual([0, 4, 8, 12, 16, 20, 24, 28]);
		expect(drill.events[1]).toMatchObject({ duration: 4, midi: [50, 53, 57], pitchClasses: [2, 5, 9] });
		expect(drill.totalBeats).toBe(32);
		expect(drill.minGap).toBe(4);
	});

	it('voice-leads each chord from the one before by default', () => {
		const drill = buildDrill({ type: 'progression', key: 0, scale: 'major', progression: '1564' });
		expect(drill.events[0].midi).toEqual([48, 52, 55]);
		expect(drill.events[1].midi).toEqual([47, 50, 55]);
	});

	it('plays a progression twice', () => {
		const drill = buildDrill({ type: 'progression', key: 9, scale: 'minor', progression: '1637' });
		expect(labels(drill)).toEqual(['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G']);
		expect(drill.events.map((event) => event.detail).slice(0, 4)).toEqual(['i', '♭VI', '♭III', '♭VII']);
	});

	it('adds sevenths when asked', () => {
		const drill = buildDrill({ type: 'progression', key: 0, scale: 'major', progression: '251', sevenths: true });
		expect(labels(drill).slice(0, 3)).toEqual(['Dm7', 'G7', 'Cmaj7']);
		expect(drill.events[0].midi).toHaveLength(4);
	});

	it('accepts a custom order of degrees', () => {
		const drill = buildDrill({ type: 'chords', key: 7, scale: 'major', order: [0, 3, 4, 0] });
		expect(labels(drill)).toEqual(['G', 'C', 'D', 'G']);
	});

	it('rejects an empty order', () => {
		expect(() => buildDrill({ type: 'chords', key: 0, scale: 'major', order: [] })).toThrow();
	});
});

describe('buildDrill: rhythms', () => {
	it('repeats the pattern for four bars', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'tresillo' });
		expect(drill.events).toHaveLength(24);
		expect(drill.events.slice(0, 6).map((event) => event.beat)).toEqual([0, 0.75, 1.5, 2, 2.75, 3.5]);
		expect(drill.events[6].beat).toBe(4);
		expect(drill.totalBeats).toBe(16);
		expect(drill.minGap).toBe(0.5);
		expect(drill.names).toEqual([]);
	});

	it('uses the written sticking for rudiments', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'paradiddle' });
		expect(
			drill.events
				.slice(0, 8)
				.map((event) => event.hit?.hand)
				.join('')
		).toBe('RLRRLRLL');
		expect(
			drill.events
				.slice(16, 24)
				.map((event) => event.hit?.hand)
				.join('')
		).toBe('RLRRLRLL');
	});

	it('alternates hands otherwise, carrying on across the bar line', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'clave' });
		expect(
			drill.events
				.slice(0, 10)
				.map((event) => event.hit?.hand)
				.join('')
		).toBe('RLRLRLRLRL');
	});

	it('marks down and up strokes', () => {
		expect(labels(buildDrill({ type: 'rhythm', rhythm: 'strum' })).slice(0, 6)).toEqual(['D', 'D', 'U', 'U', 'D', 'U']);
		expect(labels(buildDrill({ type: 'rhythm', rhythm: 'tresillo' })).slice(0, 3)).toEqual(['D', 'U', 'D']);
	});

	it('puts the foot on the chosen beats', () => {
		expect(buildDrill({ type: 'rhythm', rhythm: 'eighths' }).foot).toEqual([0, 4, 8, 12]);
		expect(buildDrill({ type: 'rhythm', rhythm: 'eighths', foot: 'twoAndFour' }).foot).toEqual([4, 12]);
		expect(buildDrill({ type: 'rhythm', rhythm: 'eighths', foot: 'none' }).foot).toEqual([]);
		expect(buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'thirds' }).foot).toEqual([]);
	});
});

describe('buildDrill: rudiments and warm-ups', () => {
	const hands = (rhythm: Parameters<typeof buildDrill>[0] & { type: 'rhythm' }, count: number) =>
		buildDrill(rhythm)
			.events.slice(0, count)
			.map((event) => event.hit?.hand)
			.join('');

	it('marks accents on the first stroke of each paradiddle', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'paradiddle' });
		expect(drill.events.slice(0, 8).map((event) => event.hit?.accent)).toEqual([
			true,
			false,
			false,
			false,
			true,
			false,
			false,
			false
		]);
		expect(drill.stepsPerBar).toBe(16);
	});

	it('lays triplet rudiments out twelve steps to the bar', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'doubleParadiddle' });
		expect(drill.stepsPerBar).toBe(12);
		expect(drill.events).toHaveLength(48);
		expect(drill.events.slice(0, 4).map((event) => event.beat)).toEqual([0, 1 / 3, 2 / 3, 1]);
		expect(drill.events[12].beat).toBe(4);
		expect(drill.minGap).toBeCloseTo(1 / 3);
		expect(drill.totalBeats).toBe(16);
		expect(hands({ type: 'rhythm', rhythm: 'doubleParadiddle' }, 12)).toBe('RLRLRRLRLRLL');
	});

	it('carries flams and drags on the strokes they lead into', () => {
		const flam = buildDrill({ type: 'rhythm', rhythm: 'flamTap' });
		expect(flam.events.slice(0, 4).map((event) => event.hit?.grace)).toEqual(['flam', undefined, 'flam', undefined]);
		const drag = buildDrill({ type: 'rhythm', rhythm: 'singleDragTap' });
		expect(drag.events.slice(0, 4).map((event) => [event.hit?.hand, event.hit?.grace, event.hit?.accent])).toEqual([
			['R', 'drag', false],
			['L', undefined, true],
			['L', 'drag', false],
			['R', undefined, true]
		]);
	});

	it('plays a two-bar pattern twice, so it is still four bars', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'doubleBeat' });
		expect(drill.totalBeats).toBe(16);
		expect(drill.events).toHaveLength(32);
		expect(hands({ type: 'rhythm', rhythm: 'doubleBeat' }, 16)).toBe('RRRRRRRRLLLLLLLL');
		expect(drill.events[8]).toMatchObject({ beat: 4, hit: { step: 0, hand: 'L' } });
		expect(drill.events[16].beat).toBe(8);
	});

	it('leaves rests in a roll', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'fiveStroke' });
		expect(drill.events.slice(0, 6).map((event) => event.beat)).toEqual([0, 0.25, 0.5, 0.75, 1, 2]);
		expect(drill.events[4].hit).toEqual({ step: 4, hand: 'R', accent: true });
	});

	it('builds every rhythm to four bars with strokes in time order', () => {
		for (const rhythm of Object.keys(RHYTHMS) as RhythmName[]) {
			const drill = buildDrill({ type: 'rhythm', rhythm });
			expect(drill.totalBeats, rhythm).toBe(16);
			const beats = drill.events.map((event) => event.beat);
			expect(
				[...beats].sort((a, b) => a - b),
				rhythm
			).toEqual(beats);
			expect(Math.max(...beats), rhythm).toBeLessThan(16);
		}
	});
});

describe('shuffledOrder', () => {
	it('visits every chord once between two visits to the first', () => {
		for (let run = 0; run < 20; run++) {
			const order = shuffledOrder();
			expect(order).toHaveLength(8);
			expect([order[0], order[7]]).toEqual([0, 0]);
			expect([...order.slice(1, 7)].sort()).toEqual([1, 2, 3, 4, 5, 6]);
		}
	});

	it('gives the same order for the same random source', () => {
		const source = () => {
			let seed = 7;
			return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		};
		expect(shuffledOrder(source())).toEqual(shuffledOrder(source()));
	});
});
