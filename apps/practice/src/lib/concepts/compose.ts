import type { Block, Lesson, LessonDrill, Section, Source } from './content';
import { type Concept, PART_INSTRUMENTS, type Part, type PartInstrument } from './types';

/** What a concept takes from one lesson. */
export type Piece = {
	lesson: Lesson;
	/** Where the lesson's text goes: the idea, or the part of one instrument. */
	text: 'idea' | PartInstrument;
	/** The indexes of the sections taken, for a lesson that holds two ideas. All of them when left out. */
	sections?: readonly number[];
	/** The whole ids of the drills taken. All of them when left out. */
	drills?: readonly string[];
};

/** A concept as the registry writes it: its own fields, and the lessons its text and drills come from. */
export type ConceptEntry = Omit<Concept, 'sections' | 'parts' | 'ear' | 'sources'> & { from: readonly Piece[] };

const isPartInstrument = (instrument: string): instrument is PartInstrument =>
	(PART_INSTRUMENTS as readonly string[]).includes(instrument);

/** Put each drill into the part of the instrument it is played on, and each ear drill among the ear drills. */
const sortDrills = (drills: readonly LessonDrill[], part: (instrument: PartInstrument) => Part, ear: LessonDrill[]) => {
	for (const drill of drills) {
		if (drill.settings.type === 'ear') {
			ear.push(drill);
			continue;
		}
		if (!isPartInstrument(drill.instrument)) throw new Error(`${drill.id} is played on ${drill.instrument}`);
		part(drill.instrument).drills.push(drill);
	}
};

/** A section whose paragraphs cite by the numbers given in `renumber`, which maps a lesson's numbers to the concept's. */
const recite = (section: Section, renumber: (cite: number) => number): Section => ({
	...section,
	blocks: section.blocks.map((block): Block =>
		'text' in block && block.cites ? { ...block, cites: block.cites.map(renumber) } : block
	)
});

/**
 * Put a concept together from lesson objects, without changing a word of them. Each lesson's sources join the
 * concept's list once, and its paragraphs' `cites` are renumbered to match. Each drill goes into the part of the
 * instrument it is played on, and each ear drill into the concept's ear drills.
 */
export const compose = ({ from, ...entry }: ConceptEntry): Concept => {
	const sources: Source[] = [];
	const sections: Section[] = [];
	const parts: Partial<Record<PartInstrument, Part>> = {};
	const ear: LessonDrill[] = [];
	const part = (instrument: PartInstrument): Part => (parts[instrument] ??= { sections: [], drills: [] });

	for (const piece of from) {
		const numbers = piece.lesson.sources.map((source) => {
			let index = sources.findIndex((other) => other.url === source.url);
			if (index === -1) index = sources.push(source) - 1;
			return index + 1;
		});
		const taken = piece.sections ? piece.sections.map((index) => piece.lesson.sections[index]) : piece.lesson.sections;
		const text = taken.map((section) => recite(section, (cite) => numbers[cite - 1]));
		if (piece.text === 'idea') sections.push(...text);
		else part(piece.text).sections.push(...text);

		const drills = piece.drills
			? piece.lesson.drills.filter((drill) => piece.drills?.includes(drill.id))
			: piece.lesson.drills;
		sortDrills(drills, part, ear);
	}
	return { ...entry, sections, parts, ear, sources };
};

/** A concept written whole: the idea, the text of each part it has, and every drill in one list. */
export type WrittenConcept = Omit<Concept, 'aka' | 'sections' | 'parts' | 'ear'> &
	Partial<Record<PartInstrument, Section[]>> & {
		aka?: string[];
		/** The idea: text and figures that are true on any instrument. */
		sections?: Section[];
		drills: LessonDrill[];
	};

/**
 * A concept from its idea, the text of its parts and its drills. Each drill goes into the part of the instrument it
 * is played on, and each ear drill into the concept's ear drills. A part with drills and no text of its own is kept.
 */
export const written = ({
	aka = [],
	sections = [],
	drills,
	keys,
	guitar,
	pad,
	...concept
}: WrittenConcept): Concept => {
	const parts: Partial<Record<PartInstrument, Part>> = {};
	const ear: LessonDrill[] = [];
	const part = (instrument: PartInstrument): Part => (parts[instrument] ??= { sections: [], drills: [] });
	for (const [instrument, text] of Object.entries({ keys, guitar, pad }) as [PartInstrument, Section[] | undefined][])
		if (text) part(instrument).sections.push(...text);
	sortDrills(drills, part, ear);
	return { ...concept, aka, sections, parts, ear };
};
