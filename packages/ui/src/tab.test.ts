import { describe, expect, it } from 'vitest';
import { NOTE_NAMES_FLAT, TUNINGS } from '@fc/theory';
import {
	describeTab,
	MIN_SLOT_WIDTH,
	playingOrder,
	slurTarget,
	stringNames,
	type TabBar,
	tabMidi,
	tabNoteName,
	tabView
} from './tab';

const DROP_D = { name: 'Drop D', strings: [38, 45, 50, 55, 59, 64] };

describe('stringNames', () => {
	it('names the highest string first, as tab draws it on top', () => {
		expect(stringNames()).toEqual(['E', 'B', 'G', 'D', 'A', 'E']);
	});

	it('follows the tuning', () => {
		expect(stringNames(DROP_D).at(-1)).toBe('D');
		expect(stringNames(TUNINGS.ukulele)).toEqual(['A', 'E', 'C', 'G']);
	});
});

describe('tabNoteName', () => {
	it('counts frets up from the open string', () => {
		expect(tabNoteName({ string: 5, fret: 6 })).toBe('D♯');
		expect(tabNoteName({ string: 5, fret: 6 }, TUNINGS.guitar, NOTE_NAMES_FLAT)).toBe('E♭');
		expect(tabNoteName({ string: 1, fret: 12 })).toBe('E');
		expect(tabNoteName({ string: 6, fret: 0 }, DROP_D)).toBe('D');
	});
});

describe('playingOrder', () => {
	it('sorts by slot, then from the highest string down among notes that sound together', () => {
		const bar: TabBar = [
			{ string: 3, fret: 2, at: 4 },
			{ string: 6, fret: 0, at: 0 },
			{ string: 1, fret: 0, at: 0 }
		];
		expect(playingOrder(bar)).toEqual([2, 1, 0]);
	});
});

describe('describeTab', () => {
	const bars: TabBar[] = [
		[
			{ string: 6, fret: 5, at: 0, stroke: 'down' },
			{ string: 5, fret: 6, at: 1, stroke: 'up' }
		],
		[{ string: 1, fret: 0, at: 0 }],
		[]
	];

	it('reads each note in order, bar by bar', () => {
		expect(describeTab(bars)).toBe(
			'Bar 1: String 6, fret 5, A, downstroke. String 5, fret 6, D sharp, upstroke. ' +
				'Bar 2: String 1, open, E. Bar 3: rest.'
		);
	});

	it('names the finger that plucks a fingerpicked note, with its letter', () => {
		const picked: TabBar[] = [
			[
				{ string: 6, fret: 0, at: 0, pluck: 'p' },
				{ string: 3, fret: 0, at: 1, pluck: 'i' },
				{ string: 2, fret: 0, at: 2, pluck: 'm' },
				{ string: 1, fret: 0, at: 3, pluck: 'a' }
			]
		];
		expect(describeTab(picked, { names: false })).toBe(
			'Bar 1: String 6, open, thumb, p. String 3, open, index finger, i. String 2, open, middle finger, m. ' +
				'String 1, open, ring finger, a.'
		);
	});

	it('leaves the names out when the strip does not show them, and says which note is current', () => {
		expect(describeTab(bars.slice(0, 1), { names: false, current: { bar: 0, note: 1 } })).toBe(
			'Bar 1: String 6, fret 5, downstroke. String 5, fret 6, upstroke, current note.'
		);
	});
});

