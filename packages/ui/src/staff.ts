import { NOTE_NAMES_SHARP, type NoteNames, type Tuning, TUNINGS } from '@fc/theory';
import { spokenNote } from './lattice';
import { type TabBar, type TabNote, type TabPosition, tabMidi } from './tab';

/** A written note length. A bar of 4/4 holds one whole note. */
export type NoteValue = { name: 'whole' | 'half' | 'quarter' | 'eighth' | 'sixteenth'; dotted: boolean };

/** The sign written before a notehead. A natural cancels a sharp or flat written earlier in the bar. */
export type Accidental = '♯' | '♭' | '♮';

/** One notehead on the staff. */
export type StaffNote = {
	/** The note's index in its tab bar, so the staff can mark the same note as the tab. */
	index: number;
	/** The note as written, such as "A♯". */
	name: string;
	/** The written octave in scientific pitch, where middle C is C4. */
	octave: number;
	/** Lines and spaces counted up from C0: one step for each letter. The bottom line, E4, is step 30. */
	step: number;
	/** Shown only where the bar needs it. */
	accidental?: Accidental;
};

/** A note, notes that sound together, or a rest (no notes). */
export type StaffEvent = {
	/** The slot it starts on. */
	at: number;
	value: NoteValue;
	notes: StaffNote[];
};

/** The bottom line of the treble staff, E4, as a step. */
export const BOTTOM_LINE = 2 + 7 * 4;
/** The middle line, B4. Notes on it or above take a stem down. */
export const MIDDLE_LINE = BOTTOM_LINE + 4;

const LETTERS = 'CDEFGAB';

/** Note lengths from the longest, in thirty-seconds of a bar. */
const VALUES: readonly [number, NoteValue][] = [
	[32, { name: 'whole', dotted: false }],
	[24, { name: 'half', dotted: true }],
	[16, { name: 'half', dotted: false }],
	[12, { name: 'quarter', dotted: true }],
	[8, { name: 'quarter', dotted: false }],
	[6, { name: 'eighth', dotted: true }],
	[4, { name: 'eighth', dotted: false }],
	[2, { name: 'sixteenth', dotted: false }]
];

/** The longest value that fits in `length` slots, and how many slots it takes. Never shorter than a sixteenth. */
const fit = (length: number, slots: number): { value: NoteValue; length: number } => {
	const thirtySeconds = (length * 32) / slots;
	const [size, value] = VALUES.find(([size]) => size <= thirtySeconds) ?? VALUES.at(-1)!;
	return { value, length: Math.max(1, Math.round((size * slots) / 32)) };
};

/** Rests that fill `length` slots from slot `at`, longest first. */
const rests = (at: number, length: number, slots: number): StaffEvent[] => {
	const filled: StaffEvent[] = [];
	let left = length;
	while (left > 0) {
		const rest = fit(left, slots);
		filled.push({ at: at + length - left, value: rest.value, notes: [] });
		left -= rest.length;
	}
	return filled;
};

/**
 * The written pitch of a tab note. Guitar music is written an octave above where it sounds, and a harmonic at the
 * pitch it sounds.
 */
export const writtenPitch = (
	note: Pick<TabNote, 'string' | 'fret' | 'harmonic' | 'touch'>,
	tuning: Tuning = TUNINGS.guitar,
	names: NoteNames = NOTE_NAMES_SHARP
): Omit<StaffNote, 'index' | 'accidental'> => {
	const midi = tabMidi(note, tuning) + 12;
	const name = names[midi % 12];
	const octave = Math.floor(midi / 12) - 1;
	return { name, octave, step: LETTERS.indexOf(name[0]) + 7 * octave };
};

const alteration = (name: string): number => (name.includes('♯') ? 1 : name.includes('♭') ? -1 : 0);
const SIGNS: Record<number, Accidental> = { 1: '♯', [-1]: '♭', 0: '♮' };

/**
 * A tab bar as staff events: one for each slot where notes start, with rests before the first note and after any note
 * that does not fill its gap. A note lasts until the next one starts, as tab does not say how long a note rings.
 * Accidentals follow the usual rule: a sharp or flat lasts to the end of the bar on its line or space.
 */
export const staffBar = (
	bar: TabBar,
	slots: number,
	tuning: Tuning = TUNINGS.guitar,
	names: NoteNames = NOTE_NAMES_SHARP
): StaffEvent[] => {
	const starts = [...new Set(bar.map((note) => note.at))].filter((at) => at >= 0 && at < slots).sort((a, b) => a - b);
	if (starts.length === 0) return rests(0, slots, slots);

	const written = new Map<number, number>();
	const events: StaffEvent[] = rests(0, starts[0], slots);
	starts.forEach((at, i) => {
		const gap = (starts[i + 1] ?? slots) - at;
		const notes = bar
			.flatMap((note, index) => (note.at === at ? [{ ...writtenPitch(note, tuning, names), index }] : []))
			.sort((a, b) => a.step - b.step)
			.map((note): StaffNote => {
				const alter = alteration(note.name);
				if ((written.get(note.step) ?? 0) === alter) return note;
				written.set(note.step, alter);
				return { ...note, accidental: SIGNS[alter] };
			});
		const played = fit(gap, slots);
		events.push({ at, value: played.value, notes }, ...rests(at + played.length, gap - played.length, slots));
	});
	return events;
};

/** A length as said, such as "dotted quarter". */
export const valueName = ({ name, dotted }: NoteValue): string => (dotted ? `dotted ${name}` : name);

type DescribeOptions = { tuning?: Tuning; names?: NoteNames; slots?: number; current?: TabPosition };

/**
 * Read a staff as text, one bar at a time, naming each note and its length, such as
 * "Bar 1: quarter rest. A sharp 4, eighth."
 */
export const describeStaff = (
	bars: readonly TabBar[],
	{ tuning = TUNINGS.guitar, names = NOTE_NAMES_SHARP, slots = 8, current }: DescribeOptions = {}
): string =>
	bars
		.map((bar, b) => {
			const events = staffBar(bar, slots, tuning, names).map(({ value, notes }) => {
				if (notes.length === 0) return `${valueName(value)} rest`;
				const pitches = notes.map((note) => `${spokenNote(note.name)} ${note.octave}`);
				const parts = [notes.length === 1 ? pitches[0] : `${pitches.join(' and ')} together`, valueName(value)];
				if (current?.bar === b && notes.some((note) => note.index === current.note)) parts.push('current note');
				return parts.join(', ');
			});
			return `Bar ${b + 1}: ${events.join('. ')}.`;
		})
		.join(' ');

/** Which notes of a bar share a beam: runs of eighths and shorter, broken by rests, longer notes and the beat. */
export const beamGroups = (events: readonly StaffEvent[], slots: number): number[][] => {
	const flagged = (event: StaffEvent) =>
		event.notes.length > 0 && (event.value.name === 'eighth' || event.value.name === 'sixteenth');
	const hasSixteenths = events.some((event) => flagged(event) && event.value.name === 'sixteenth');
	/** Eighths are beamed by half bar, as 4/4 is usually written, and sixteenths by the beat. */
	const span = hasSixteenths ? slots / 4 : slots / 2;
	const groups: number[][] = [];
	let group: number[] = [];
	let unit = -1;
	events.forEach((event, i) => {
		const here = Math.floor(event.at / span);
		if (!flagged(event) || here !== unit) {
			if (group.length > 0) groups.push(group);
			group = [];
		}
		unit = here;
		if (flagged(event)) group.push(i);
	});
	if (group.length > 0) groups.push(group);
	return groups;
};
