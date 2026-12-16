import { buildDrill, drillTuning, type TabNote } from '@fc/drills';
import { pitchClass, TUNINGS } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import {
	boardDots,
	boardHarmonics,
	boardRange,
	chordPass,
	guitarChordShape,
	guitarPart,
	guitarTab,
	handText,
	openStrings,
	positionName,
	retuneText,
	strumBar,
	strumName
} from './guitar';

/** Frets 5 to 8 on string 6 picked down and up, then on string 5 with no strokes, in eighth notes. */
const spider = buildDrill({
	type: 'tab',
	instrument: 'guitar',
	notes: [
		...[5, 6, 7, 8].map((fret, i): TabNote => ({ string: 6, fret, length: 0.5, stroke: i % 2 ? 'up' : 'down' })),
		...[5, 6, 7, 8].map((fret): TabNote => ({ string: 5, fret, length: 0.5 }))
	]
});
const pentatonic = buildDrill({ type: 'scale', key: 9, scale: 'minorPentatonic', pattern: 'upDown1' });
const changes = buildDrill({ type: 'changes', chords: [{ chord: 'Em' }, { chord: 'C' }] });
const noLabel = { label: () => undefined };
/** A natural harmonic, an artificial one fretted at 3 and touched at 15, and a pinch, in one bar. */
const harmonics = buildDrill({
	type: 'tab',
	instrument: 'guitar',
	notes: [
		{ string: 1, fret: 12, harmonic: 'natural' },
		{ string: 5, fret: 3, harmonic: 'artificial', pluck: 'p' },
		{ string: 3, fret: 7, harmonic: 'pinch', stroke: 'down' }
	]
});

describe('guitarPart', () => {
	it('plays a tab drill where it is written, one finger to a fret', () => {
		const part = guitarPart(spider);
		expect(part.places[0]).toEqual([{ string: 6, fret: 5, finger: 1, stroke: 'down' }]);
		expect(part.places[7]).toEqual([{ string: 5, fret: 8, finger: 4 }]);
		expect(part.midi.slice(0, 2)).toEqual([[45], [46]]);
		expect(part.lowest).toBe(5);
		expect(part.highest).toBe(8);
	});

	it('plays a scale drill in the lowest position that holds it, with that position’s fingers', () => {
		const part = guitarPart(pentatonic);
		expect(part.position?.lowest).toBe(5);
		expect(part.places.every((notes) => notes.length === 1)).toBe(true);
		expect(part.midi.map(([midi]) => pitchClass(midi))).toEqual(pentatonic.events.map((e) => pitchClass(e.midi[0])));
		expect(part.places[0][0]).toMatchObject({ string: 6, fret: 5, finger: 1 });
		for (const [place] of part.places) expect(place.fret).toBeGreaterThanOrEqual(5);
	});

	it('plays the strings a tab note is written with at the same time, and writes them in one slot', () => {
		const octaves = buildDrill({
			type: 'tab',
			instrument: 'guitar',
			notes: [{ string: 6, fret: 3, stroke: 'down', with: [{ string: 4, fret: 5 }] }]
		});
		const part = guitarPart(octaves);
		expect(part.places[0]).toEqual([
			{ string: 6, fret: 3, finger: 1, stroke: 'down' },
			{ string: 4, fret: 5, finger: 3 }
		]);
		expect(part.midi[0]).toEqual([43, 55]);
		expect(guitarTab(octaves, part).bars[0]).toEqual([
			{ string: 6, fret: 3, at: 0, stroke: 'down' },
			{ string: 4, fret: 5, at: 0 }
		]);
	});

	it('holds a chord in the form its change names', () => {
		const barres = buildDrill({ type: 'changes', chords: [{ chord: 'A', form: 'E' }, { chord: 'A' }] });
		const part = guitarPart(barres);
		expect(part.shapes[0]?.barre).toEqual({ fret: 5, from: 0, to: 5 });
		expect(part.places[0].map((place) => place.fret)).toEqual([5, 7, 7, 6, 5, 5]);
		expect(part.places[1].map((place) => place.fret)).toEqual([0, 2, 2, 2, 0]);
	});

	it('plays each chord of a chord drill in its usual shape', () => {
		const part = guitarPart(changes);
		expect(part.places[0].map((place) => place.fret)).toEqual([0, 2, 2, 0, 0, 0]);
		expect(part.midi[0]).toEqual([40, 47, 52, 55, 59, 64]);
		expect(part.places[1]).toHaveLength(5);
	});
});

