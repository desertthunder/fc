import { circleIndex, isKey, ledgerLines, parsePitch, staffFor, type TabBar, tabView } from '@fc/ui';
import type { Block, Figure, KeyboardFigure, Paragraph, Section } from './concepts/content';
import { rhythmProblems } from './rhythm-figure';

/** What a screen reader hears after a note of one hand in a figure of both. */
const HAND_WORDS = { L: 'left hand', R: 'right hand' } as const;
/** Guitar strings a figure draws. */
const STRINGS = 6;
/** The most ledger lines a staff figure draws for one note, past which it is easier read on the other clef. */
const MOST_LEDGERS = 4;
/** The room a tab strip keeps beside its bars for the string names and the end line. */
const TAB_MARGIN = 34;

export const isFigure = (block: Block): block is Figure => 'kind' in block;

/** A section's paragraphs, without its figures. */
export const paragraphsOf = (section: Section): Paragraph[] =>
	section.blocks.filter((block): block is Paragraph => !isFigure(block));

/** A section's figures, without its paragraphs. */
export const figuresOf = (section: Section): Figure[] => section.blocks.filter(isFigure);

/**
 * The bars of a tab figure split into lines that each fit `width` pixels, so a figure shows every bar on a narrow
 * screen instead of the first page of them.
 */
export const tabLines = (width: number, bars: readonly TabBar[], slots: number): TabBar[][] => {
	const { count } = tabView(width - TAB_MARGIN, bars.length, slots);
	const lines: TabBar[][] = [];
	for (let first = 0; first < bars.length; first += count) lines.push(bars.slice(first, first + count));
	return lines;
};

/** What a keyboard figure says in place of its picture: its description, then each marked note from low to high. */
export const describeKeyboard = (figure: KeyboardFigure): string => {
	const notes = [...figure.notes].sort((a, b) => a.midi - b.midi);
	const named = notes.map((note) => {
		const says = note.says ?? (note.hand ? HAND_WORDS[note.hand] : note.root ? 'the root' : undefined);
		return says ? `${note.name}, ${says}` : note.name;
	});
	return `${figure.description}. Marked: ${named.join('; ')}.`;
};

/** How a figure is named in a list of problems. */
export const figureName = (figure: Figure): string => (figure.kind === 'example' ? figure.title : figure.caption);

/** What is wrong with a figure's data, one line each. Nothing for a figure that draws as written. */
export const figureProblems = (figure: Figure): string[] => {
	const problems: string[] = [];
	if (figure.kind === 'example') {
		if (!figure.title.trim()) problems.push('no title');
		if (!figure.detail.trim()) problems.push('no detail');
		if (figure.steps.length === 0) problems.push('no steps');
		if (!figure.steps.some((step) => step.hit || step.notes?.length)) problems.push('nothing to hear');
		if (figure.bpm !== undefined && !(figure.bpm > 0)) problems.push(`${figure.bpm} bpm`);
		figure.steps.forEach((step, s) => {
			if (!(step.beats > 0)) problems.push(`step ${s + 1}: ${step.beats} beats`);
			if (step.notes?.some((midi) => !Number.isInteger(midi) || midi < 21 || midi > 108))
				problems.push(`step ${s + 1}: a note off the piano`);
		});
		return problems;
	}
	if (!figure.caption.trim()) problems.push('no caption');
	if (figure.kind !== 'table' && !figure.description.trim()) problems.push('no description');
	switch (figure.kind) {
		case 'rhythm': {
			problems.push(...rhythmProblems(figure));
			break;
		}
		case 'keyboard': {
			if (figure.to <= figure.from) problems.push(`keys ${figure.from} to ${figure.to}`);
			if (figure.notes.length === 0) problems.push('no marked notes');
			for (const note of figure.notes) {
				if (!note.name.trim()) problems.push(`key ${note.midi} with no name`);
				if (note.midi < figure.from || note.midi > figure.to) problems.push(`${note.name}: key ${note.midi} not drawn`);
			}
			break;
		}
		case 'staff': {
			if (figure.key !== undefined && !isKey(figure.key)) problems.push(`key signature ${figure.key}`);
			if (figure.notes.length === 0) problems.push('no notes');
			figure.notes.forEach((chord, c) => {
				if (chord.pitches.length === 0) problems.push(`notes ${c + 1}: empty`);
				if (chord.name !== undefined && !chord.name.trim()) problems.push(`notes ${c + 1}: an empty name`);
				for (const text of chord.pitches) {
					const pitch = parsePitch(text);
					if (!pitch) problems.push(`notes ${c + 1}: ${text} is not a note like C4, F♯4 or B♭3`);
					else if (ledgerLines(pitch.step, staffFor(pitch.step, figure.clef)).length > MOST_LEDGERS)
						problems.push(`notes ${c + 1}: ${text} is too far off the staff`);
				}
			});
			break;
		}
		case 'circle': {
			if (figure.picked !== undefined && circleIndex(figure.picked) < 0)
				problems.push(`${figure.picked} is not a major key as the circle writes it, such as G, F♯ or B♭`);
			break;
		}
		case 'chords': {
			if (figure.chords.length === 0) problems.push('no chords');
			for (const chord of figure.chords) {
				if (chord.frets.length !== STRINGS) problems.push(`${chord.name}: ${chord.frets.length} strings`);
				if (chord.fingers && chord.fingers.length !== STRINGS)
					problems.push(`${chord.name}: fingers for ${chord.fingers.length} strings`);
				if (chord.frets.some((fret) => fret !== null && (fret < 0 || !Number.isInteger(fret))))
					problems.push(`${chord.name}: a fret that is not a whole number from 0`);
			}
			break;
		}
		case 'fretboard': {
			if (figure.from < 0 || figure.to <= figure.from) problems.push(`frets ${figure.from} to ${figure.to}`);
			for (const dot of figure.dots) {
				if (dot.string < 0 || dot.string >= STRINGS || dot.fret < figure.from || dot.fret > figure.to)
					problems.push(`a dot off the board at string index ${dot.string}, fret ${dot.fret}`);
			}
			for (const harmonic of figure.harmonics ?? []) {
				if (
					harmonic.string < 0 ||
					harmonic.string >= STRINGS ||
					harmonic.touch < figure.from ||
					harmonic.touch > figure.to
				)
					problems.push(`a harmonic off the board at string index ${harmonic.string}, fret ${harmonic.touch}`);
			}
			for (const span of figure.spans ?? []) {
				if (!span.label.trim()) problems.push('a bracket with no label');
				if (span.from < figure.from || span.to > figure.to || span.to < span.from)
					problems.push(`${span.label}: frets ${span.from} to ${span.to}`);
			}
			break;
		}
		case 'table': {
			if (figure.head.length === 0 || figure.rows.length === 0) problems.push('an empty table');
			figure.rows.forEach((row, r) => {
				if (row.length !== figure.head.length)
					problems.push(`row ${r + 1}: ${row.length} cells under ${figure.head.length} headings`);
			});
			break;
		}
		case 'tab': {
			const slots = figure.slots ?? 8;
			if (figure.bars.length === 0) problems.push('no bars');
			figure.bars.forEach((bar, b) => {
				for (const note of bar) {
					if (note.string < 1 || note.string > STRINGS) problems.push(`bar ${b + 1}: string ${note.string}`);
					if (note.at < 0 || note.at >= slots) problems.push(`bar ${b + 1}: slot ${note.at} of ${slots}`);
				}
			});
			break;
		}
	}
	return problems;
};
