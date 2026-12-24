import { capoAndMovableShapes } from './capo';
import { borrowedChords, modulation, secondaryDominants, twelveBarBlues } from './outside-the-key';
import { cadences, harmonicFunction, iiVI, romanNumerals } from './harmony';
import { pedalPointsAndDrones, tonnetzMoves, tritoneSubstitution } from './harmony-moves';
import { chordsInAKey, fourChordProgressions, seventhChords, voiceLeading } from './chords';
import { cagedShapes, intervals, inversions, noteNames, thirdsAndSixths, triads } from './guitar-concepts';
import {
	artificialHarmonics,
	barreChords,
	bendsAndVibrato,
	fingerpickingPatterns,
	hammerOnsPullOffsAndSlides,
	naturalHarmonics,
	neckAndOpenStrings,
	octavesAndTremoloPicking,
	openChords,
	pickingAcrossStrings,
	pickingDownAndUp,
	powerChords,
	sixteenthStrums,
	strumming
} from './guitar-playing';
import { modes, stepsSkipsAndLeaps } from './melody-and-scales';
import { diddlesAndRolls, flamsAndDrags, singleStrokesDoublesAndParadiddles, sixteenthNoteGrid } from './rhythm';
import { noteValuesAndRests, swingAndShuffle, syncopation, timeSignatures } from './rhythm-concepts';
import { arpeggios } from './arpeggios';
import { trainingYourEar } from './ear-training';
import { modesOfHarmonicAndMelodicMinor, symmetricScales } from './more-scales';
import { diminishedAndAugmentedChords, extendedChords, slashChords, susAndAddChords } from './chord-types';
import { bassClef, grandStaff, staffAndTrebleClef } from './reading-concepts';
import { songSections, tensionAndRelease } from './form';
import { chordCharts, readingTab } from './reading';
import { circleOfFifths, halfStepsAndWholeSteps, keySignatures, scaleDegrees } from './key-concepts';
import { callAndResponse, chordTonesAndPassingTones, harmonizingAMelody, motifsAndPhrases } from './melody-concepts';
import { oddMeters, polyrhythm, triplets } from './triplets-and-meters';
import type { LessonDrill } from './content';
import { bluesScale, harmonicAndMelodicMinor, majorScale, naturalMinor, pentatonicScales } from './scales';
import { type Concept, PART_INSTRUMENTS, type PartInstrument, TAGS, type Tag } from './types';
import { headingSlug } from '../lesson-text';
import type { Instrument } from '../progress';

export type * from './types';

/**
 * Every concept, grouped by main tag in the order of `TAGS`. Inside a main tag the order is simplest first, so a
 * concept never sits above one it builds on. Nothing is numbered and nothing says what comes next.
 */
const ENTRIES: readonly Concept[] = [
	noteValuesAndRests,
	timeSignatures,
	sixteenthNoteGrid,
	syncopation,
	swingAndShuffle,
	triplets,
	polyrhythm,
	oddMeters,

	noteNames,
	halfStepsAndWholeSteps,
	intervals,
	thirdsAndSixths,
	keySignatures,
	circleOfFifths,

	majorScale,
	scaleDegrees,
	naturalMinor,
	pentatonicScales,
	bluesScale,
	harmonicAndMelodicMinor,
	modes,
	symmetricScales,
	modesOfHarmonicAndMelodicMinor,

	openChords,
	triads,
	powerChords,
	barreChords,
	diminishedAndAugmentedChords,
	susAndAddChords,
	seventhChords,
	extendedChords,
	inversions,
	slashChords,
	cagedShapes,

	chordsInAKey,
	romanNumerals,
	harmonicFunction,
	fourChordProgressions,
	cadences,
	iiVI,
	twelveBarBlues,
	secondaryDominants,
	borrowedChords,
	modulation,
	voiceLeading,
	pedalPointsAndDrones,
	tonnetzMoves,
	tritoneSubstitution,

	stepsSkipsAndLeaps,
	arpeggios,
	motifsAndPhrases,
	callAndResponse,
	chordTonesAndPassingTones,
	harmonizingAMelody,
	trainingYourEar,

	songSections,
	tensionAndRelease,

	staffAndTrebleClef,
	bassClef,
	grandStaff,
	chordCharts,
	readingTab,

	neckAndOpenStrings,
	pickingDownAndUp,
	strumming,
	sixteenthStrums,
	hammerOnsPullOffsAndSlides,
	bendsAndVibrato,
	octavesAndTremoloPicking,
	pickingAcrossStrings,
	fingerpickingPatterns,
	naturalHarmonics,
	artificialHarmonics,
	capoAndMovableShapes,
	singleStrokesDoublesAndParadiddles,
	diddlesAndRolls,
	flamsAndDrags
];

/** The concepts written in Markdown, in the order of their file names. Adding a file to `articles` adds its page. */
const ARTICLES = Object.values(import.meta.glob<Concept>('./articles/*.md', { eager: true, import: 'default' }));

/** Every concept, in the registry's order, with each article after the other concepts of its main tag. */
export const CONCEPTS: readonly Concept[] = TAGS.flatMap(({ id }) =>
	[...ENTRIES, ...ARTICLES].filter((concept) => concept.tags[0] === id)
);

export const findConcept = (id: string, concepts: readonly Concept[] = CONCEPTS): Concept | undefined =>
	concepts.find((concept) => concept.id === id);

/** The tag the Library lists a concept under. */
export const mainTag = (concept: Concept): Tag => concept.tags[0];

/** The name of a tag, such as "Notes and intervals". */
export const tagName = (tag: Tag): string => TAGS.find((other) => other.id === tag)?.name ?? tag;