describe('drop D', () => {
	const riff = buildDrill({
		type: 'tab',
		instrument: 'guitar',
		tuning: 'dropD',
		notes: [
			{ string: 6, fret: 0 },
			{ string: 6, fret: 5 }
		]
	});
	const power = buildDrill({ type: 'changes', tuning: 'dropD', chords: [{ chord: 'E5' }] });

	it('sounds string 6 a whole step lower than the same tab in standard tuning', () => {
		const part = guitarPart(riff, drillTuning(riff.settings));
		expect(part.midi.map(([midi]) => midi)).toEqual([38, 43]);
		expect(boardDots(riff, part, 0, { label: () => 'x', tuning: TUNINGS.dropD })).toContainEqual({
			string: 0,
			fret: 0,
			role: 'next',
			label: 'x'
		});
	});

	it('plays a power chord with one finger across strings 6, 5 and 4', () => {
		const part = guitarPart(power, drillTuning(power.settings));
		expect(part.places[0]).toEqual([
			{ string: 6, fret: 2, finger: 1 },
			{ string: 5, fret: 2, finger: 1 },
			{ string: 4, fret: 2, finger: 1 }
		]);
		expect(part.midi[0]).toEqual([40, 47, 52]);
	});

	it('says how to retune, and nothing in standard tuning', () => {
		expect(retuneText(TUNINGS.dropD)).toBe('Tune string 6 down a whole step, from E to D');
		expect(retuneText(TUNINGS.guitar)).toBe('');
		expect(openStrings(TUNINGS.dropD)).toBe('D A D G B E');
		expect(openStrings(TUNINGS.guitar)).toBe('E A D G B E');
	});
});

