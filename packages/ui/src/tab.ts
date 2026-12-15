import { NOTE_NAMES_SHARP, type NoteNames, pitchClass, type Tuning, TUNINGS } from '@fc/theory';
import { spokenNote } from './lattice';

/** Which way the pick moves: down toward the floor or up toward the player's face. */
export type Stroke = 'down' | 'up';

/** One note in tab. */
export type TabNote = {
	/** The string, numbered as guitarists do: 1 is the highest string, drawn on top. */
	string: number;
	/** 0 is the open string. */
	fret: number;
	/** The slot in the bar the note starts on, from 0. Notes on the same slot sound together. */
	at: number;
	stroke?: Stroke;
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

/** The name of the note a fret plays, such as "A♯". */
export const tabNoteName = (
	note: Pick<TabNote, 'string' | 'fret'>,
	tuning: Tuning = TUNINGS.guitar,
	names: NoteNames = NOTE_NAMES_SHARP
): string => names[pitchClass(openNote(tuning, note.string) + note.fret)];

/** The name of each open string, highest string first, as tab labels its lines. */
export const stringNames = (tuning: Tuning = TUNINGS.guitar, names: NoteNames = NOTE_NAMES_SHARP): string[] =>
	tuning.strings.map((_, i) => names[pitchClass(openNote(tuning, i + 1))]);

/** The indices of a bar's notes in the order they sound, highest string first among notes that sound together. */
export const playingOrder = (bar: TabBar): number[] =>
	bar.map((_, index) => index).sort((a, b) => bar[a].at - bar[b].at || bar[a].string - bar[b].string);

type DescribeOptions = { tuning?: Tuning; names?: NoteNames | false; current?: TabPosition };

/**
 * Read a strip as text, one bar at a time and each note in the order it sounds, such as
 * "Bar 1: String 5, fret 6, A sharp, upstroke."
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
				const parts = [`String ${note.string}`, note.fret === 0 ? 'open' : `fret ${note.fret}`];
				if (names) parts.push(spokenNote(tabNoteName(note, tuning, names)));
				if (note.stroke) parts.push(`${note.stroke}stroke`);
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
