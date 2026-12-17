import type { LessonDrill, Section } from './content';
import { type Concept, PART_INSTRUMENTS, type Part, type PartInstrument } from './types';

const isPartInstrument = (instrument: string): instrument is PartInstrument =>
	(PART_INSTRUMENTS as readonly string[]).includes(instrument);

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
	for (const drill of drills) {
		if (drill.settings.type === 'ear') ear.push(drill);
		else if (isPartInstrument(drill.instrument)) part(drill.instrument).drills.push(drill);
		else throw new Error(`${drill.id} is played on ${drill.instrument}`);
	}
	return { ...concept, aka, sections, parts, ear };
};