describe('guitarTab', () => {
	it('writes eighth notes eight to a bar, with the strokes marked', () => {
		const tab = guitarTab(spider, guitarPart(spider));
		expect(tab.slots).toBe(8);
		expect(tab.bars).toHaveLength(1);
		expect(tab.bars[0].map((note) => note.at)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
		expect(tab.bars[0][1]).toEqual({ string: 6, fret: 6, at: 1, stroke: 'up' });
		expect(tab.positions[3]).toEqual({ bar: 0, note: 3 });
	});

	it('writes the technique marks of a tab drill', () => {
		const drill = buildDrill({
			type: 'tab',
			instrument: 'guitar',
			notes: [
				{ string: 3, fret: 5, length: 0.5, stroke: 'down', slur: 'hammer' },
				{ string: 3, fret: 7, length: 0.5 },
				{ string: 3, fret: 7, bend: 'full', vibrato: true },
				{ string: 6, fret: 0, palmMute: true }
			]
		});
		expect(guitarTab(drill, guitarPart(drill)).bars[0]).toEqual([
			{ string: 3, fret: 5, at: 0, stroke: 'down', slur: 'hammer' },
			{ string: 3, fret: 7, at: 1 },
			{ string: 3, fret: 7, at: 2, bend: 'full', vibrato: true },
			{ string: 6, fret: 0, at: 4, palmMute: true }
		]);
	});

	it('writes harmonics in tab, with where an artificial one is touched', () => {
		const drill = buildDrill({
			type: 'tab',
			instrument: 'guitar',
			notes: [
				{ string: 1, fret: 12, harmonic: 'natural' },
				{ string: 5, fret: 3, harmonic: 'artificial', pluck: 'p' },
				{ string: 3, fret: 7, harmonic: 'pinch', stroke: 'down' }
			]
		});
		const part = guitarPart(drill);
		expect(part.midi).toEqual([[76], [60], [86]]);
		expect(guitarTab(drill, part).bars[0]).toEqual([
			{ string: 1, fret: 12, at: 0, harmonic: 'natural' },
			{ string: 5, fret: 3, at: 2, pluck: 'p', harmonic: 'artificial', touch: 15 },
			{ string: 3, fret: 7, at: 4, stroke: 'down', harmonic: 'pinch', touch: 31 }
		]);
	});

	it('leaves the strokes out when they are switched off', () => {
		const tab = guitarTab(spider, guitarPart(spider), { strokes: false });
		expect(tab.bars[0].some((note) => note.stroke)).toBe(false);
	});

	it('splits bars into sixteenths when a note starts between two eighths, and keeps rests as gaps', () => {
		const drill = buildDrill({
			type: 'tab',
			instrument: 'guitar',
			notes: [
				{ string: 1, fret: 0, length: 0.25 },
				{ string: 1, fret: 2, length: 0.75 },
				{ rest: 3 },
				{ string: 2, fret: 1 }
			]
		});
		const tab = guitarTab(drill, guitarPart(drill));
		expect(tab.slots).toBe(16);
		expect(tab.bars.map((bar) => bar.map((note) => note.at))).toEqual([[0, 1], [0]]);
		expect(tab.positions[2]).toEqual({ bar: 1, note: 0 });
	});
});

describe('boardRange', () => {
	it('draws from the nut to fret 12, or the frets around the hand on a narrow screen', () => {
		const part = guitarPart(spider);
		expect(boardRange(part, false)).toEqual({ from: 0, to: 12 });
		expect(boardRange(part, true)).toEqual({ from: 3, to: 9 });
	});
});

describe('boardDots', () => {
	it('shows a scale drill’s whole position, with the roots and the next note', () => {
		const part = guitarPart(pentatonic);
		const dots = boardDots(pentatonic, part, 1, noLabel);
		expect(dots).toHaveLength(part.position?.places.length ?? 0);
		expect(dots.filter((dot) => dot.role === 'next')).toEqual([{ string: 0, fret: 8, role: 'next' }]);
		expect(dots.filter((dot) => dot.role === 'root').map((dot) => dot.fret)).toEqual([5, 7, 5]);
	});

	it('fades the rest of the bar of a tab drill and labels dots when asked', () => {
		const dots = boardDots(spider, guitarPart(spider), 1, { label: (midi) => String(midi) });
		expect(dots).toHaveLength(8);
		expect(dots.find((dot) => dot.role === 'next')).toEqual({ string: 0, fret: 6, role: 'next', label: '46' });
	});
});

describe('boardHarmonics', () => {
	it('draws a natural harmonic and the touch of an artificial one as diamonds, and a fretted note as a dot', () => {
		const part = guitarPart(harmonics);
		expect(boardHarmonics(harmonics, part, 0, { label: (midi) => String(midi) })).toEqual([
			{ string: 5, touch: 12, label: '76', next: true },
			{ string: 1, touch: 15, fretted: 3, label: '60' }
		]);
		expect(boardDots(harmonics, part, 2, noLabel)).toEqual([
			{ string: 1, fret: 3, role: 'quiet' },
			{ string: 3, fret: 7, role: 'next' }
		]);
		expect(boardRange(part, false)).toEqual({ from: 0, to: 16 });
	});
});

describe('words', () => {
	it('names the position and what the hand does', () => {
		const part = guitarPart(spider);
		expect(positionName(part)).toBe('Fifth position');
		expect(handText(part, 1)).toBe('Finger 2, upstroke');
		expect(handText(guitarPart(changes), 0)).toBe('');
	});

	it('writes the finger that plucks a fingerpicked note in the tab and in what the hand does', () => {
		const picked = buildDrill({
			type: 'tab',
			instrument: 'guitar',
			notes: [
				{ string: 6, fret: 0, length: 0.5, pluck: 'p' },
				{ string: 3, fret: 0, length: 0.5, pluck: 'i' }
			]
		});
		const part = guitarPart(picked);
		expect(guitarTab(picked, part, { strokes: false }).bars[0]).toEqual([
			{ string: 6, fret: 0, at: 0, pluck: 'p' },
			{ string: 3, fret: 0, at: 1, pluck: 'i' }
		]);
		expect(handText(part, 0)).toBe('Open string, thumb, p');
		expect(handText(part, 1)).toBe('Open string, index finger, i');
	});

	it('says where a harmonic is touched', () => {
		const part = guitarPart(harmonics);
		expect(handText(part, 0)).toBe('Touch over fret 12');
		expect(handText(part, 1)).toBe('Finger 1, touch over fret 15, thumb, p');
		expect(handText(part, 2)).toBe('Fret 7, pinch, downstroke');
	});
});

describe('guitarChordShape', () => {
	it('takes the open shape when a chord has one', () => {
		expect(guitarChordShape(0, '').frets).toEqual([null, 3, 2, 0, 1, 0]);
		expect(guitarChordShape(7, '').frets).toEqual([3, 2, 0, 0, 0, 3]);
	});

	it('takes the lowest movable shape when a chord has no open one', () => {
		const bFlat = guitarChordShape(10, '');
		expect(bFlat.frets).toEqual([null, 1, 3, 3, 3, 1]);
		expect(bFlat.barre).toEqual({ fret: 1, from: 1, to: 5 });
	});
});

describe('chord drills on guitar', () => {
	const strummed = buildDrill({
		type: 'changes',
		chords: [{ chord: 'Bb', bars: 2 }, { chord: 'G' }],
		strum: 'downDownUp'
	});
	const progression = buildDrill({ type: 'progression', key: 0, scale: 'major', progression: '1564' });

	it('holds each chord in its diagram shape and sounds that shape', () => {
		const part = guitarPart(strummed);
		expect(part.shapes[0]?.frets).toEqual([null, 1, 3, 3, 3, 1]);
		expect(part.places[0].map((place) => place.fret)).toEqual([1, 3, 3, 3, 1]);
		expect(part.midi[0]).toEqual([46, 53, 58, 62, 65]);
	});

	it('strums to the drill’s pattern, or down on each beat without one', () => {
		expect(guitarPart(strummed).strokes[0]).toHaveLength(16);
		const plain = guitarPart(changes).strokes[0];
		expect(plain).toEqual([0, 1, 2, 3].map((beat) => ({ beat, stroke: 'down' })));
		expect(guitarPart(spider).strokes.every((steps) => steps.length === 0)).toBe(true);
	});

	it('shows the diagrams of one time through the chords', () => {
		expect(chordPass(progression, 0)).toEqual([0, 1, 2, 3]);
		expect(chordPass(progression, 6)).toEqual([4, 5, 6, 7]);
		expect(chordPass(strummed, 3)).toEqual([2, 3]);
		const once = buildDrill({ type: 'chords', key: 0, scale: 'major', order: 'up' });
		expect(chordPass(once, 3)).toHaveLength(once.events.length);
	});

	it('gives the bar of strokes being played and the step reached', () => {
		const part = guitarPart(strummed);
		const stopped = strumBar(strummed, part, 0, null);
		expect(stopped).toEqual({ strokes: ['down', 'miss', 'down', 'up', 'down', 'miss', 'down', 'up'], step: undefined });
		expect(strumBar(strummed, part, 0, 5.6).step).toBe(3);
		expect(strumBar(changes, guitarPart(changes), 0, 0.2).strokes).toEqual([
			'down',
			'miss',
			'down',
			'miss',
			'down',
			'miss',
			'down',
			'miss'
		]);
		expect(strumBar(spider, guitarPart(spider), 0, 0).strokes).toEqual([]);
	});

	it('gives a bar of sixteen steps for a sixteenth-note pattern', () => {
		const sixteenths = buildDrill({ type: 'changes', chords: [{ chord: 'E' }], strum: 'sixteenthsMuted' });
		const bar = strumBar(sixteenths, guitarPart(sixteenths), 0, 1.3);
		expect(bar.strokes).toHaveLength(16);
		expect(bar.strokes[4]).toBe('muted');
		expect(bar.step).toBe(5);
	});

	it('shows the twelve bars of the blues as one pass, and follows a shuffle by its swung steps', () => {
		const blues = buildDrill({ type: 'progression', key: 4, scale: 'major', progression: 'blues', strum: 'shuffle' });
		expect(chordPass(blues, 9)).toEqual([...Array(12).keys()]);
		const part = guitarPart(blues);
		expect(strumBar(blues, part, 1, null).strokes).toEqual(Array.from({ length: 4 }, () => ['down', 'up']).flat());
		expect(strumBar(blues, part, 1, 4.6).step).toBe(0);
		expect(strumBar(blues, part, 1, 4.7).step).toBe(1);
		expect(strumName(blues)).toBe('Shuffle');
	});

	it('names the strum pattern', () => {
		expect(strumName(strummed)).toBe('Down, down up');
		expect(strumName(changes)).toBe('Down on the beat');
	});
});
