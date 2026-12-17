import { harmonicNode, harmonicPosition, type NoteNames, pitchClass } from '@fc/theory';

/**
 * One place on the neck. `string` counts in the tuning's order, from 0: on a guitar 0 is low E, the string
 * nearest the player's face. `fret` 0 is the open string.
 */
export type FretPlace = { readonly string: number; readonly fret: number };

/**
 * What a dot on the fretboard means. Each role is drawn with its own shape or fill, so none is told by color
 * alone: `next` is filled with a ring, `root` is a square, `tone` is filled, `added` is a triangle, `scale` is an
 * outline and `quiet` is faded. `added` marks the notes one scale adds to another, such as the two notes the natural
 * minor adds to the minor pentatonic.
 */
export type FretRole = 'next' | 'root' | 'tone' | 'added' | 'scale' | 'quiet';

/** A dot to draw at a place, with the text written inside it, such as a note name, a finger or a degree. */
export type FretDot = FretPlace & { readonly role: FretRole; readonly label?: string };

/**
 * A harmonic: the string touched over a node without pressing it, drawn as a diamond on the fret wire. A natural
 * harmonic touches the open string at fret `touch`. An artificial harmonic frets the string at `fretted` and touches it
 * higher, such as fret 5 and fret 17. `label` is written inside, such as the note it sounds.
 */
export type FretHarmonic = {
	readonly string: number;
	readonly touch: number;
	readonly fretted?: number;
	readonly label?: string;
	/** The harmonic to play next: filled instead of outlined. */
	readonly next?: boolean;
};

/** The frets a fretboard draws, both included. A board with `from` 0 draws the open strings and the nut. */
export type FretRange = { readonly from: number; readonly to: number };

/**
 * A bracket under the board from fret `from` to fret `to`, both included, named by `label`, such as a chord form.
 * Two brackets that meet at a fret are drawn on alternate rows, so the fret they share stays visible.
 */
export type FretSpan = FretRange & { readonly label: string };

/** The order roles are listed in a description, and the words used for each. */
export const ROLE_NAMES: Readonly<Record<FretRole, string>> = {
	next: 'Next note',
	root: 'Root',
	tone: 'Chord note',
	added: 'Added note',
	scale: 'In the scale',
	quiet: 'Faded'
};

/**
 * The token each role fills its dot with and the token its label is written in. A `scale` dot is an outline on
 * the background, so its label sits on `bg`.
 */
export const ROLE_COLORS: Readonly<Record<FretRole, { readonly fill: string; readonly ink: string }>> = {
	next: { fill: 'blue', ink: 'bg' },
	root: { fill: 'purple', ink: 'bg' },
	tone: { fill: 'blue-light', ink: 'on-light' },
	added: { fill: 'blue-light', ink: 'on-light' },
	scale: { fill: 'bg', ink: 'fg' },
	quiet: { fill: 'raised', ink: 'muted' }
};

/** Frets with one inlay dot. */
const SINGLE_MARKERS = new Set([3, 5, 7, 9, 15, 17, 19, 21]);
/** Frets with two inlay dots, at each octave. */
const DOUBLE_MARKERS = new Set([12, 24]);

/** How many inlay dots sit under a fret: 0, 1 or 2. */
export const markerCount = (fret: number): 0 | 1 | 2 =>
	DOUBLE_MARKERS.has(fret) ? 2 : SINGLE_MARKERS.has(fret) ? 1 : 0;

/** The pitch class at a place. */
export const placePitchClass = (strings: readonly number[], { string, fret }: FretPlace): number =>
	pitchClass(strings[string] + fret);

/** Whether a place is on the board. */
export const onBoard = (strings: readonly number[], range: FretRange, { string, fret }: FretPlace): boolean =>
	Number.isInteger(string) &&
	Number.isInteger(fret) &&
	string >= 0 &&
	string < strings.length &&
	fret >= range.from &&
	fret <= range.to;

/** A place kept on the board, for when the board shrinks under the cursor. */
export const clampPlace = (strings: readonly number[], range: FretRange, { string, fret }: FretPlace): FretPlace => ({
	string: Math.min(strings.length - 1, Math.max(0, Math.round(string))),
	fret: Math.min(range.to, Math.max(range.from, Math.round(fret)))
});

/**
 * Where a key moves the cursor, or null when the key does not move it. Up is a higher string, as drawn. Right
 * goes up the neck, and left toward the nut; on a left-handed board, which is drawn mirrored, the two swap.
 * Home and End go to the first and last fret on the board. The cursor stops at the edges.
 */
export const moveCursor = (
	strings: readonly number[],
	range: FretRange,
	cursor: FretPlace,
	key: string,
	leftHanded = false
): FretPlace | null => {
	const up = leftHanded ? -1 : 1;
	const { string, fret } = cursor;
	const moved = {
		ArrowUp: { string: string + 1, fret },
		ArrowDown: { string: string - 1, fret },
		ArrowRight: { string, fret: fret + up },
		ArrowLeft: { string, fret: fret - up },
		Home: { string, fret: range.from },
		End: { string, fret: range.to }
	}[key];
	return moved ? clampPlace(strings, range, moved) : null;
};

/**
 * The number a player calls a string: 1 is the highest string, drawn on top. On a guitar string 1 is high E and
 * string 6 low E.
 */
export const stringNumber = (strings: readonly number[], string: number): number => strings.length - string;

const fretWords = (fret: number) => (fret === 0 ? 'open' : `fret ${fret}`);

