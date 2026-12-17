import { type AudioEngine } from '@fc/audio';
import { buildDrill } from '@fc/drills';
import { describe, expect, it, vi } from 'vitest';
import { guitarPart } from './guitar';
import { type PlannedSound, planPlayback, startPlayback } from './playback';

const scale = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1' });
const progression = buildDrill({ type: 'progression', key: 0, scale: 'major', progression: '1564', voicing: 'root' });
const rhythm = buildDrill({ type: 'rhythm', rhythm: 'tresillo', foot: 'oneAndThree' });
const of = <K extends PlannedSound['kind']>(sounds: PlannedSound[], kind: K) =>
	sounds.filter((sound): sound is Extract<PlannedSound, { kind: K }> => sound.kind === kind);

describe('planPlayback', () => {
	it('clicks a bar of count-in and nothing else when metronome and guide are off', () => {
		const sounds = planPlayback(scale, { bpm: 60, metronome: false, guide: false });
		expect(sounds).toEqual([
			{ kind: 'click', time: -4, strong: true },
			{ kind: 'click', time: -3, strong: false },
			{ kind: 'click', time: -2, strong: false },
			{ kind: 'click', time: -1, strong: false }
		]);
	});

	it('clicks every beat of the drill when the metronome is on, strong on the first of each bar', () => {
		const clicks = of(planPlayback(scale, { bpm: 60, metronome: true, guide: false }), 'click');
		expect(clicks).toHaveLength(4 + 16);
		expect(clicks.filter((click) => click.strong).map((click) => click.time)).toEqual([-4, 0, 4, 8, 12]);
	});

	it("counts in one bar of the drill's meter and accents the first beat of each later group", () => {
		const six = buildDrill({ type: 'rhythm', rhythm: 'sixEight' });
		const clicks = of(planPlayback(six, { bpm: 60, metronome: true, guide: false }), 'click');
		expect(clicks).toHaveLength(6 + 24);
		expect(clicks.filter((click) => click.strong).map((click) => click.time)).toEqual([-6, 0, 6, 12, 18]);
		expect(clicks.filter((click) => click.accent).map((click) => click.time)).toEqual([-3, 3, 9, 15, 21]);
		const seven = buildDrill({ type: 'rhythm', rhythm: 'sevenEight' });
		const counted = of(planPlayback(seven, { bpm: 60, metronome: false, guide: false }), 'click');
		expect(counted.map((click) => (click.strong ? 'S' : click.accent ? 'A' : '.')).join('')).toBe('S.A.A..');
		const waltz = of(
			planPlayback(buildDrill({ type: 'rhythm', rhythm: 'waltz' }), { bpm: 60, metronome: false, guide: false }),
			'click'
		);
		expect(waltz.map((click) => click.time)).toEqual([-3, -2, -1]);
		expect(waltz.some((click) => click.accent)).toBe(false);
	});

	it.each([40, 72, 120, 168])('spaces the clicks evenly at %i bpm', (bpm) => {
		const times = planPlayback(scale, { bpm, metronome: true, guide: false }).map((sound) => sound.time);
		const gaps = times.slice(1).map((time, i) => time - times[i]);
		for (const gap of gaps) expect(gap).toBeCloseTo(60 / bpm, 10);
		expect(times[0]).toBeCloseTo((-4 * 60) / bpm, 10);
	});

	it('plays each note of a scale as a guide, just short of the next', () => {
		const tones = of(planPlayback(scale, { bpm: 60, metronome: false, guide: true }), 'tone');
		expect(tones).toHaveLength(15);
		expect(tones[1]).toEqual({ kind: 'tone', time: 1, midi: 50, duration: 0.95, voice: 'keys', gain: 0.22 });
	});

	it('never plays a guide note shorter than 0.3 seconds', () => {
		const eighths = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1', noteLength: 0.5 });
		const tones = of(planPlayback(eighths, { bpm: 168, metronome: false, guide: true }), 'tone');
		expect(tones[0].duration).toBe(0.3);
	});

	it('swings the metronome with a shuffle: a quieter click on the last third of each beat, count-in too', () => {
		const shuffle = buildDrill({ type: 'progression', key: 9, scale: 'major', progression: 'blues', strum: 'shuffle' });
		const clicks = of(planPlayback(shuffle, { bpm: 60, metronome: true, guide: false }), 'click');
		const offBeats = clicks.filter((click) => click.offBeat);
		expect(clicks).toHaveLength(2 * (4 + 48));
		expect(offBeats.slice(0, 2).map((click) => click.time)).toEqual([-4 + 2 / 3, -3 + 2 / 3]);
		expect(offBeats.every((click) => !click.strong)).toBe(true);
		expect(
			of(planPlayback(progression, { bpm: 60, metronome: true, guide: false }), 'click').some((c) => c.offBeat)
		).toBe(false);
	});

	it('strums a shuffle on the swung clicks', () => {
		const shuffle = buildDrill({ type: 'progression', key: 9, scale: 'major', progression: 'blues', strum: 'shuffle' });
		const part = guitarPart(shuffle);
		const sounds = planPlayback(shuffle, {
			bpm: 60,
			metronome: true,
			guide: true,
			strings: part.midi,
			strums: part.strokes
		});
		const offBeats = of(sounds, 'click').filter((click) => click.offBeat && click.time >= 0);
		const plucks = of(sounds, 'string').map((sound) => sound.time);
		expect(offBeats).toHaveLength(48);
		for (const click of offBeats) expect(plucks.some((time) => Math.abs(time - click.time) < 1e-9)).toBe(true);
	});

	it('always puts a bass note under each chord of a progression', () => {
		const tones = of(planPlayback(progression, { bpm: 120, metronome: false, guide: false }), 'tone');
		expect(tones).toHaveLength(8);
		expect(tones[1]).toEqual({ kind: 'tone', time: 2, midi: 43, duration: 1, voice: 'bass', gain: 0.3 });
	});

	it('adds the chord notes, quieter than single notes, when the guide is on', () => {
		const tones = of(planPlayback(progression, { bpm: 120, metronome: false, guide: true }), 'tone');
		expect(tones).toHaveLength(8 + 8 * 3);
		expect(tones.filter((tone) => tone.time === 0)).toEqual([
			{ kind: 'tone', time: 0, midi: 36, duration: 1, voice: 'bass', gain: 0.3 },
			{ kind: 'tone', time: 0, midi: 48, duration: 1.9, voice: 'keys', gain: 0.12 },
			{ kind: 'tone', time: 0, midi: 52, duration: 1.9, voice: 'keys', gain: 0.12 },
			{ kind: 'tone', time: 0, midi: 55, duration: 1.9, voice: 'keys', gain: 0.12 }
		]);
	});

	it('plays rhythm hits and the foot as a guide', () => {
		const sounds = planPlayback(rhythm, { bpm: 60, metronome: false, guide: true });
		const pads = of(sounds, 'pad');
		const hits = pads.filter((pad) => pad.sound !== 'foot');
		expect(hits.slice(0, 3).map((hit) => hit.time)).toEqual([0, 0.75, 1.5]);
		expect(hits).toHaveLength(24);
		// The hands alternate, and each has its own sound.
		expect(hits.slice(0, 4).map((hit) => hit.sound)).toEqual(['hit-right', 'hit-left', 'hit-right', 'hit-left']);
		const foot = pads.filter((pad) => pad.sound === 'foot');
		expect(foot.map((pad) => pad.time)).toEqual([0, 2, 4, 6, 8, 10, 12, 14]);
	});

	it('plucks the guitar notes in place of the keys when given strings, strumming a chord down', () => {
		const sounds = planPlayback(progression, {
			bpm: 60,
			metronome: false,
			guide: true,
			strings: progression.events.map(() => [40, 47, 52])
		});
		expect(of(sounds, 'tone').every((tone) => tone.voice === 'bass')).toBe(true);
		const strings = of(sounds, 'string').filter((sound) => sound.time < 1);
		expect(strings.map((sound) => sound.midi)).toEqual([40, 47, 52]);
		expect(strings[1].time).toBeGreaterThan(strings[0].time);
	});

	it('strums a chord on its strokes: down from the lowest string, up across the highest four from the top', () => {
		const sounds = planPlayback(progression, {
			bpm: 60,
			metronome: false,
			guide: true,
			strings: progression.events.map(() => [40, 47, 52, 55, 59, 64]),
			strums: progression.events.map((event) => [
				{ beat: event.beat, stroke: 'down' as const },
				{ beat: event.beat + 0.5, stroke: 'miss' as const },
				{ beat: event.beat + 1.5, stroke: 'up' as const }
			])
		});
		const first = of(sounds, 'string').filter((sound) => sound.time < 4);
		expect(first.map((sound) => sound.midi)).toEqual([40, 47, 52, 55, 59, 64, 64, 59, 55, 52]);
		expect(first[0].duration).toBe(1.5);
		expect(first[6].time).toBe(1.5);
	});

	it('plays a muted strum as a short click of every string, which stops the strum before it', () => {
		const sounds = planPlayback(progression, {
			bpm: 60,
			metronome: false,
			guide: true,
			strings: progression.events.map(() => [40, 47, 52, 55, 59, 64]),
			strums: progression.events.map((event) => [
				{ beat: event.beat, stroke: 'down' as const },
				{ beat: event.beat + 1, stroke: 'muted' as const },
				{ beat: event.beat + 1.25, stroke: 'up' as const }
			])
		});
		const first = of(sounds, 'string').filter((sound) => sound.time < 4);
		expect(first[0]).toMatchObject({ duration: 1, muted: false });
		const clicks = first.filter((sound) => sound.muted);
		expect(clicks.map((sound) => sound.midi)).toEqual([40, 47, 52, 55, 59, 64]);
		expect(clicks[0].time).toBe(1);
		expect(clicks.every((sound) => sound.duration < 0.1)).toBe(true);
		expect(first.at(-1)).toMatchObject({ time: 1.25 + 3 * 0.012, midi: 52, muted: false });
	});

	it('plays tab on a plucked string, carrying slurs and bends without a new pluck', () => {
		const tab = buildDrill({
			type: 'tab',
			instrument: 'guitar',
			notes: [
				{ string: 2, fret: 5, slur: 'hammer' },
				{ string: 2, fret: 7, slur: 'slide' },
				{ string: 2, fret: 9 },
				{ string: 3, fret: 7, bend: 'full', length: 2 },
				{ string: 6, fret: 0, palmMute: true }
			]
		});
		const sounds = planPlayback(tab, { bpm: 60, metronome: false, guide: true });
		expect(of(sounds, 'tone')).toEqual([]);
		const strings = of(sounds, 'string');
		expect(strings).toHaveLength(3);
		expect(strings[0]).toEqual({
			kind: 'string',
			time: 0,
			midi: 64,
			duration: 2.95,
			muted: false,
			level: 1,
			pitches: [
				{ time: 1, midi: 66, glide: 0 },
				{ time: 2, midi: 68, glide: 0.08 }
			]
		});
		// The bend reaches E, the pitch the drill labels and grades, and holds it.
		expect(tab.events[3].label).toBe('E');
		expect(strings[1]).toMatchObject({ time: 3, midi: 62, pitches: [{ time: 3.15, midi: 64, glide: 0.15 }] });
		expect(strings[2]).toMatchObject({ time: 5, midi: 40, muted: true, pitches: [] });
	});

	it('plucks a harmonic as a harmonic, at the pitch it rings', () => {
		const tab = buildDrill({
			type: 'tab',
			instrument: 'guitar',
			notes: [
				{ string: 1, fret: 7, harmonic: 'natural' },
				{ string: 5, fret: 3, harmonic: 'artificial' },
				{ string: 1, fret: 7 }
			]
		});
		const strings = of(planPlayback(tab, { bpm: 60, metronome: false, guide: true }), 'string');
		expect(strings.map((sound) => [sound.midi, sound.harmonic])).toEqual([
			[83, true],
			[60, true],
			[71, undefined]
		]);
	});

	it('returns sounds in time order', () => {
		const times = planPlayback(progression, { bpm: 90, metronome: true, guide: true }).map((sound) => sound.time);
		expect([...times].sort((a, b) => a - b)).toEqual(times);
	});

	it('supports a shorter count-in', () => {
		const sounds = planPlayback(scale, { bpm: 60, metronome: false, guide: false, countIn: 2 });
		expect(sounds.map((sound) => sound.time)).toEqual([-2, -1]);
	});
});