/** The ids of the concepts that build on this one, in the registry's order. */
export const leadsTo = (id: string, concepts: readonly Concept[] = CONCEPTS): string[] =>
	concepts.filter((concept) => concept.buildsOn.includes(id)).map((concept) => concept.id);

/** Every drill of a concept, part by part, then its ear drills. */
export const conceptDrills = (concept: Concept): LessonDrill[] => [
	...PART_INSTRUMENTS.flatMap((instrument) => concept.parts[instrument]?.drills ?? []),
	...concept.ear
];

/** The concept a drill belongs to, by the drill's whole id. */
export const conceptOfDrill = (drillId: string, concepts: readonly Concept[] = CONCEPTS): Concept | undefined =>
	concepts.find((concept) => conceptDrills(concept).some((drill) => drill.id === drillId));

const DRILLS: ReadonlyMap<string, LessonDrill> = new Map(
	CONCEPTS.flatMap(conceptDrills).map((drill) => [drill.id, drill] as const)
);

/**
 * Find a drill by its whole id, such as `melody-moves/sequence-down`. The part before the slash is only part of the
 * id: it does not have to name the concept the drill is in.
 */
export const findDrill = (id: string): LessonDrill | undefined => DRILLS.get(id);

const TAG_IDS: ReadonlySet<string> = new Set(TAGS.map((tag) => tag.id));

/** What is wrong with the concepts' tags: a tag not on the list, a repeat, or fewer than one or more than three. */
export const tagProblems = (concepts: readonly Concept[]): string[] =>
	concepts.flatMap((concept) => [
		...(concept.tags.length < 1 || concept.tags.length > 3 ? [`${concept.id} has ${concept.tags.length} tags`] : []),
		...concept.tags.filter((tag) => !TAG_IDS.has(tag)).map((tag) => `${concept.id} has the unknown tag ${tag}`),
		...(new Set(concept.tags).size < concept.tags.length ? [`${concept.id} repeats a tag`] : [])
	]);

/** What is wrong with the links between concepts: a repeated id, a link to no concept, or links that form a loop. */
export const linkProblems = (concepts: readonly Concept[]): string[] => {
	const problems: string[] = [];
	const ids = new Set<string>();
	for (const concept of concepts) {
		if (ids.has(concept.id)) problems.push(`${concept.id} is in the registry twice`);
		ids.add(concept.id);
	}
	for (const concept of concepts)
		for (const id of concept.buildsOn)
			if (!ids.has(id)) problems.push(`${concept.id} builds on ${id}, which does not exist`);

	const done = new Set<string>();
	const visit = (id: string, path: string[]) => {
		if (path.includes(id)) {
			problems.push(`Loop: ${[...path.slice(path.indexOf(id)), id].join(' > ')}`);
			return;
		}
		if (done.has(id)) return;
		for (const next of findConcept(id, concepts)?.buildsOn ?? []) visit(next, [...path, id]);
		done.add(id);
	};
	for (const concept of concepts) visit(concept.id, []);
	return problems;
};

/** Concepts that sit above one they build on with the same main tag, which breaks simplest first. */
export const orderProblems = (concepts: readonly Concept[]): string[] =>
	concepts.flatMap((concept, index) =>
		concept.buildsOn
			.map((id) => ({ id, at: concepts.findIndex((other) => other.id === id) }))
			.filter(({ at }) => at > index && mainTag(concepts[at]) === mainTag(concept))
			.map(({ id }) => `${concept.id} sits above ${id}, which it builds on`)
	);

/** The instruments a concept has a part for, in the order Keys, Guitar, Pad. */
export const partsOf = (concept: Concept): PartInstrument[] =>
	PART_INSTRUMENTS.filter((instrument) => concept.parts[instrument]);

/**
 * The part a concept page shows: the one an address names with `?on=`, then the saved instrument, then the concept's
 * first part. Undefined when the concept has no part.
 */
export const shownPart = (concept: Concept, saved: Instrument, on?: string | null): PartInstrument | undefined => {
	const parts: string[] = partsOf(concept);
	const pick = [on, saved].find((instrument) => instrument && parts.includes(instrument));
	return (pick as PartInstrument | undefined) ?? partsOf(concept)[0];
};

/** Where a link in a concept's text leads: a concept, the part to show and a heading on that page. */
export type ConceptLink = { concept: Concept; on?: PartInstrument; heading?: string };

/** Whether a concept has a section with this heading, in its idea or in one instrument's part. */
const headingPlace = (concept: Concept, heading: string): 'idea' | PartInstrument | undefined => {
	const has = (sections: Concept['sections']) =>
		sections.some((section) => section.heading && headingSlug(section.heading) === heading);
	if (has(concept.sections)) return 'idea';
	return partsOf(concept).find((instrument) => has(concept.parts[instrument]?.sections ?? []));
};

/**
 * Where a `[[id]]` or `[[id#heading]]` link in the text leads: the concept's page, on the part that holds the heading
 * when the heading is in a part. A heading that is not found leads to the page.
 *
 * @example linkTarget('power-chords', 'palm-muting') // { concept: power-chords, on: 'guitar', heading: 'palm-muting' }
 */
export const linkTarget = (id: string, heading?: string): ConceptLink | undefined => {
	const concept = findConcept(id);
	if (!concept) return undefined;
	const place = heading ? headingPlace(concept, heading) : undefined;
	if (!place) return { concept };
	const on = place === 'idea' || partsOf(concept).length < 2 ? undefined : place;
	return { concept, ...(on && { on }), heading };
};
