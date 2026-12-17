import {
	CHORD_QUALITIES,
	chordSymbol,
	NOTE_NAMES_FLAT,
	NOTE_NAMES_SHARP,
	PATTERNS,
	type PatternName,
	pitchClass,
	type ProgressionName,
	PROGRESSIONS,
	RHYTHMS,
	type RhythmName,
	SCALES,
	type ScaleName
} from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { buildDrill, drillHands, drillTuning, isChordDrill, NECK_FRETS, shuffledOrder } from './build';
import type { Drill, DrillSettings, FindDrillSettings, TabDrillSettings } from './drill';

const labels = (drill: ReturnType<typeof buildDrill>) => drill.events.map((event) => event.label);

describe('buildDrill: scales', () => {
	it('lays a scale out one note per beat from the C below middle C', () => {
		const drill = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1' });
		expect(labels(drill)).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'B', 'A', 'G', 'F', 'E', 'D', 'C']);
		expect(drill.events.map((event) => event.beat)).toEqual([...Array(15).keys()]);
		expect(drill.events[0]).toEqual({
			beat: 0,
			duration: 1,
			midi: [48],
			pitchClasses: [0],
			hand: 'R',
			label: 'C',
			detail: '1'
		});
		expect(drill.events[7].midi).toEqual([60]);
	});

	it('starts on middle C an octave up, and refuses any other move', () => {
		const drill = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1', octave: 1 });
		expect(drill.events.map((event) => event.midi[0]).slice(0, 8)).toEqual([60, 62, 64, 65, 67, 69, 71, 72]);
		expect(() => buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1', octave: 2 as 1 })).toThrow(
			RangeError
		);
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

	it.each(Object.keys(SCALES) as ScaleName[])('plays %s in every key and pattern, naming each note', (scale) => {
		const { intervals } = SCALES[scale];
		for (let key = 0; key < 12; key++) {
			for (const pattern of Object.keys(PATTERNS) as PatternName[]) {
				const drill = buildDrill({ type: 'scale', key, scale, pattern });
				expect(drill.events.length, pattern).toBeGreaterThan(0);
				for (const event of drill.events) {
					expect(intervals).toContain(pitchClass(event.midi[0] - key));
					expect(event.label).toBeTruthy();
					expect(event.detail).toBeTruthy();
				}
			}
			const up = buildDrill({ type: 'scale', key, scale, pattern: 'upDown1' }).events.slice(0, intervals.length + 1);
			expect(up.map((event) => event.midi[0] - 48 - key)).toEqual([...intervals, 12]);
			expect(new Set(up.slice(0, -1).map((event) => event.detail)).size).toBe(intervals.length);
		}
	});

	it('names the degrees of a scale without seven notes', () => {
		const drill = buildDrill({ type: 'scale', key: 0, scale: 'wholeTone', pattern: 'upDown1' });
		expect(drill.events.slice(0, 6).map((event) => event.detail)).toEqual(['1', '2', '3', '♯4', '♯5', '♭7']);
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
		expect(buildDrill({ type: 'rhythm', rhythm: 'eighths' }).foot).toEqual([0, 1, 2, 3]);
		expect(buildDrill({ type: 'rhythm', rhythm: 'eighths', foot: 'twoAndFour' }).foot).toEqual([1, 3]);
		expect(buildDrill({ type: 'rhythm', rhythm: 'eighths', foot: 'none' }).foot).toEqual([]);
		expect(buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'thirds' }).foot).toEqual([]);
	});
});

