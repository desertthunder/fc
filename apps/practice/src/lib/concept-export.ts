import { CONCEPTS, partsOf } from './concepts/index';
import type { Block, ExampleFigure, Figure, Paragraph, Section, Source } from './concepts/content';
import { type Concept, PART_NAMES, type PartInstrument, type Tag, TAGS } from './concepts/types';
import { EXAMPLE_BPM } from './examples';
import { isFigure } from './figures';
import { SITE } from './print';

/** Bumped whenever a reader of the file has to change to read it. */
export const CONCEPT_EXPORT_VERSION = 1;

/** The default sample Strudel plays for a drum hit. */
const HIT_SOUND = 'rim';
/** The default sample Strudel plays for a note. */
const NOTE_SOUND = 'piano';
/** Note names as Strudel reads them, spelled with flats as the Tonnetz export spells them. */
const NOTE_NAMES = ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b'] as const;
/** The finest split of a beat an example uses: sixteenth-note triplets and thirty-seconds both fit 48 to a beat. */
const STEPS_PER_BEAT = 48;

/** A figure as the export writes it: its own data, its place in the concept and the address that draws it alone. */
export type ExportedFigure = Figure & {
	/** Counts from 1 through every figure of the concept, in the order of `conceptFigures`. */
	position: number;
	/** The concept's print page drawing this figure alone, as a path on the practice site. */
	address: string;
	/** Strudel code that plays an example figure. Only examples have it. */
	strudel?: string;
};

export type ExportedBlock = Paragraph | ExportedFigure;

export type ExportedSection = { heading?: string; blocks: ExportedBlock[] };

export type ExportedPart = { instrument: PartInstrument; name: string; sections: ExportedSection[] };

export type ExportedConcept = {
	id: string;
	title: string;
	aka: string[];
	summary: string;
	/** One to three tag ids. The first is the main tag, which the Library groups by. */
	tags: Tag[];
	/** The concept's page on the practice site. */
	address: string;
	/** The text and figures true on any instrument. */
	sections: ExportedSection[];
	/** Only the instruments the concept covers, in the order a page offers them. */
	parts: ExportedPart[];
	buildsOn: string[];
	/** A paragraph's `cites` count from 1 in this list. */
	sources: Source[];
};

/** The file `pnpm --filter practice export:concepts` writes. */
export type ConceptExport = {
	version: typeof CONCEPT_EXPORT_VERSION;
	site: string;
	/** Every tag, in the order the Library lists them. */
	tags: { id: Tag; name: string }[];
	/** Every concept, in the registry's order. */
	concepts: ExportedConcept[];
};

/**
 * Every figure of a concept in reading order: the idea's sections, then each part's in the order a page offers them.
 * A figure's position in this list, counting from 1, is how a print address names it.
 */
export const conceptFigures = (concept: Concept): Figure[] =>
	[concept.sections, ...partsOf(concept).map((instrument) => concept.parts[instrument]?.sections ?? [])]
		.flat()
		.flatMap((section) => section.blocks.filter(isFigure));

/** The print page drawing one figure of a concept alone, as a path on the practice site. */
export const figureAddress = (conceptId: string, position: number): string => `/print/${conceptId}?figure=${position}`;

/** A MIDI note as Strudel writes it, where 60 is `c4`. */
const strudelNote = (midi: number): string => `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * An example as Strudel code that plays it once a cycle at its tempo. Each step is weighted by its length with `@`,
 * notes play on the piano sample and hits on a rim shot, both among Strudel's default samples.
 *
 * @example exampleStrudel({ kind: 'example', title: '', detail: '', steps: [{ beats: 1, notes: [60] }, { beats: 2 }] })
 * // 'setcpm(90 / 3)\nnote("c4 ~@2").s("piano")'
 */
export const exampleStrudel = (example: ExampleFigure): string => {
	const units = example.steps.map((step) => Math.round(step.beats * STEPS_PER_BEAT));
	const common = units.reduce(gcd, 0) || 1;
	const weight = (index: number) => {
		const value = units[index] / common;
		return value === 1 ? '' : `@${value}`;
	};
	const beats = units.reduce((sum, unit) => sum + unit, 0) / STEPS_PER_BEAT;
	const hasNotes = example.steps.some((step) => step.notes?.length);
	const hasHits = example.steps.some((step) => step.hit);

	const line = (word: (index: number) => string | undefined) =>
		example.steps.map((_, index) => `${word(index) ?? '~'}${weight(index)}`).join(' ');
	const notes = line((index) => {
		const midi = example.steps[index].notes ?? [];
		if (midi.length === 0) return undefined;
		return midi.length === 1 ? strudelNote(midi[0]) : `[${midi.map(strudelNote).join(',')}]`;
	});
	const hits = line((index) => (example.steps[index].hit ? HIT_SOUND : undefined));

	const patterns = [...(hasNotes ? [`note("${notes}").s("${NOTE_SOUND}")`] : []), ...(hasHits ? [`s("${hits}")`] : [])];
	const body =
		patterns.length === 0 ? 'silence' : patterns.length === 1 ? patterns[0] : `stack(${patterns.join(', ')})`;
	return `setcpm(${example.bpm ?? EXAMPLE_BPM} / ${beats})\n${body}`;
};

/** One concept as the export writes it. */
export const exportConcept = (concept: Concept): ExportedConcept => {
	let position = 0;
	const block = (item: Block): ExportedBlock => {
		if (!isFigure(item)) return item;
		position += 1;
		const placed = { ...item, position, address: figureAddress(concept.id, position) };
		return item.kind === 'example' ? { ...placed, strudel: exampleStrudel(item) } : placed;
	};
	const sections = (list: readonly Section[]): ExportedSection[] =>
		list.map((section) => ({
			...(section.heading === undefined ? {} : { heading: section.heading }),
			blocks: section.blocks.map(block)
		}));

	return {
		id: concept.id,
		title: concept.title,
		aka: concept.aka,
		summary: concept.summary,
		tags: concept.tags,
		address: `${SITE}/concepts/${concept.id}`,
		sections: sections(concept.sections),
		parts: partsOf(concept).map((instrument) => ({
			instrument,
			name: PART_NAMES[instrument],
			sections: sections(concept.parts[instrument]?.sections ?? [])
		})),
		buildsOn: concept.buildsOn,
		sources: concept.sources
	};
};

/** Every concept and tag as one value, ready for `JSON.stringify`. It holds no date, so the same concepts give the same file. */
export const exportConcepts = (concepts: readonly Concept[] = CONCEPTS): ConceptExport => ({
	version: CONCEPT_EXPORT_VERSION,
	site: SITE,
	tags: TAGS.map(({ id, name }) => ({ id, name })),
	concepts: concepts.map(exportConcept)
});
