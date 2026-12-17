import {
	type AudioEngine,
	type Bus,
	type GuitarPitch,
	playGuitar,
	secondsPerBeat,
	STRUM_SPREAD,
	transportPosition,
	type TransportPosition,
	type Voice
} from '@fc/audio';
import { type Drill, groupStarts, type Hand, isSwung, type StrumStep, SWING } from '@fc/drills';
import type { PadSound } from './samples';

export type PlaybackOptions = {
	bpm: number;
	/** Click on every beat of the drill. The count-in always clicks. */
	metronome: boolean;
	/** Play the notes, chords or hits of the drill as a guide. */
	guide: boolean;
	/**
	 * The hands the guide plays, in a drill with two hands. Defaults to both. With one hand practiced alone, the
	 * guide plays the other hand only.
	 */
	guideHands?: readonly Hand[];
	/** Beats counted before the drill starts. Defaults to one bar of the drill's meter. */
	countIn?: number;
	/**
	 * The notes each event sounds on a guitar, from `guitarPart`. When given, the guide plucks them on the guitar
	 * voice in place of the event's own notes on the keys.
	 */
	strings?: readonly (readonly number[])[];
	/** The strokes that strum each chord in `strings`, from `guitarPart`. A chord with none is strummed down once. */
	strums?: readonly (readonly StrumStep[])[];
	/**
	 * When beat 0 lands, on the audio clock in seconds, for a take that follows on from the one before with no gap.
	 * Defaults to just after now and the count-in.
	 */
	startTime?: number;
};

/** One sound of a take, timed in seconds from the first beat of the drill. Count-in sounds have negative times. */
export type PlannedSound =
	| { kind: 'click'; time: number; strong: boolean; accent?: boolean; offBeat?: boolean }
	| { kind: 'tone'; time: number; midi: number; duration: number; voice: Voice; gain: number }
	| { kind: 'pad'; time: number; sound: PadSound }
	/** One pluck of a string, and the pitches it moves to after it without a new pluck. */
	| {
			kind: 'string';
			time: number;
			midi: number;
			duration: number;
			muted: boolean;
			/** Touched at a node, so it rings as a harmonic at `midi`. */
			harmonic?: boolean;
			pitches: GuitarPitch[];
			/** From 0 to 1. Each string of a strummed chord is quieter than a single note. */
			level: number;
	  };

/** Progressions get a bass note under each chord, an octave or two below the keys. */
const BASS_BASE = 36;
/** Until its recording has loaded, the foot in rhythm drills is a low thump on this note. */
const FOOT_NOTE = 38;
/** Guide notes stop just short of the next one, but never last less than this many seconds. */
const SHORTEST_GUIDE = 0.3;
/** Level of a plucked guide note, and of each string of a plucked chord. */
const STRING_LEVEL = { single: 0.9, chord: 0.6 };
/** An upstroke catches only the highest strings. */
const UP_STRINGS = 4;
/** Seconds a muted strum sounds before it is damped: a click, not a note. */
const MUTED_CLICK = 0.04;
/** How long after "now" the count-in starts, so the first click is not cut off. */
const LEAD_IN = 0.12;
/** Seconds a slide takes to reach its fret, at most. */
const SLIDE_GLIDE = 0.08;
/** Seconds a bend takes to reach its pitch, at most. */
const BEND_GLIDE = 0.15;

/**
 * Everything that should sound for one take of a drill, in time order.
 *
 * - The count-in clicks, and the drill clicks too when the metronome is on. The first beat of a bar is stronger, and
 *   the first beat of each later group in the bar, such as beat 4 in 6/8, is accented. When the strum pattern swings, a quieter click falls on each swung off-beat, where the guide's upstrokes land.
 * - A progression always gets a bass note on each root, for two beats.
 * - With the guide on, notes and chords are played, and rhythm drills play a pad sound for each hand and the foot.
 * - Tab drills are played on a plucked string. A hammer-on, pull-off or slide moves the string it came from to the
 *   next note without a new pluck, a bend glides up to its pitch, a palm-muted note stops short, and a harmonic rings
 *   pure at the pitch it sounds.
 * - Given `strings`, the guide plucks the other drills' notes and chords on the guitar voice instead of the keys.
 *   Given `strums` too, each chord is strummed on its strokes: a downstroke from the lowest string, an upstroke
 *   across the highest four from the top, and a muted strum as a short click of every string. Each strum rings
 *   until the next one, which a muted strum stops.
 */