describe('startPlayback', () => {
	const fakeEngine = (unlocks = true, loaded = false) => {
		let now = 10;
		const bus = { node: {} as GainNode, stop: vi.fn() };
		const unlock = vi.fn(() => unlocks);
		const tone = vi.fn<AudioEngine['tone']>();
		const click = vi.fn<AudioEngine['click']>();
		const sound = vi.fn<AudioEngine['sound']>(() => loaded);
		const engine: AudioEngine = {
			context: null,
			ready: true,
			unlock,
			now: () => now,
			latency: () => 0.02,
			bus: () => bus,
			loadSamples: () => Promise.resolve(),
			loadSounds: () => Promise.resolve(),
			sound,
			hasSample: () => false,
			tone,
			click,
			hit: vi.fn(),
			dispose: vi.fn()
		};
		return { engine, bus, unlock, tone, click, advance: (seconds: number) => (now += seconds) };
	};

	it('returns null when there is no audio', () => {
		const { engine } = fakeEngine(false);
		expect(startPlayback(engine, scale, { bpm: 60, metronome: true, guide: false })).toBeNull();
	});

	it('unlocks audio and schedules every sound after a short lead-in and the count-in', () => {
		const { engine, bus, unlock, tone, click } = fakeEngine();
		const playback = startPlayback(engine, scale, { bpm: 60, metronome: true, guide: true })!;
		expect(unlock).toHaveBeenCalled();
		expect(playback.startTime).toBeCloseTo(10 + 0.12 + 4);
		expect(click).toHaveBeenCalledTimes(20);
		const firstClick = click.mock.calls[0][0];
		expect(firstClick?.time).toBeCloseTo(10.12);
		expect(firstClick).toMatchObject({ strong: true, bus });
		expect(tone).toHaveBeenCalledTimes(15);
		const [midi, firstTone] = tone.mock.calls[0];
		expect(midi).toBe(48);
		expect(firstTone?.time).toBeCloseTo(14.12);
		expect(firstTone).toMatchObject({ duration: 0.95, voice: 'keys', gain: 0.22, bus });
	});

	it('follows the audio clock through the count-in, the drill and the end', () => {
		const { engine, advance } = fakeEngine();
		const playback = startPlayback(engine, scale, { bpm: 60, metronome: true, guide: false })!;
		expect(playback.position()).toEqual({ phase: 'count-in', count: 1 });
		advance(0.12 + 2.5);
		expect(playback.position()).toEqual({ phase: 'count-in', count: 3 });
		advance(1.5 + 5.5);
		expect(playback.beat()).toBeCloseTo(5.5);
		expect(playback.position()).toMatchObject({ phase: 'playing', bar: 1, beatInBar: 1 });
		advance(11);
		expect(playback.position()).toEqual({ phase: 'done' });
	});

	it('converts key press times to milliseconds from the first beat, allowing for output latency', () => {
		const { engine } = fakeEngine();
		vi.spyOn(performance, 'now').mockReturnValue(5000);
		const playback = startPlayback(engine, scale, { bpm: 60, metronome: true, guide: false })!;
		const firstBeat = 5000 + (0.12 + 4 + 0.02) * 1000;
		expect(playback.toDrillTime(firstBeat)).toBeCloseTo(0);
		expect(playback.toDrillTime(firstBeat + 1030)).toBeCloseTo(1030);
		vi.restoreAllMocks();
	});

	it('silences the take when stopped', () => {
		const { engine, bus } = fakeEngine();
		startPlayback(engine, scale, { bpm: 60, metronome: true, guide: false })!.stop();
		expect(bus.stop).toHaveBeenCalled();
	});
});

describe('one hand practiced alone', () => {
	const together = buildDrill({ type: 'scale', key: 0, scale: 'major', pattern: 'upDown1', left: 'together' });
	const tones = (hands?: ('L' | 'R')[]) =>
		of(planPlayback(together, { bpm: 60, metronome: false, guide: true, guideHands: hands }), 'tone').map(
			(tone) => tone.midi
		);

	it("plays only the other hand's notes", () => {
		const left = together.events.filter((event) => event.hand === 'L').flatMap((event) => event.midi);
		const right = together.events.filter((event) => event.hand !== 'L').flatMap((event) => event.midi);
		expect(tones(['L']).sort()).toEqual([...left].sort());
		expect(tones(['R']).sort()).toEqual([...right].sort());
		expect(tones()).toHaveLength(left.length + right.length);
	});
});
