import { harmonicNode, NOTE_NAMES_SHARP, type NoteNames, pitchClass, type Tuning, TUNINGS } from '@fc/theory';
import { spokenNote } from './lattice';

/** Which way the pick moves: down toward the floor or up toward the player's face. */
export type Stroke = 'down' | 'up';

/** The picking-hand finger that plucks a note: `p` the thumb, `i` the index, `m` the middle and `a` the ring finger. */
export type PluckFinger = 'p' | 'i' | 'm' | 'a';

/** A mark joining a note to the next one on its string, which sounds without a new pick stroke. */
export type TabSlur = 'hammer' | 'pull' | 'slide';

/** How far a bend raises a note: a half step or a whole step. */
export type TabBend = 'half' | 'full';

/** One note in tab. */
export type TabNote = {
	/** The string, numbered as guitarists do: 1 is the highest string, drawn on top. */
	string: number;
	/** 0 is the open string. */
	fret: number;
	/** The slot in the bar the note starts on, from 0. Notes on the same slot sound together. */
	at: number;
	stroke?: Stroke;
	/** The finger that plucks it, written as its letter where a stroke mark would go. */
	pluck?: PluckFinger;
	/** Joins the note to the next one on the same string: an arc with "h" or "p", or a slanted line for a slide. */
	slur?: TabSlur;
	/** An arrow up from the note, with "½" or "full". */
	bend?: TabBend;
	/** A wavy line over the note. */
	vibrato?: boolean;
	/** "P.M." over the note, and a dashed line on to the last of the palm-muted notes after it. */
	palmMute?: boolean;
	/**
	 * Played as a harmonic, drawn as a diamond around the fret number. A natural harmonic touches the open string over
	 * the wire of `fret`. An artificial one frets `fret` and touches the string at `touch`, written above it. A pinch
	 * harmonic frets `fret`, and "P.H." above it says the picking thumb catches the string.
	 */
	harmonic?: 'natural' | 'artificial' | 'pinch';
	/**
	 * Where an artificial or pinch harmonic touches the string. An artificial one defaults to 12 frets above `fret`, an
	 * octave up, and a pinch to 24 frets above, two octaves up.
	 */
	touch?: number;
};

/** The notes of one bar. */
export type TabBar = readonly TabNote[];

/** Where a note sits: its bar and its index in that bar's notes. */
export type TabPosition = { bar: number; note: number };

/** The bars a strip draws at its width: `count` bars from bar `first`, both counted from 0. */
export type TabView = { first: number; count: number };

/** The narrowest a slot is drawn, so a two-digit fret number still fits between its neighbors. */
export const MIN_SLOT_WIDTH = 22;

/** The MIDI note of an open string, by its guitar number. */
export const openNote = (tuning: Tuning, string: number): number => tuning.strings[tuning.strings.length - string];

/** Where a harmonic touches the string, and the fret pressed under it: 0 for a natural harmonic. */
export const harmonicTouch = (
	note: Pick<TabNote, 'fret' | 'harmonic' | 'touch'>
): { touch: number; fretted: number } => {
	if (note.harmonic === 'artificial') return { touch: note.touch ?? note.fret + 12, fretted: note.fret };
	if (note.harmonic === 'pinch') return { touch: note.touch ?? note.fret + 24, fretted: note.fret };
	return { touch: note.fret, fretted: 0 };
};

type Sounded = Pick<TabNote, 'string' | 'fret' | 'harmonic' | 'touch'>;

/** The MIDI note a tab note sounds. A harmonic sounds above the fret, or at it when no harmonic rings there. */
export const tabMidi = (note: Sounded, tuning: Tuning = TUNINGS.guitar): number => {
	if (!note.harmonic) return openNote(tuning, note.string) + note.fret;
	const { touch, fretted } = harmonicTouch(note);
	return openNote(tuning, note.string) + fretted + (harmonicNode(touch - fretted)?.above ?? 0);
};

/** The name of the note a tab note sounds, such as "A♯". For a harmonic, that is the harmonic's pitch. */
export const tabNoteName = (
	note: Sounded,
	tuning: Tuning = TUNINGS.guitar,
	names: NoteNames = NOTE_NAMES_SHARP
): string => names[pitchClass(tabMidi(note, tuning))];

/**
 * How a note is played, in words, such as "fret 5" or "artificial harmonic, fret 5, C, touch fret 17". Names come
 * with `names`, except that a harmonic always says what it sounds and an artificial or pinch one its fretted note.
 */
const playedWords = (note: TabNote, tuning: Tuning, names: NoteNames | false): string[] => {
	const spelling = names || NOTE_NAMES_SHARP;
	const name = (midi: number) => spokenNote(spelling[pitchClass(midi)]);
	if (!note.harmonic) {
		const parts = [note.fret === 0 ? 'open' : `fret ${note.fret}`];
		if (names) parts.push(name(tabMidi(note, tuning)));
		return parts;
	}
	const { touch, fretted } = harmonicTouch(note);
	const node = harmonicNode(touch - fretted);
	const behind = node?.behind ? 'just behind ' : '';
	const sounds = `sounds ${name(tabMidi(note, tuning))}`;
	if (note.harmonic === 'natural') return [`harmonic ${behind || 'at '}fret ${touch}`, sounds];
	const held = `fret ${fretted}, ${name(openNote(tuning, note.string) + fretted)}`;
	if (note.harmonic === 'pinch') return ['pinch harmonic', held, sounds];
	return ['artificial harmonic', held, `touch ${behind}fret ${touch}`, sounds];
};