export const planPlayback = (drill: Drill, options: PlaybackOptions): PlannedSound[] => {
	const { metronome, guide, countIn = drill.beatsPerBar } = options;
	const beat = secondsPerBeat(options.bpm);
	const sounds: PlannedSound[] = [];
	const swing = 'strum' in drill.settings && isSwung(drill.settings);
	const perBar = drill.beatsPerBar;
	const accents = groupStarts(drill.groups).slice(1);

	for (let b = -countIn; b < drill.totalBeats; b++) {
		const beatInBar = ((b % perBar) + perBar) % perBar;
		if (b < 0 || metronome) {
			const accent = accents.includes(beatInBar);
			sounds.push({ kind: 'click', time: b * beat, strong: beatInBar === 0, ...(accent ? { accent } : {}) });
			if (swing) sounds.push({ kind: 'click', time: (b + SWING) * beat, strong: false, offBeat: true });
		}
		if (b >= 0 && guide && drill.foot.includes(beatInBar)) {
			sounds.push({ kind: 'pad', time: b * beat, sound: 'foot' });
		}
	}

	const single = drill.settings.type === 'scale';
	let ringing: Extract<PlannedSound, { kind: 'string' }> | undefined;
	let previousTime = 0;
	for (const [index, event] of drill.events.entries()) {
		const time = event.beat * beat;
		if (event.tab) {
			if (!guide) continue;
			const { slurredFrom, bendTo, palmMute = false, harmonic } = event.tab;
			const end = time + Math.max(event.duration * beat * 0.95, SHORTEST_GUIDE);
			if (slurredFrom && ringing) {
				const glide = slurredFrom === 'slide' ? Math.min(SLIDE_GLIDE, (time - previousTime) / 2) : 0;
				ringing.pitches.push({ time, midi: event.midi[0], glide });
				ringing.duration = end - ringing.time;
			} else {
				ringing = {
					kind: 'string',
					time,
					midi: event.midi[0],
					duration: end - time,
					muted: palmMute,
					...(harmonic ? { harmonic: true } : {}),
					pitches: [],
					level: 1
				};
				sounds.push(ringing);
			}
			if (bendTo !== undefined) {
				const glide = Math.min(BEND_GLIDE, (end - time) * 0.4);
				ringing.pitches.push({ time: time + glide, midi: bendTo, glide });
			}
			previousTime = time;
			continue;
		}
		if (drill.settings.type === 'progression' && event.chord) {
			sounds.push({
				kind: 'tone',
				time,
				midi: BASS_BASE + event.chord.root,
				duration: 2 * beat,
				voice: 'bass',
				gain: 0.3
			});
		}
		if (!guide || (options.guideHands && !options.guideHands.includes(event.hand ?? 'R'))) continue;
		if (event.hit) sounds.push({ kind: 'pad', time, sound: event.hit.hand === 'L' ? 'hit-left' : 'hit-right' });
		const duration = Math.max(event.duration * beat * 0.95, SHORTEST_GUIDE);
		const strings = options.strings?.[index];
		if (strings) {
			const level = strings.length > 1 ? STRING_LEVEL.chord : STRING_LEVEL.single;
			const strokes = (options.strums?.[index] ?? []).filter((step) => step.stroke !== 'miss');
			const strums = strokes.length ? strokes : [{ beat: event.beat, stroke: 'down' as const }];
			const end = time + duration;
			for (const [i, strum] of strums.entries()) {
				const at = strum.beat * beat;
				const until = i + 1 < strums.length ? strums[i + 1].beat * beat : end;
				const hit = strum.stroke === 'up' ? strings.slice(-UP_STRINGS).reverse() : strings;
				const muted = strum.stroke === 'muted';
				for (const [string, midi] of hit.entries()) {
					sounds.push({
						kind: 'string',
						time: at + string * STRUM_SPREAD,
						midi,
						duration: muted ? MUTED_CLICK : Math.max(until - at, SHORTEST_GUIDE),
						muted,
						pitches: [],
						level
					});
				}
			}
			continue;
		}
		for (const midi of event.midi)
			sounds.push({ kind: 'tone', time, midi, duration, voice: 'keys', gain: single ? 0.22 : 0.12 });
	}

	return sounds.sort((a, b) => a.time - b.time);
};