/**
 * What a screen reader hears for a place, with the dot's role and label when it has one.
 *
 * @example spokenPlace(TUNINGS.guitar.strings, { string: 3, fret: 5 }, NOTE_NAMES_SHARP) // 'String 3, fret 5, C'
 */
export const spokenPlace = (
	strings: readonly number[],
	place: FretPlace,
	names: NoteNames,
	dot?: Pick<FretDot, 'role' | 'label'>
): string => {
	const note = names[placePitchClass(strings, place)];
	const parts = [`String ${stringNumber(strings, place.string)}`, fretWords(place.fret), note].filter(Boolean);
	if (dot) parts.push(ROLE_NAMES[dot.role].toLowerCase());
	if (dot?.label && dot.label !== note) parts.push(`marked ${dot.label}`);
	return parts.join(', ');
};

/**
 * Whether a harmonic is on the board and rings: its touch is a node above its fretted note, and the fret it is named
 * by is drawn.
 */
export const harmonicOnBoard = (strings: readonly number[], range: FretRange, harmonic: FretHarmonic): boolean =>
	harmonicNode(harmonic.touch - (harmonic.fretted ?? 0)) !== undefined &&
	harmonic.touch >= Math.max(range.from, 1) &&
	onBoard(strings, range, { string: harmonic.string, fret: harmonic.touch });

/** The fret wire a harmonic's diamond sits on, in frets from the nut. A fraction sits just behind a wire. */
export const harmonicWire = ({ touch, fretted }: FretHarmonic): number => harmonicPosition(touch, fretted);

/**
 * What a harmonic sounds and where it is touched, in words. An artificial harmonic names its fretted note first.
 *
 * @example harmonicWords(TUNINGS.guitar.strings, { string: 5, touch: 7 }, NOTE_NAMES_SHARP) // 'harmonic at fret 7, sounds B'
 */
export const harmonicWords = (strings: readonly number[], harmonic: FretHarmonic, names: NoteNames): string => {
	const { string, touch, fretted = 0 } = harmonic;
	const node = harmonicNode(touch - fretted);
	const behind = node?.behind === true;
	const parts = fretted
		? [
				'artificial harmonic',
				`fret ${fretted} ${names[placePitchClass(strings, { string, fret: fretted })]}`,
				`touch ${behind ? 'just behind ' : ''}fret ${touch}`
			]
		: [`harmonic ${behind ? 'just behind' : 'at'} fret ${touch}`];
	if (node) parts.push(`sounds ${names[pitchClass(strings[string] + fretted + node.above)]}`);
	if (harmonic.next) parts.push('next note');
	return parts.join(', ');
};

/**
 * A text description of every dot, for readers who cannot see the board: the frets drawn, then each role in turn
 * with its places from string 1 down.
 *
 * @example
 * describeBoard(TUNINGS.guitar.strings, { from: 0, to: 5 }, [{ string: 1, fret: 3, role: 'root' }], NOTE_NAMES_SHARP)
 * // 'Frets 0 to 5. Root: string 5, fret 3, C.'
 */
export const describeBoard = (
	strings: readonly number[],
	range: FretRange,
	dots: readonly FretDot[],
	names: NoteNames,
	harmonics: readonly FretHarmonic[] = [],
	spans: readonly FretSpan[] = []
): string => {
	const shown = dots.filter((dot) => onBoard(strings, range, dot));
	const ringing = harmonics
		.filter((harmonic) => harmonicOnBoard(strings, range, harmonic))
		.sort((a, b) => b.string - a.string || a.touch - b.touch);
	const frets = range.from === range.to ? `Fret ${range.from}.` : `Frets ${range.from} to ${range.to}.`;
	if (shown.length === 0 && ringing.length === 0) return `${frets} No notes marked.`;
	const roles = (Object.keys(ROLE_NAMES) as FretRole[]).flatMap((role) => {
		const places = shown.filter((dot) => dot.role === role).sort((a, b) => b.string - a.string || a.fret - b.fret);
		if (places.length === 0) return [];
		const byString = new Map<number, FretDot[]>();
		for (const dot of places) byString.set(dot.string, [...(byString.get(dot.string) ?? []), dot]);
		const said = [...byString].map(([string, onString]) => {
			const frets = onString.map((dot) => {
				const note = names[placePitchClass(strings, dot)];
				const label = dot.label && dot.label !== note ? ` marked ${dot.label}` : '';
				return [fretWords(dot.fret), note].filter(Boolean).join(' ') + label;
			});
			return `string ${stringNumber(strings, string)}, ${listWords(frets)}`;
		});
		return [`${ROLE_NAMES[role]}: ${said.join('; ')}.`];
	});
	const touched = ringing.map(
		(harmonic) => `string ${stringNumber(strings, harmonic.string)}, ${harmonicWords(strings, harmonic, names)}`
	);
	const harmonicList = touched.length ? [`Harmonics: ${touched.join('; ')}.`] : [];
	const bracketed = spans.map((span) => `${span.label}, ${spanWords(span)}`);
	const spanList = bracketed.length ? [`Brackets: ${bracketed.join('; ')}.`] : [];
	return [frets, ...roles, ...harmonicList, ...spanList].join(' ');
};

const spanWords = ({ from, to }: FretRange) => (from === to ? `fret ${from}` : `frets ${from} to ${to}`);

/** Words joined as a reader says a list: "a", "a and b", "a, b and c". */
const listWords = (words: readonly string[]): string =>
	words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