/** The name of each open string, highest string first, as tab labels its lines. */
export const stringNames = (tuning: Tuning = TUNINGS.guitar, names: NoteNames = NOTE_NAMES_SHARP): string[] =>
	tuning.strings.map((_, i) => names[pitchClass(openNote(tuning, i + 1))]);

/** The indices of a bar's notes in the order they sound, highest string first among notes that sound together. */
export const playingOrder = (bar: TabBar): number[] =>
	bar.map((_, index) => index).sort((a, b) => bar[a].at - bar[b].at || bar[a].string - bar[b].string);

/** Semitones each bend raises a note. */
const BEND_SEMITONES: Readonly<Record<TabBend, number>> = { half: 1, full: 2 };

/** Each picking-hand finger in words, with the letter tab writes for it. */
export const PLUCK_WORDS: Readonly<Record<PluckFinger, string>> = {
	p: 'thumb, p',
	i: 'index finger, i',
	m: 'middle finger, m',
	a: 'ring finger, a'
};

const SLUR_WORDS: Readonly<Record<TabSlur, string>> = { hammer: 'hammer-on', pull: 'pull-off', slide: 'slide' };
const BEND_WORDS: Readonly<Record<TabBend, string>> = { half: 'a half step', full: 'a whole step' };

/** The note a slur leads to: the next one on the same string, in this bar or at the start of the next. */
export const slurTarget = (bars: readonly TabBar[], { bar, note }: TabPosition): TabPosition | undefined => {
	const from = bars[bar]?.[note];
	if (!from?.slur) return undefined;
	const first = (notes: TabBar, after: number) => {
		let found = -1;
		for (const [index, other] of notes.entries()) {
			if (other.string !== from.string || other.at <= after) continue;
			if (found === -1 || other.at < notes[found].at) found = index;
		}
		return found;
	};
	const inBar = first(bars[bar], from.at);
	if (inBar !== -1) return { bar, note: inBar };
	const next = bars[bar + 1] ? first(bars[bar + 1], -1) : -1;
	return next === -1 ? undefined : { bar: bar + 1, note: next };
};

/** The technique marks on a note in words, such as "palm mute" or "bend a whole step to E". */
const markWords = (bars: readonly TabBar[], position: TabPosition, tuning: Tuning, names: NoteNames): string[] => {
	const note = bars[position.bar][position.note];
	const words: string[] = [];
	if (note.palmMute) words.push('palm mute');
	if (note.bend) {
		const target = openNote(tuning, note.string) + note.fret + BEND_SEMITONES[note.bend];
		words.push(`bend ${BEND_WORDS[note.bend]} to ${spokenNote(names[pitchClass(target)])}`);
	}
	if (note.vibrato) words.push('vibrato');
	if (note.slur) {
		const target = slurTarget(bars, position);
		const fret = target && bars[target.bar][target.note].fret;
		words.push(fret === undefined ? SLUR_WORDS[note.slur] : `${SLUR_WORDS[note.slur]} to fret ${fret}`);
	}
	return words;
};

type DescribeOptions = { tuning?: Tuning; names?: NoteNames | false; current?: TabPosition };

/**
 * Read a strip as text, one bar at a time and each note in the order it sounds, such as
 * "Bar 1: String 5, fret 6, A sharp, upstroke." A fingerpicked note names its finger, such as "thumb, p". Technique marks follow, such as "hammer-on to fret 7". A bend always
 * names the note it reaches, even when the strip shows no names.
 */
export const describeTab = (
	bars: readonly TabBar[],
	{ tuning = TUNINGS.guitar, names = NOTE_NAMES_SHARP, current }: DescribeOptions = {}
): string =>
	bars
		.map((bar, b) => {
			if (bar.length === 0) return `Bar ${b + 1}: rest.`;
			const notes = playingOrder(bar).map((index) => {
				const note = bar[index];
				const parts = [`String ${note.string}`, ...playedWords(note, tuning, names)];
				if (note.stroke) parts.push(`${note.stroke}stroke`);
				if (note.pluck) parts.push(PLUCK_WORDS[note.pluck]);
				parts.push(...markWords(bars, { bar: b, note: index }, tuning, names || NOTE_NAMES_SHARP));
				if (current?.bar === b && current.note === index) parts.push('current note');
				return parts.join(', ');
			});
			return `Bar ${b + 1}: ${notes.join('. ')}.`;
		})
		.join(' ');

/**
 * The bars that fit in `width` pixels, `slots` to a bar, with the current bar among them. A strip steps through
 * whole pages of bars, so the bars on screen only change when the current note leaves them.
 */
export const tabView = (width: number, barCount: number, slots: number, currentBar = 0): TabView => {
	const fit = Math.floor(width / (slots * MIN_SLOT_WIDTH));
	const count = Math.max(1, Math.min(barCount, fit));
	const page = Math.floor(Math.max(0, Math.min(currentBar, barCount - 1)) / count) * count;
	return { first: Math.max(0, Math.min(page, barCount - count)), count };
};