/**
 * Play a pad sound: the recording if it has loaded, otherwise a synth stand-in, so a drill never waits on a file.
 * The left hand is a snare, the right a tom and the foot a kick drum.
 */
export const playPad = (engine: AudioEngine, sound: PadSound, options: { time?: number; bus?: Bus } = {}): void => {
	if (engine.sound(sound, options)) return;
	if (sound === 'foot') engine.tone(FOOT_NOTE, { ...options, duration: 0.14, voice: 'bass', gain: 0.5 });
	else engine.hit(options);
};

/** A take that is playing. */
export type Playback = {
	/** When beat 0 lands, on the audio clock in seconds. */
	readonly startTime: number;
	/** The beat reached so far, with fractions. Negative during the count-in. */
	beat(): number;
	/** Count-in number, or bar, beat and step, or done. */
	position(): TransportPosition;
	/**
	 * Turn the `performance.now()` time of a key press into milliseconds from the first beat, ready for grading.
	 * It allows for the delay between scheduling a sound and hearing it.
	 */
	toDrillTime(performanceTime: number): number;
	/** Fade out and drop every sound still to come. */
	stop(): void;
};

/**
 * Schedule a whole take on the audio clock and return a handle to follow it.
 *
 * Call it from a click, tap or key press: it unlocks audio, which browsers only allow from a gesture.
 * Returns `null` when the browser has no Web Audio.
 *
 * Everything is scheduled up front on the audio clock, so the click stays steady when the page is busy or the tab
 * is in the background. The display should poll `position()` rather than count frames.
 */
export const startPlayback = (engine: AudioEngine, drill: Drill, options: PlaybackOptions): Playback | null => {
	if (!engine.unlock()) return null;
	const countIn = options.countIn ?? drill.beatsPerBar;
	const beat = secondsPerBeat(options.bpm);
	const startTime = options.startTime ?? engine.now() + LEAD_IN + countIn * beat;
	const bus = engine.bus();

	for (const sound of planPlayback(drill, options)) {
		const time = startTime + sound.time;
		if (sound.kind === 'click')
			engine.click({ time, strong: sound.strong, accent: sound.accent, offBeat: sound.offBeat, bus });
		else if (sound.kind === 'pad') playPad(engine, sound.sound, { time, bus });
		else if (sound.kind === 'string') {
			const { midi, duration, muted, harmonic, level } = sound;
			const pitches = sound.pitches.map((pitch) => ({ ...pitch, time: startTime + pitch.time }));
			playGuitar(bus.node, midi, { time, duration, muted, harmonic, pitches, level });
		} else engine.tone(sound.midi, { time, duration: sound.duration, voice: sound.voice, gain: sound.gain, bus });
	}

	const startedAt = performance.now() + (startTime - engine.now() + engine.latency()) * 1000;
	const currentBeat = () => (engine.now() - startTime) / beat;
	return {
		startTime,
		beat: currentBeat,
		position: () =>
			transportPosition(currentBeat(), { totalBeats: drill.totalBeats, countIn, beatsPerBar: drill.beatsPerBar }),
		toDrillTime: (performanceTime) => performanceTime - startedAt,
		stop: () => bus.stop()
	};
};