describe('buildDrill: meters', () => {
	it('counts a 4/4 bar of four beats for every drill but a rhythm in another meter', () => {
		for (const drill of [
			buildDrill({ type: 'rhythm', rhythm: 'eighths' }),
			buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'thirds' })
		])
			expect(drill).toMatchObject({ meter: '4/4', beatsPerBar: 4, groups: [4], stepsPerBar: 16 });
	});

	it('lays 3/4 out in three beats a bar', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'waltz' });
		expect(drill).toMatchObject({ meter: '3/4', beatsPerBar: 3, groups: [3], stepsPerBar: 6, totalBeats: 12 });
		expect(drill.events.map((event) => event.beat).slice(0, 4)).toEqual([0, 1, 2, 3]);
		expect(drill.events[3].hit).toMatchObject({ step: 0, accent: true });
		expect(drill.foot).toEqual([0, 1, 2]);
	});

	it('counts 6/8 in eighth notes, grouped and footed as two beats of three', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'sixEight' });
		expect(drill).toMatchObject({ meter: '6/8', beatsPerBar: 6, groups: [3, 3], stepsPerBar: 6, totalBeats: 24 });
		expect(drill.events).toHaveLength(24);
		expect(drill.events.slice(0, 6).map((event) => event.hit?.accent)).toEqual([
			true,
			false,
			false,
			true,
			false,
			false
		]);
		expect(drill.foot).toEqual([0, 3]);
		expect(drill.minGap).toBe(1);
	});

	it('takes the grouping a 5/4 or 7/8 rhythm is written in', () => {
		expect(buildDrill({ type: 'rhythm', rhythm: 'fiveFour' })).toMatchObject({ groups: [3, 2], totalBeats: 20 });
		const seven = buildDrill({ type: 'rhythm', rhythm: 'sevenEightThreeTwoTwo' });
		expect(seven).toMatchObject({ beatsPerBar: 7, groups: [3, 2, 2], stepsPerBar: 7, totalBeats: 28 });
		expect(seven.foot).toEqual([0, 3, 5]);
		expect(buildDrill({ type: 'rhythm', rhythm: 'sevenEight' }).foot).toEqual([0, 2, 4]);
	});

	it('refuses a 4/4 foot in another meter', () => {
		expect(() => buildDrill({ type: 'rhythm', rhythm: 'waltz', foot: 'twoAndFour' })).toThrow(/only in 4\/4/);
		expect(buildDrill({ type: 'rhythm', rhythm: 'sixEight', foot: 'none' }).foot).toEqual([]);
	});

	it('plays eighth-note and quarter-note triplets on a twelve-step bar', () => {
		const eighths = buildDrill({ type: 'rhythm', rhythm: 'eighthTriplets' });
		expect(eighths.stepsPerBar).toBe(12);
		expect(eighths.events.slice(0, 4).map((event) => event.beat)).toEqual([0, 1 / 3, 2 / 3, 1]);
		const quarters = buildDrill({ type: 'rhythm', rhythm: 'quarterTriplets' });
		expect(quarters.events.slice(0, 4).map((event) => event.beat)).toEqual([0, 2 / 3, 4 / 3, 2]);
		expect(quarters.minGap).toBeCloseTo(2 / 3);
	});

	it('gives each hand of a polyrhythm its own even division, the left first when they play together', () => {
		const drill = buildDrill({ type: 'rhythm', rhythm: 'threeAgainstTwo' });
		expect(drill.events.slice(0, 4).map((event) => [event.beat, event.hit?.hand])).toEqual([
			[0, 'L'],
			[0, 'R'],
			[4 / 3, 'R'],
			[2, 'L']
		]);
		expect(drill.events).toHaveLength(20);
		expect(drill.minGap).toBeCloseTo(2 / 3);
		expect(drill.events.every((event) => event.hand === undefined)).toBe(true);
		const four = buildDrill({ type: 'rhythm', rhythm: 'fourAgainstThree' });
		const bar = four.events.filter((event) => event.beat < 4);
		expect(bar.filter((event) => event.hit?.hand === 'R').map((event) => event.beat)).toEqual([0, 1, 2, 3]);
		expect(bar.filter((event) => event.hit?.hand === 'L').map((event) => event.beat)).toEqual([0, 4 / 3, 8 / 3]);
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
			expect(drill.totalBeats, rhythm).toBe(4 * drill.beatsPerBar);
			const beats = drill.events.map((event) => event.beat);
			expect(
				[...beats].sort((a, b) => a - b),
				rhythm
			).toEqual(beats);
			expect(Math.max(...beats), rhythm).toBeLessThan(drill.totalBeats);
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

describe('buildDrill: chord changes on keys', () => {
	const keys = (...chords: string[]) =>
		buildDrill({ type: 'changes', instrument: 'keys', chords: chords.map((chord) => ({ chord })) });
	const totalMove = (from: readonly number[], to: readonly number[]) =>
		from.length === to.length ? from.reduce((sum, note, i) => sum + Math.abs(note - to[i]), 0) : Infinity;

	it('starts in root position near middle C and moves each note the least to the next chord', () => {
		const drill = keys('C', 'F', 'G7', 'C');
		expect(drill.events.map((event) => event.midi).slice(0, 4)).toEqual([
			[60, 64, 67],
			[60, 65, 69],
			[59, 62, 65, 67],
			[60, 64, 67]
		]);
		expect(keys('A').events[0].midi).toEqual([57, 61, 64]);
		expect(drill.events.map((event) => event.label).slice(0, 4)).toEqual(['C', 'F', 'G7', 'C']);
		expect(drill.events.every((event) => event.shape === undefined && event.strum === undefined)).toBe(true);
	});

	it('picks no voicing that moves less than the one it takes', () => {
		const drill = keys('Dm7', 'G7', 'Cmaj7', 'A7');
		for (let i = 1; i < 4; i++) {
			const [before, now] = [drill.events[i - 1].midi, drill.events[i].midi];
			const shifted = [-12, 12].map((octave) => now.map((note) => note + octave));
			for (const other of shifted) expect(totalMove(before, now)).toBeLessThanOrEqual(totalMove(before, other));
		}
	});

	it('plays each chord once at the start of its bar, held for the bar, twice through', () => {
		const drill = buildDrill({
			type: 'changes',
			instrument: 'keys',
			chords: [{ chord: 'C', bars: 2 }, { chord: 'G' }]
		});
		expect(drill.events.map((event) => [event.beat, event.duration])).toEqual([
			[0, 8],
			[8, 4],
			[12, 8],
			[20, 4]
		]);
		expect(isChordDrill(drill.settings)).toBe(true);
	});

	it("puts a slash chord's bass note at the bottom, and counts it as a note to play", () => {
		const drill = keys('C', 'C/B♭', 'F/A');
		const [, slash, inversion] = drill.events;
		expect(slash.label).toBe('C/B♭');
		expect(slash.midi[0] % 12).toBe(10);
		expect(slash.midi[0]).toBeLessThan(slash.midi[1]);
		expect(slash.pitchClasses).toEqual([10, 0, 4, 7]);
		expect(inversion.midi[0] % 12).toBe(9);
		expect(inversion.pitchClasses).toEqual([5, 9, 0]);
	});

	it("leaves a slash chord's bass note to the left hand when there is one", () => {
		const drill = buildDrill({ type: 'changes', instrument: 'keys', chords: [{ chord: 'C/E' }], left: 'roots' });
		const [left, right] = drill.events;
		expect(left).toMatchObject({ hand: 'L', pitchClasses: [4] });
		expect(right.midi).toEqual([60, 64, 67]);
		expect(left.midi[0]).toBeLessThan(right.midi[0]);
	});

	it('voices every chord type, a seventh, a sus and a slash chord among them', () => {
		for (const quality of CHORD_QUALITIES) {
			const symbol = chordSymbol({ root: 2, quality }, NOTE_NAMES_SHARP);
			const event = keys('G', symbol, 'C/G').events[1];
			expect(event.label, symbol).toBe(symbol);
			expect(new Set(event.midi.map((note) => note % 12)), symbol).toEqual(new Set(event.pitchClasses));
			expect(Math.min(...event.midi), symbol).toBeGreaterThanOrEqual(48);
			expect(Math.max(...event.midi), symbol).toBeLessThanOrEqual(84);
		}
		expect(
			keys('D7', 'Gsus4', 'C/G')
				.events.map((event) => event.label)
				.slice(0, 3)
		).toEqual(['D7', 'Gsus4', 'C/G']);
	});

	it('leaves out the notes players drop from a ninth, an eleventh or a thirteenth, and grades without them', () => {
		const [thirteenth] = keys('G13').events;
		expect(thirteenth.midi.map((note) => note % 12).sort((a, b) => a - b)).toEqual([4, 5, 7, 9, 11]);
		expect(thirteenth.pitchClasses).toEqual([7, 11, 5, 9, 4]);
	});

	it('refuses what only a guitar has', () => {
		const chords = [{ chord: 'E' }];
		expect(() => buildDrill({ type: 'changes', instrument: 'keys', chords, strum: 'onTheBeat' })).toThrow(/strum/);
		expect(() => buildDrill({ type: 'changes', instrument: 'keys', chords, tuning: 'dropD' })).toThrow(/tuning/);
		expect(() => buildDrill({ type: 'changes', instrument: 'keys', chords: [{ chord: 'F', form: 'E' }] })).toThrow(
			/no forms/
		);
	});
});

describe('buildDrill: slash chords on guitar', () => {
	it("puts a slash chord's bass note at the bottom of a guitar shape", () => {
		const [slash] = buildDrill({ type: 'changes', chords: [{ chord: 'D/F♯' }] }).events;
		expect(slash.shape?.frets).toEqual([2, null, 0, 2, 3, 2]);
		expect(slash.midi[0] % 12).toBe(6);
		expect(slash.pitchClasses).toEqual([2, 6, 9]);
		const [color] = buildDrill({ type: 'changes', chords: [{ chord: 'Am/G' }] }).events;
		expect(color.midi[0] % 12).toBe(7);
		expect(color.pitchClasses).toEqual([7, 9, 0, 4]);
	});
});

describe('buildDrill: chord changes', () => {
	it('plays a written list of chords as guitar shapes, twice through', () => {
		const drill = buildDrill({ type: 'changes', chords: [{ chord: 'Em' }, { chord: 'Am' }] });
		expect(labels(drill)).toEqual(['Em', 'Am', 'Em', 'Am']);
		expect(drill.events.map((event) => event.beat)).toEqual([0, 4, 8, 12]);
		expect(drill.events[0]).toEqual({
			beat: 0,
			duration: 4,
			midi: [40, 47, 52, 55, 59, 64],
			pitchClasses: [4, 7, 11],
			hand: 'R',
			label: 'Em',
			chord: { degree: 0, intervals: [0, 3, 7], quality: 'm', root: 4, pitchClasses: [4, 7, 11] }
		});
		expect(drill.events[1].midi).toEqual([45, 52, 57, 60, 64]);
		expect(drill.totalBeats).toBe(16);
		expect(drill.minGap).toBe(4);
	});

	it('holds a chord for as many bars as it is written with', () => {
		const drill = buildDrill({ type: 'changes', chords: [{ chord: 'G', bars: 2 }, { chord: 'C' }] });
		expect(drill.events.map((event) => [event.label, event.beat, event.duration])).toEqual([
			['G', 0, 8],
			['C', 8, 4],
			['G', 12, 8],
			['C', 20, 4]
		]);
		expect(drill.totalBeats).toBe(24);
	});

	it('holds a chord in the form a change names, and in its usual shape without one', () => {
		const drill = buildDrill({
			type: 'changes',
			chords: [{ chord: 'A', form: 'E' }, { chord: 'D', form: 'A' }, { chord: 'A' }]
		});
		expect(drill.events[0].shape?.frets).toEqual([5, 7, 7, 6, 5, 5]);
		expect(drill.events[0].midi).toEqual([45, 52, 57, 61, 64, 69]);
		expect(drill.events[1].shape?.frets).toEqual([null, 5, 7, 7, 7, 5]);
		expect(drill.events[1].midi).toEqual([50, 57, 62, 66, 69]);
		expect(drill.events[2].shape).toBeUndefined();
		expect(drill.events[2].midi).toEqual([45, 52, 57, 61, 64]);
	});

	it('refuses a form the chord does not have, or a form in another tuning', () => {
		expect(() => buildDrill({ type: 'changes', chords: [{ chord: 'Bdim', form: 'G' }] })).toThrow('no G form');
		expect(() => buildDrill({ type: 'changes', tuning: 'dropD', chords: [{ chord: 'F', form: 'E' }] })).toThrow(
			'standard tuning'
		);
	});

	it('spells with flats when a chord is written with one', () => {
		expect(labels(buildDrill({ type: 'changes', chords: [{ chord: 'Bb' }, { chord: 'F' }] })).slice(0, 2)).toEqual([
			'B♭',
			'F'
		]);
		expect(buildDrill({ type: 'changes', chords: [{ chord: 'Bb' }] }).names[10]).toBe('B♭');
		expect(buildDrill({ type: 'changes', chords: [{ chord: 'F#m' }] }).events[0].label).toBe('F♯m');
	});

	it('refuses an unknown chord, a part bar and an empty list', () => {
		expect(() => buildDrill({ type: 'changes', chords: [{ chord: 'Hm' }] })).toThrow('Not a chord symbol');
		expect(() => buildDrill({ type: 'changes', chords: [{ chord: 'E', bars: 0.5 }] })).toThrow('whole number');
		expect(() => buildDrill({ type: 'changes', chords: [] })).toThrow('at least one event');
	});
});

describe('buildDrill: strum patterns', () => {
	it('strums Em to Am down on the beat, one bar each', () => {
		const drill = buildDrill({ type: 'changes', chords: [{ chord: 'Em' }, { chord: 'Am' }], strum: 'onTheBeat' });
		const am = drill.events[1].strum ?? [];
		expect(am).toHaveLength(8);
		expect(am.filter((step) => step.stroke === 'down').map((step) => step.beat)).toEqual([4, 5, 6, 7]);
		expect(am.filter((step) => step.stroke !== 'down').map((step) => step.beat)).toEqual([4.5, 5.5, 6.5, 7.5]);
	});

	it('repeats the pattern in every bar a chord lasts', () => {
		const drill = buildDrill({ type: 'changes', chords: [{ chord: 'D', bars: 2 }], strum: 'eightStep' });
		const strokes = (drill.events[0].strum ?? []).map((step) => step.stroke);
		expect(strokes).toHaveLength(16);
		expect(strokes.slice(8)).toEqual(strokes.slice(0, 8));
		expect(strokes.slice(0, 8)).toEqual(['down', 'miss', 'down', 'up', 'miss', 'up', 'down', 'up']);
		expect(drill.events[0].strum?.[15].beat).toBe(7.5);
	});

	it('strums sixteenths a quarter of a beat apart', () => {
		const drill = buildDrill({ type: 'changes', chords: [{ chord: 'E', bars: 2 }], strum: 'sixteenthsMuted' });
		const strum = drill.events[0].strum ?? [];
		expect(strum).toHaveLength(32);
		expect(strum[4]).toEqual({ beat: 1, stroke: 'muted' });
		expect(strum[31]).toEqual({ beat: 7.75, stroke: 'up' });
	});

	it('strums each bar of a progression from the bar line', () => {
		const drill = buildDrill({ type: 'progression', key: 0, scale: 'major', progression: '1564', strum: 'downDownUp' });
		expect(drill.events[2].strum?.map((step) => step.stroke)).toEqual([
			'down',
			'miss',
			'down',
			'up',
			'down',
			'miss',
			'down',
			'up'
		]);
		expect(drill.events[2].strum?.[0].beat).toBe(8);
		expect(drill.events).toHaveLength(8);
		expect(drill.minGap).toBe(4);
	});

	it('swings the off-beats of a shuffle to the last third of each beat', () => {
		const drill = buildDrill({ type: 'progression', key: 9, scale: 'major', progression: 'blues', strum: 'shuffle' });
		const steps = drill.events[1].strum ?? [];
		expect(steps.map((step) => step.stroke)).toEqual(Array.from({ length: 4 }, () => ['down', 'up']).flat());
		[0, 2 / 3, 1, 5 / 3, 2, 8 / 3, 3, 11 / 3].forEach((offset, i) => expect(steps[i].beat).toBeCloseTo(4 + offset, 9));
	});

	it('leaves a progression without a pattern as it was', () => {
		const settings = { type: 'progression', key: 0, scale: 'major', progression: '1564' } as const;
		const strummed = buildDrill({ ...settings, strum: 'eightStep' });
		const plain = buildDrill(settings);
		expect(plain.events.every((event) => !('strum' in event))).toBe(true);
		expect(strummed.events.map((event) => ({ ...event, strum: undefined }))).toEqual(plain.events);
		expect({ ...strummed, settings: null, events: null }).toEqual({ ...plain, settings: null, events: null });
	});
});

describe('buildDrill: twelve-bar blues', () => {
	const bluesIn = (key: number) =>
		labels(buildDrill({ type: 'progression', key, scale: 'major', progression: 'blues' }));

	it('plays the twelve bars in A once, each a dominant seventh', () => {
		const drill = buildDrill({ type: 'progression', key: 9, scale: 'major', progression: 'blues' });
		expect(bluesIn(9)).toEqual(['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'A7']);
		expect(drill.events.map((event) => event.detail)).toEqual([
			'I7',
			'I7',
			'I7',
			'I7',
			'IV7',
			'IV7',
			'I7',
			'I7',
			'V7',
			'IV7',
			'I7',
			'I7'
		]);
		expect(drill.events.map((event) => event.midi.length)).toEqual(Array.from({ length: 12 }, () => 4));
		expect(drill.totalBeats).toBe(48);
	});

	it('plays the twelve bars in E', () => {
		expect(bluesIn(4)).toEqual(['E7', 'E7', 'E7', 'E7', 'A7', 'A7', 'E7', 'E7', 'B7', 'A7', 'E7', 'E7']);
	});

	it('still plays a four-bar progression twice', () => {
		expect(buildDrill({ type: 'progression', key: 0, scale: 'major', progression: '1451' }).totalBeats).toBe(32);
	});
});

describe('buildDrill: tab', () => {
	/** Two bars climbing the low strings in eighths, then quarters with a rest. */
	const twoBars = buildDrill({
		type: 'tab',
		instrument: 'guitar',
		notes: [
			{ string: 6, fret: 0, length: 0.5, stroke: 'down' },
			{ string: 6, fret: 3, length: 0.5, stroke: 'up' },
			{ string: 5, fret: 0, length: 0.5, stroke: 'down' },
			{ string: 5, fret: 2, length: 0.5, stroke: 'up' },
			{ string: 4, fret: 0, stroke: 'down' },
			{ string: 4, fret: 2, stroke: 'down' },
			{ string: 3, fret: 0 },
			{ rest: 1 },
			{ string: 2, fret: 0 },
			{ string: 1, fret: 0, length: 1 }
		]
	});

	it('plays each note at its time with the pitch of its string and fret', () => {
		expect(labels(twoBars)).toEqual(['E', 'G', 'A', 'B', 'D', 'E', 'G', 'B', 'E']);
		expect(twoBars.events.map((event) => event.midi[0])).toEqual([40, 43, 45, 47, 50, 52, 55, 59, 64]);
		expect(twoBars.events.map((event) => event.beat)).toEqual([0, 0.5, 1, 1.5, 2, 3, 4, 6, 7]);
		expect(twoBars.events.map((event) => event.duration)).toEqual([0.5, 0.5, 0.5, 0.5, 1, 1, 1, 1, 1]);
		expect(twoBars.totalBeats).toBe(8);
		expect(twoBars.minGap).toBe(0.5);
		expect(twoBars.names).toEqual(NOTE_NAMES_SHARP);
	});

	it('keeps the string, fret and stroke on each event, and no stroke where none is written', () => {
		expect(twoBars.events[1]).toEqual({
			beat: 0.5,
			duration: 0.5,
			midi: [43],
			pitchClasses: [7],
			label: 'G',
			tab: { string: 6, fret: 3, stroke: 'up' }
		});
		expect(twoBars.events[6].tab).toEqual({ string: 3, fret: 0 });
	});

	it('strikes the strings a note is written with in the same stroke', () => {
		const octave = buildDrill({
			type: 'tab',
			instrument: 'guitar',
			notes: [{ string: 6, fret: 3, stroke: 'down', with: [{ string: 4, fret: 5 }] }]
		});
		expect(octave.events[0]).toEqual({
			beat: 0,
			duration: 1,
			midi: [43, 55],
			pitchClasses: [7],
			label: 'G',
			tab: { string: 6, fret: 3, stroke: 'down', with: [{ string: 4, fret: 5 }] }
		});
	});

	it('carries the finger that plucks a fingerpicked note', () => {
		const drill = buildDrill({
			type: 'tab',
			instrument: 'guitar',
			notes: [
				{ string: 6, fret: 0, pluck: 'p' },
				{ string: 3, fret: 0, pluck: 'i' }
			]
		});
		expect(drill.events.map((event) => event.tab)).toEqual([
			{ string: 6, fret: 0, pluck: 'p' },
			{ string: 3, fret: 0, pluck: 'i' }
		]);
	});

	it('counts strings from the highest on a ukulele too', () => {
		const drill = buildDrill({
			type: 'tab',
			instrument: 'ukulele',
			notes: [
				{ string: 1, fret: 0 },
				{ string: 4, fret: 0 }
			]
		});
		expect(drill.events.map((event) => event.midi[0])).toEqual([69, 67]);
	});

	it('spells with flats when asked', () => {
		const drill = buildDrill({ type: 'tab', instrument: 'guitar', flats: true, notes: [{ string: 5, fret: 1 }] });
		expect(labels(drill)).toEqual(['B♭']);
	});

	it.each([
		['a fret past the neck', { string: 1, fret: NECK_FRETS.guitar + 1 }, /fret 23/],
		['a fret below the nut', { string: 1, fret: -1 }, /fret -1/],
		['half a fret', { string: 1, fret: 1.5 }, /fret 1.5/],
		['a seventh string', { string: 7, fret: 0 }, /string 7/],
		['string 0', { string: 0, fret: 0 }, /string 0/],
		['a note with no length', { string: 1, fret: 0, length: 0 }, /lasts 0 beats/],
		['a rest with no length', { rest: 0 }, /lasts 0 beats/],
		['a second note off the neck', { string: 6, fret: 3, with: [{ string: 4, fret: 30 }] }, /fret 30/],
		['a second note on string 7', { string: 6, fret: 3, with: [{ string: 7, fret: 0 }] }, /string 7/],
		['one string struck twice', { string: 4, fret: 3, with: [{ string: 4, fret: 5 }] }, /one string twice/],
		['a bend on several strings', { string: 3, fret: 7, bend: 'full', with: [{ string: 5, fret: 5 }] }, /slur or bend/],
		['a stroke and a finger', { string: 3, fret: 0, stroke: 'down', pluck: 'i' }, /stroke and a finger/]
	])('refuses %s', (_, note, message) => {
		expect(() => buildDrill({ type: 'tab', instrument: 'guitar', notes: [{ string: 1, fret: 0 }, note] })).toThrow(
			message
		);
	});
});

describe('buildDrill: tab marks', () => {
	const tab = (notes: TabDrillSettings['notes']) => buildDrill({ type: 'tab', instrument: 'guitar', notes });

	it('marks the note a slur reaches, which is not picked', () => {
		const drill = tab([
			{ string: 2, fret: 5, slur: 'hammer' },
			{ string: 2, fret: 7, slur: 'pull' },
			{ string: 2, fret: 5 }
		]);
		expect(drill.events.map((event) => event.tab)).toEqual([
			{ string: 2, fret: 5, slur: 'hammer' },
			{ string: 2, fret: 7, slur: 'pull', slurredFrom: 'hammer' },
			{ string: 2, fret: 5, slurredFrom: 'pull' }
		]);
	});

	it('labels and grades a bend by the pitch it reaches', () => {
		const drill = tab([
			{ string: 3, fret: 7, bend: 'full', vibrato: true },
			{ string: 2, fret: 8, bend: 'half' }
		]);
		expect(drill.events.map((event) => [event.midi, event.pitchClasses, event.label])).toEqual([
			[[62], [4], 'E'],
			[[67], [8], 'G♯']
		]);
		expect(drill.events[0].tab).toEqual({ string: 3, fret: 7, bend: 'full', bendTo: 64, vibrato: true });
	});

	it('keeps a palm mute on its note', () => {
		expect(tab([{ string: 6, fret: 0, palmMute: true }]).events[0].tab).toEqual({ string: 6, fret: 0, palmMute: true });
	});

	it.each<[string, TabDrillSettings['notes'], RegExp]>([
		['a hammer-on at the end', [{ string: 2, fret: 5, slur: 'hammer' }], /hammer-on with no note after it/],
		[
			'a pull-off into a rest',
			[{ string: 2, fret: 7, slur: 'pull' }, { rest: 1 }, { string: 2, fret: 5 }],
			/pull-off with no note/
		],
		[
			'a slide to another string',
			[
				{ string: 3, fret: 5, slur: 'slide' },
				{ string: 2, fret: 7 }
			],
			/stays on string 3/
		],
		[
			'a hammer-on down the neck',
			[
				{ string: 2, fret: 7, slur: 'hammer' },
				{ string: 2, fret: 5 }
			],
			/from fret 7 to fret 5/
		],
		[
			'a pull-off up the neck',
			[
				{ string: 2, fret: 5, slur: 'pull' },
				{ string: 2, fret: 7 }
			],
			/from fret 5 to fret 7/
		],
		[
			'a slide to the same fret',
			[
				{ string: 2, fret: 5, slur: 'slide' },
				{ string: 2, fret: 5 }
			],
			/from fret 5 to fret 5/
		],
		[
			'a bent hammer-on',
			[
				{ string: 2, fret: 5, slur: 'hammer', bend: 'full' },
				{ string: 2, fret: 7 }
			],
			/both a bend/
		]
	])('refuses %s', (_, notes, message) => {
		expect(() => tab(notes)).toThrow(message);
	});
});

describe('buildDrill: harmonics', () => {
	const tab = (notes: TabDrillSettings['notes']) => buildDrill({ type: 'tab', instrument: 'guitar', notes });

	it('sounds a natural harmonic at its node above the open string, and labels it by that pitch', () => {
		const drill = tab([
			{ string: 1, fret: 12, harmonic: 'natural' },
			{ string: 2, fret: 7, harmonic: 'natural' },
			{ string: 6, fret: 5, harmonic: 'natural' },
			{ string: 3, fret: 4, harmonic: 'natural' }
		]);
		expect(drill.events.map((event) => event.midi[0])).toEqual([76, 78, 64, 83]);
		expect(labels(drill)).toEqual(['E', 'F♯', 'E', 'B']);
		expect(drill.events[0].tab).toEqual({ string: 1, fret: 12, harmonic: 'natural' });
	});

	it('sounds an artificial harmonic above its fretted note, twelve frets up unless it says where it touches', () => {
		const drill = tab([
			{ string: 5, fret: 3, harmonic: 'artificial', pluck: 'p' },
			{ string: 5, fret: 3, harmonic: 'artificial', touch: 10 }
		]);
		expect(drill.events.map((event) => event.midi[0])).toEqual([60, 67]);
		expect(drill.events[0].tab).toEqual({ string: 5, fret: 3, pluck: 'p', harmonic: 'artificial', touch: 15 });
		expect(drill.events[1].tab?.touch).toBe(10);
	});

	it('sounds a pinch harmonic two octaves above its fretted note unless it says where it touches', () => {
		const drill = tab([
			{ string: 3, fret: 7, harmonic: 'pinch', stroke: 'down', vibrato: true },
			{ string: 3, fret: 7, harmonic: 'pinch', touch: 26 }
		]);
		expect(drill.events.map((event) => event.midi[0])).toEqual([86, 81]);
		expect(drill.events[0].tab).toEqual({
			string: 3,
			fret: 7,
			stroke: 'down',
			vibrato: true,
			harmonic: 'pinch',
			touch: 31
		});
	});

	it.each<[string, TabDrillSettings['notes'][number], RegExp]>([
		['a natural harmonic off a node', { string: 1, fret: 6, harmonic: 'natural' }, /where none rings/],
		['a natural harmonic with a touch', { string: 1, fret: 12, harmonic: 'natural', touch: 12 }, /its own fret/],
		['an artificial harmonic off a node', { string: 1, fret: 3, harmonic: 'artificial', touch: 9 }, /no harmonic/],
		['an artificial harmonic off the neck', { string: 1, fret: 15, harmonic: 'artificial' }, /off a neck/],
		['a bent harmonic', { string: 1, fret: 12, harmonic: 'natural', bend: 'full' }, /slur, a bend/],
		[
			'a harmonic with another string',
			{ string: 1, fret: 12, harmonic: 'natural', with: [{ string: 2, fret: 12 }] },
			/slur, a bend or other strings/
		]
	])('refuses %s', (_, note, message) => {
		expect(() => tab([note])).toThrow(message);
	});
});

describe('buildDrill: drop D', () => {
	it('sounds string 6 a whole step lower in a drop D tab', () => {
		const notes = [
			{ string: 6, fret: 0 },
			{ string: 5, fret: 0 }
		];
		const standard = buildDrill({ type: 'tab', instrument: 'guitar', notes });
		const dropped = buildDrill({ type: 'tab', instrument: 'guitar', tuning: 'dropD', notes });
		expect(standard.events.map((event) => event.midi[0])).toEqual([40, 45]);
		expect(dropped.events.map((event) => event.midi[0])).toEqual([38, 45]);
		expect(labels(dropped)).toEqual(['D', 'A']);
	});

	it('plays power chords with the dropped string as the root', () => {
		const drill = buildDrill({ type: 'changes', tuning: 'dropD', chords: [{ chord: 'D5' }, { chord: 'F5' }] });
		expect(drill.events[0].midi).toEqual([38, 45, 50]);
		expect(drill.events[1].midi).toEqual([41, 48, 53]);
	});

	it('refuses a ukulele tab in drop D', () => {
		expect(() =>
			buildDrill({ type: 'tab', instrument: 'ukulele', tuning: 'dropD', notes: [{ string: 1, fret: 0 }] })
		).toThrow(RangeError);
	});
});

describe('drillTuning', () => {
	it('is standard unless the drill names a tuning', () => {
		expect(drillTuning({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1' }).name).toBe('Standard');
		expect(drillTuning({ type: 'rhythm', rhythm: Object.keys(RHYTHMS)[0] as RhythmName }).name).toBe('Standard');
		expect(drillTuning({ type: 'tab', instrument: 'guitar', tuning: 'dropD', notes: [] }).strings[0]).toBe(38);
	});
});

describe('isChordDrill', () => {
	it('is true for drills played a chord at a time', () => {
		expect(isChordDrill({ type: 'changes', chords: [{ chord: 'Em' }] })).toBe(true);
		expect(isChordDrill({ type: 'chords', key: 0, scale: 'major', order: 'up' })).toBe(true);
		expect(isChordDrill({ type: 'tab', instrument: 'guitar', notes: [] })).toBe(false);
		expect(isChordDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1' })).toBe(false);
	});
});

describe('buildDrill: find the note', () => {
	const find = (settings: Omit<FindDrillSettings, 'type'>) => buildDrill({ type: 'find', ...settings });

	it('asks one note a bar and plays it on beat 3, at every place on its string up to fret 12', () => {
		const drill = find({
			find: [
				{ note: 'G', string: 6 },
				{ note: 'E', string: 1 },
				{ note: 'C', string: 5 }
			]
		});
		expect(drill.events.map((event) => event.beat)).toEqual([2, 6, 10]);
		expect(drill.events.map((event) => event.label)).toEqual(['G', 'E', 'C']);
		expect(drill.events.map((event) => event.find?.frets)).toEqual([[3], [0, 12], [3]]);
		expect(drill.events[0]).toMatchObject({ midi: [43], detail: 'On string 6', find: { string: 6 } });
		expect(drill.totalBeats).toBe(12);
	});

	it('leaves out sharps and flats unless asked for them, and spells with flats when one is written', () => {
		const questions = [
			{ note: 'B♭', string: 5 },
			{ note: 'D', string: 4 },
			{ note: 'F#', string: 6 }
		];
		expect(find({ find: questions }).events.map((event) => event.label)).toEqual(['D']);
		const all = find({ find: questions, accidentals: true });
		expect(all.events.map((event) => event.label)).toEqual(['B♭', 'D', 'G♭']);
		expect(all.events.map((event) => event.find?.frets[0])).toEqual([1, 0, 2]);
		expect(all.names).toEqual(NOTE_NAMES_FLAT);
	});

	it('finds an interval from a starting place on the string it names', () => {
		const drill = find({ find: [{ from: { string: 6, fret: 5 }, interval: 7, string: 5 }] });
		expect(drill.events[0]).toMatchObject({
			label: 'E',
			detail: 'Fifth up from A',
			midi: [52],
			find: { string: 5, frets: [7], from: { string: 6, fret: 5 }, interval: 7 }
		});
	});

	it('throws on a string, interval or place off the guitar', () => {
		expect(() => find({ find: [{ note: 'G', string: 7 }] })).toThrow(RangeError);
		expect(() => find({ find: [{ from: { string: 6, fret: 5 }, interval: 13, string: 5 }] })).toThrow(RangeError);
		expect(() => find({ find: [{ from: { string: 1, fret: 0 }, interval: 2, string: 6 }] })).toThrow(/off the neck/);
		expect(() => find({ find: [{ note: 'C♯', string: 5 }] })).toThrow('at least one event');
	});
});

/** Every pair of a left and a right hand event that sound at the same moment. */
const together = (drill: Drill) =>
	drill.events
		.filter((event) => event.hand === 'L')
		.flatMap((left) =>
			drill.events
				.filter((event) => event.hand === 'R')
				.filter((right) => left.beat < right.beat + right.duration && right.beat < left.beat + left.duration)
				.map((right) => [left, right] as const)
		);

/** Throws when the left hand ever reaches the right hand's pitch or above it, so two parts would share a key. */
const expectHandsApart = (drill: Drill) => {
	for (const [left, right] of together(drill)) {
		if (Math.max(...left.midi) >= Math.min(...right.midi)) {
			throw new Error(
				`${JSON.stringify(drill.settings)}: left ${left.midi.join()} meets right ${right.midi.join()} at beat ${right.beat}`
			);
		}
	}
};

describe('buildDrill: left hand', () => {
	const scale = { type: 'scale', key: 0, scale: 'major', pattern: 'upDown1' } as const;

	it('gives every note of a keys drill without a left hand setting to the right hand', () => {
		const drills = [
			buildDrill(scale),
			buildDrill({ type: 'chords', key: 0, scale: 'major', order: 'up' }),
			buildDrill({ type: 'progression', key: 0, scale: 'major', progression: '1564' }),
			buildDrill({ type: 'changes', chords: [{ chord: 'Em' }] })
		];
		for (const drill of drills) {
			expect(drill.events.every((event) => event.hand === 'R')).toBe(true);
			expect(drillHands(drill)).toEqual(['R']);
		}
		expect(buildDrill({ type: 'rhythm', rhythm: 'quarters' }).events[0].hand).toBeUndefined();
	});

	it('plays a scale hands together, the left hand an octave lower note for note', () => {
		const drill = buildDrill({ ...scale, left: 'together' });
		const left = drill.events.filter((event) => event.hand === 'L');
		const right = drill.events.filter((event) => event.hand === 'R');
		expect(right).toEqual(buildDrill(scale).events);
		expect(left.map((event) => event.midi[0])).toEqual(right.map((event) => event.midi[0] - 12));
		expect(left.map((event) => [event.beat, event.label])).toEqual(right.map((event) => [event.beat, event.label]));
		expect(drill.events.slice(0, 2).map((event) => event.hand)).toEqual(['L', 'R']);
		expect(drillHands(drill)).toEqual(['L', 'R']);
		expect(drill).toMatchObject({ minGap: 1, totalBeats: 16 });
	});

	it('gives a whole scale drill to the left hand alone, an octave lower', () => {
		const drill = buildDrill({ ...scale, left: 'alone' });
		expect(drill.events.every((event) => event.hand === 'L')).toBe(true);
		expect(drill.events.map((event) => event.midi[0])).toEqual(
			buildDrill(scale).events.map((event) => event.midi[0] - 12)
		);
		expect(drillHands(drill)).toEqual(['L']);
	});

	it('holds the root of each chord under it for as long as the chord', () => {
		const drill = buildDrill({ type: 'progression', key: 0, scale: 'major', progression: '1564', left: 'roots' });
		const left = drill.events.filter((event) => event.hand === 'L');
		expect(left.map((event) => event.label).slice(0, 4)).toEqual(['C', 'G', 'A', 'F']);
		expect(left[0]).toEqual({ beat: 0, duration: 4, midi: [36], pitchClasses: [0], hand: 'L', label: 'C' });
		expect(left.map((event) => event.beat)).toEqual([0, 4, 8, 12, 16, 20, 24, 28]);
		expect(drill.minGap).toBe(4);
	});

	it('holds the written bass note of a slash chord', () => {
		const drill = buildDrill({ type: 'changes', chords: [{ chord: 'C/E' }, { chord: 'G/B' }], left: 'roots' });
		expect(labels(drill).slice(0, 4)).toEqual(['E', 'C/E', 'B', 'G/B']);
		expect(drill.events[1]).toMatchObject({ bass: 4, pitchClasses: [0, 4, 7] });
		expect(drill.events[0]).toMatchObject({ pitchClasses: [4], hand: 'L' });
		expect(drill.events[0].midi[0]).toBeLessThan(Math.min(...drill.events[1].midi));
	});

	it('spells a flat bass note with a flat', () => {
		const drill = buildDrill({ type: 'changes', chords: [{ chord: 'C/B♭' }], left: 'roots' });
		expect(labels(drill).slice(0, 2)).toEqual(['B♭', 'C/B♭']);
	});

	it('refuses a slash chord whose bass is not a note name', () => {
		expect(() => buildDrill({ type: 'changes', chords: [{ chord: 'C/Em' }] })).toThrow(/Not a note name/);
		expect(() => buildDrill({ type: 'changes', chords: [{ chord: 'C/E/G' }] })).toThrow(/one bass note/);
	});

	it('holds one pedal note under all the chords, below the lowest of them', () => {
		const drill = buildDrill({ type: 'chords', key: 0, scale: 'major', order: 'up', left: { pedal: 'C' } });
		const left = drill.events.filter((event) => event.hand === 'L');
		const lowest = Math.min(...drill.events.filter((event) => event.hand === 'R').flatMap((event) => event.midi));
		expect(left).toHaveLength(1);
		expect(left[0]).toMatchObject({ beat: 0, duration: 32, label: 'C' });
		expect(left[0].midi[0]).toBe(lowest - 1 - ((lowest - 1) % 12));
		expect(drill.events[0]).toBe(left[0]);
		expect(drill.minGap).toBe(4);
	});

	it('spells the pedal as it is written', () => {
		const drill = buildDrill({ type: 'changes', chords: [{ chord: 'E' }], left: { pedal: 'Bb' } });
		expect(drill.events[0].label).toBe('B♭');
	});

	it('refuses a left hand setting the drill type does not take', () => {
		const wrong = { ...scale, left: 'roots' } as unknown as DrillSettings;
		expect(() => buildDrill(wrong)).toThrow(/no left hand setting/);
		expect(() => buildDrill({ type: 'chords', key: 0, scale: 'major', order: 'up', left: { pedal: 'H' } })).toThrow(
			/Not a note name/
		);
	});

	it('never lets the two hands share a pitch, or the left hand reach above the right, at the same moment', () => {
		let checked = 0;
		for (let key = 0; key < 12; key++) {
			/** The key's own note, and the note a half step below it, which sits closest under a chord on the key. */
			const pedals = [key, key + 11].map((pc) => ({ pedal: NOTE_NAMES_SHARP[pc % 12] }));
			for (const name of Object.keys(SCALES) as ScaleName[]) {
				for (const pattern of Object.keys(PATTERNS) as PatternName[]) {
					expectHandsApart(buildDrill({ type: 'scale', key, scale: name, pattern, left: 'together' }));
					checked++;
				}
				for (const left of ['roots', ...pedals] as const) {
					for (const sevenths of [false, true]) {
						for (const voicing of ['root', 'led'] as const) {
							for (const order of ['up', 'circle'] as const) {
								expectHandsApart(buildDrill({ type: 'chords', key, scale: name, order, sevenths, voicing, left }));
							}
							for (const progression of Object.keys(PROGRESSIONS) as ProgressionName[]) {
								expectHandsApart(
									buildDrill({ type: 'progression', key, scale: name, progression, sevenths, voicing, left })
								);
							}
							checked += 2 + Object.keys(PROGRESSIONS).length;
						}
					}
				}
			}
		}
		const changes = [
			[{ chord: 'Em' }, { chord: 'C' }, { chord: 'G' }, { chord: 'D' }],
			[{ chord: 'A', form: 'E' }, { chord: 'C/E' }, { chord: 'G/B' }, { chord: 'F/C' }],
			[{ chord: 'E5' }, { chord: 'B7' }, { chord: 'F♯m/C♯' }]
		] as const;
		const pedals = NOTE_NAMES_SHARP.map((pedal) => ({ pedal }));
		for (const chords of changes) {
			for (const left of ['roots', ...pedals] as const) {
				expectHandsApart(buildDrill({ type: 'changes', chords, left }));
				checked++;
			}
		}
		expect(checked).toBeGreaterThan(1000);
	});

	it('is caught by the check when a left hand note meets the right hand', () => {
		const drill = buildDrill({ ...scale, left: 'together' });
		const clash = { ...drill, events: drill.events.map((event) => ({ ...event, midi: [60] })) };
		expect(() => expectHandsApart(clash)).toThrow(/meets right/);
	});
});