describe('technique marks', () => {
	const bars: TabBar[] = [
		[
			{ string: 2, fret: 5, at: 0, slur: 'hammer' },
			{ string: 2, fret: 7, at: 2, slur: 'pull' },
			{ string: 1, fret: 0, at: 3 },
			{ string: 2, fret: 5, at: 4 },
			{ string: 3, fret: 5, at: 6, slur: 'slide' }
		],
		[
			{ string: 3, fret: 7, at: 0, bend: 'full', vibrato: true },
			{ string: 6, fret: 0, at: 4, palmMute: true, stroke: 'down' },
			{ string: 2, fret: 8, at: 6, bend: 'half', slur: 'hammer' }
		]
	];

	it('finds the next note on the same string, in the bar or the next one', () => {
		expect(slurTarget(bars, { bar: 0, note: 0 })).toEqual({ bar: 0, note: 1 });
		expect(slurTarget(bars, { bar: 0, note: 1 })).toEqual({ bar: 0, note: 3 });
		expect(slurTarget(bars, { bar: 0, note: 4 })).toEqual({ bar: 1, note: 0 });
		expect(slurTarget(bars, { bar: 1, note: 2 })).toBeUndefined();
		expect(slurTarget(bars, { bar: 0, note: 2 })).toBeUndefined();
	});

	it('reads each mark in words, with the fret a slur leads to', () => {
		expect(describeTab(bars, { names: false })).toBe(
			'Bar 1: String 2, fret 5, hammer-on to fret 7. String 2, fret 7, pull-off to fret 5. String 1, open. ' +
				'String 2, fret 5. String 3, fret 5, slide to fret 7. ' +
				'Bar 2: String 3, fret 7, bend a whole step to E, vibrato. String 6, open, downstroke, palm mute. ' +
				'String 2, fret 8, bend a half step to G sharp, hammer-on.'
		);
	});

	it('spells the note a bend reaches as the strip spells its names', () => {
		expect(describeTab([[{ string: 2, fret: 9, at: 0, bend: 'full' }]], { names: NOTE_NAMES_FLAT })).toBe(
			'Bar 1: String 2, fret 9, A flat, bend a whole step to B flat.'
		);
	});
});

describe('tabView', () => {
	const bar = 8 * MIN_SLOT_WIDTH;

	it('shows every bar when they all fit', () => {
		expect(tabView(bar * 4, 4, 8)).toEqual({ first: 0, count: 4 });
	});

	it('shows one bar on a phone, the one being played', () => {
		expect(tabView(326, 4, 8, 2)).toEqual({ first: 2, count: 1 });
	});

	it('pages through bars that do not all fit, keeping the last page full', () => {
		expect(tabView(bar * 2, 5, 8, 1)).toEqual({ first: 0, count: 2 });
		expect(tabView(bar * 2, 5, 8, 2)).toEqual({ first: 2, count: 2 });
		expect(tabView(bar * 2, 5, 8, 4)).toEqual({ first: 3, count: 2 });
	});

	it('still shows one bar when even that does not fit', () => {
		expect(tabView(100, 3, 16)).toEqual({ first: 0, count: 1 });
		expect(tabView(100, 0, 8)).toEqual({ first: 0, count: 1 });
	});
});

describe('harmonics in tab', () => {
	it('names a harmonic by the note it sounds', () => {
		expect(tabNoteName({ string: 3, fret: 7, harmonic: 'natural' })).toBe('D');
		expect(tabNoteName({ string: 6, fret: 4, harmonic: 'natural' })).toBe('G♯');
		expect(tabNoteName({ string: 5, fret: 3, harmonic: 'artificial' })).toBe('C');
		expect(tabNoteName({ string: 5, fret: 3, harmonic: 'artificial', touch: 10 })).toBe('G');
		expect(tabNoteName({ string: 3, fret: 7, harmonic: 'pinch' })).toBe('D');
		expect(tabNoteName({ string: 3, fret: 7, harmonic: 'pinch', touch: 26 })).toBe('A');
	});

	it('says where a natural harmonic is touched and what it sounds, even without note names', () => {
		const bars: TabBar[] = [
			[
				{ string: 3, fret: 12, at: 0, harmonic: 'natural' },
				{ string: 1, fret: 4, at: 2, harmonic: 'natural' }
			]
		];
		expect(describeTab(bars, { names: false })).toBe(
			'Bar 1: String 3, harmonic at fret 12, sounds G. String 1, harmonic just behind fret 4, sounds G sharp.'
		);
	});

	it('names the fretted note and the touched fret of an artificial harmonic', () => {
		const bars: TabBar[] = [[{ string: 4, fret: 5, at: 0, harmonic: 'artificial', touch: 17 }]];
		expect(describeTab(bars, { names: false })).toBe(
			'Bar 1: String 4, artificial harmonic, fret 5, G, touch fret 17, sounds G.'
		);
	});

	it('names the fretted note of a pinch harmonic and what it sounds, two octaves up unless it says where', () => {
		const bars: TabBar[] = [[{ string: 3, fret: 7, at: 0, harmonic: 'pinch' }]];
		expect(describeTab(bars, { names: false })).toBe('Bar 1: String 3, pinch harmonic, fret 7, D, sounds D.');
		expect(tabMidi(bars[0][0])).toBe(86);
	});
});
