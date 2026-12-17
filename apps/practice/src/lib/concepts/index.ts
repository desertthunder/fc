import { chordsInAKey, fourChords, seventhChords, smoothChanges } from '../lessons/chords';
import {
	chordsInAKeyOnGuitar,
	fivePositionsOfThePentatonic,
	fiveShapesOfOneChord,
	howAChordIsBuilt,
	intervalsOnTheNeck,
	majorScalePositions,
	minorScaleAndRelativeMinor,
	notesOnTheNeck,
	sevenChordsUpTheNeck,
	thirdsAndSixths,
	triadsOnTheTopThreeStrings
} from '../lessons/guitar-concepts';
import {
	artificialHarmonics,
	barreChords,
	bendsAndVibrato,
	fingerpickingPatterns,
	firstChords,
	hammerOnsPullOffsAndSlides,
	minorPentatonic,
	naturalHarmonics,
	neckAndOpenStrings,
	octavesAndTremoloPicking,
	pickingAcrossStrings,
	pickingDownAndUp,
	powerChords,
	sixteenthStrums,
	strumming
} from '../lessons/guitar-playing';
import { majorScale, melodyMoves, minorScales, modes, pentatonicAndBlues } from '../lessons/melody-and-scales';
import { diddlesAndRolls, feelingTheGrid, flamsAndDrags, sticksWarmUps } from '../lessons/rhythm';
import { noteValuesAndRests, swingAndShuffle, syncopation, timeSignatures } from '../lessons/rhythm-concepts';
import type { Lesson, LessonDrill } from '../lessons/types';
import { compose, type ConceptEntry, type Piece } from './compose';
import { type Concept, PART_INSTRUMENTS, type PartInstrument, TAGS, type Tag } from './types';
import { headingSlug } from '../lesson-text';
import type { Instrument } from '../progress';

export type * from './types';

/** A concept made from one lesson, with the lesson's title and summary. */
const fromLesson = (
	lesson: Lesson,
	text: ConceptEntry['from'][number]['text'],
	entry: Pick<ConceptEntry, 'id' | 'tags' | 'buildsOn'> & Partial<ConceptEntry>
): ConceptEntry => ({ title: lesson.title, aka: [], summary: lesson.summary, from: [{ lesson, text }], ...entry });

/**
 * A concept written as one lesson: every section but the last is the idea, and the last is the text of one
 * instrument's part. Each drill goes to the part of the instrument it is played on.
 */
const writtenConcept = (
	lesson: Lesson,
	part: PartInstrument,
	entry: Pick<ConceptEntry, 'aka' | 'tags' | 'buildsOn'>
): ConceptEntry => {
	const ideas = lesson.sections.slice(0, -1).map((_, index) => index);
	return {
		id: lesson.id,
		title: lesson.title,
		summary: lesson.summary,
		...entry,
		from: [
			{ lesson, text: 'idea', sections: ideas },
			{ lesson, text: part, sections: [ideas.length], drills: [] }
		]
	};
};

const guitarTechnique = (lesson: Lesson, buildsOn: string[], tags: Tag[] = ['technique']): ConceptEntry =>
	fromLesson(lesson, 'guitar', { id: lesson.id, tags, buildsOn });

/**
 * Every concept, grouped by main tag in the order of `TAGS`. Inside a main tag the order is simplest first, so a
 * concept never sits above one it builds on. Nothing is numbered and nothing says what comes next.
 *
 * The text still comes whole from the lessons: a keys or rhythm lesson's text is the idea, and a guitar or pad
 * lesson's text is that instrument's part.
 */
const ENTRIES: readonly ConceptEntry[] = [
	writtenConcept(noteValuesAndRests, 'pad', {
		aka: ['Rhythmic values', 'Durations', 'Dotted notes', 'Ties'],
		tags: ['rhythm', 'reading'],
		buildsOn: []
	}),
	writtenConcept(timeSignatures, 'pad', {
		aka: ['Meter', 'Simple and compound meter'],
		tags: ['rhythm', 'reading'],
		buildsOn: ['note-values-and-rests']
	}),
	fromLesson(feelingTheGrid, 'idea', {
		id: 'sixteenth-note-grid',
		title: 'Sixteenth-note grid',
		tags: ['rhythm'],
		buildsOn: []
	}),
	writtenConcept(syncopation, 'guitar', {
		aka: ['Offbeat accents', 'Anticipation', 'Push'],
		tags: ['rhythm'],
		buildsOn: ['note-values-and-rests', 'sixteenth-note-grid']
	}),
	writtenConcept(swingAndShuffle, 'guitar', {
		aka: ['Swing', 'Swung eighths', 'Shuffle', 'Triplet feel'],
		tags: ['rhythm'],
		buildsOn: ['note-values-and-rests']
	}),

	fromLesson(notesOnTheNeck, 'guitar', {
		id: 'note-names',
		title: 'Note names',
		tags: ['notes'],
		buildsOn: ['picking-down-and-up']
	}),
	fromLesson(intervalsOnTheNeck, 'guitar', {
		id: 'intervals',
		title: 'Intervals',
		tags: ['notes'],
		buildsOn: ['note-names', 'picking-down-and-up']
	}),
	fromLesson(thirdsAndSixths, 'guitar', {
		id: 'thirds-and-sixths',
		title: 'Thirds and sixths',
		tags: ['notes', 'scales'],
		buildsOn: ['intervals', 'major-scale', 'pentatonic-scales']
	}),

	{
		id: 'major-scale',
		title: 'Major scale',
		aka: ['Ionian'],
		summary: 'One pattern of whole and half steps, played four ways, and its five positions on the neck.',
		tags: ['scales'],
		buildsOn: ['intervals'],
		from: [
			{ lesson: majorScale, text: 'idea' },
			{ lesson: majorScalePositions, text: 'guitar' }
		]
	},
	{
		id: 'natural-minor',
		title: 'Natural minor and relative minor',
		aka: ['Aeolian'],
		summary: 'The minor scale a key signature means, and the major scale that shares its notes.',
		tags: ['scales'],
		buildsOn: ['major-scale'],
		from: [
			{
				lesson: minorScales,
				text: 'idea',
				sections: [0],
				drills: ['minor-scales/natural', 'minor-scales/natural-thirds']
			},
			{ lesson: minorScaleAndRelativeMinor, text: 'guitar' }
		]
	},
	{
		id: 'pentatonic-scales',
		title: 'Pentatonic scales',
		aka: [],
		summary: 'Five notes and no half steps, as major or minor, and the five positions on the neck.',
		tags: ['scales'],
		buildsOn: ['major-scale', 'natural-minor'],
		from: [
			{
				lesson: pentatonicAndBlues,
				text: 'idea',
				sections: [0],
				drills: [
					'pentatonic-blues/c-major-pentatonic',
					'pentatonic-blues/a-minor-pentatonic',
					'pentatonic-blues/a-minor-pentatonic-skips'
				]
			},
			{ lesson: minorPentatonic, text: 'guitar' },
			{ lesson: fivePositionsOfThePentatonic, text: 'guitar' }
		]
	},
	{
		id: 'blues-scale',
		title: 'Blues scale',
		aka: [],
		summary: 'The minor pentatonic with one note added between its fourth and fifth.',
		tags: ['scales'],
		buildsOn: ['pentatonic-scales'],
		from: [{ lesson: pentatonicAndBlues, text: 'idea', sections: [1], drills: ['pentatonic-blues/a-blues'] }]
	},
	{
		id: 'harmonic-and-melodic-minor',
		title: 'Harmonic and melodic minor',
		aka: [],
		summary: 'Minor with a raised seventh, or with a raised sixth and seventh.',
		tags: ['scales'],
		buildsOn: ['natural-minor'],
		from: [
			{ lesson: minorScales, text: 'idea', sections: [1], drills: ['minor-scales/harmonic', 'minor-scales/melodic'] }
		]
	},
	fromLesson(modes, 'idea', { id: 'modes', title: 'Modes', tags: ['scales'], buildsOn: ['major-scale'] }),

	fromLesson(firstChords, 'guitar', {
		id: 'open-chords',
		title: 'Open chords',
		tags: ['chords', 'technique'],
		buildsOn: ['neck-and-open-strings']
	}),
	fromLesson(howAChordIsBuilt, 'guitar', {
		id: 'triads',
		title: 'Triads',
		tags: ['chords'],
		buildsOn: ['intervals', 'open-chords']
	}),
	fromLesson(powerChords, 'guitar', {
		id: 'power-chords',
		title: 'Power chords',
		aka: ['Fifth chords'],
		tags: ['chords', 'technique'],
		buildsOn: ['open-chords']
	}),
	fromLesson(barreChords, 'guitar', { id: 'barre-chords', tags: ['chords', 'technique'], buildsOn: ['open-chords'] }),
	fromLesson(seventhChords, 'idea', { id: 'seventh-chords', tags: ['chords', 'harmony'], buildsOn: ['triads'] }),
	fromLesson(triadsOnTheTopThreeStrings, 'guitar', {
		id: 'inversions',
		title: 'Inversions',
		tags: ['chords'],
		buildsOn: ['triads', 'barre-chords']
	}),
	fromLesson(fiveShapesOfOneChord, 'guitar', {
		id: 'caged-shapes',
		title: 'CAGED shapes',
		aka: ['CAGED system'],
		tags: ['chords'],
		buildsOn: ['triads', 'barre-chords']
	}),

	{
		id: 'chords-in-a-key',
		title: 'Chords in a key',
		aka: ['Diatonic chords'],
		summary: 'The seven triads of a key and their roman numerals, at the keyboard and up the neck.',
		tags: ['harmony', 'chords'],
		buildsOn: ['major-scale', 'triads', 'strumming', 'barre-chords'],
		from: [
			{ lesson: chordsInAKey, text: 'idea' },
			{ lesson: chordsInAKeyOnGuitar, text: 'guitar' },
			{ lesson: sevenChordsUpTheNeck, text: 'guitar' }
		]
	},
	fromLesson(fourChords, 'idea', {
		id: 'four-chord-progressions',
		title: 'Four-chord progressions',
		tags: ['harmony', 'form'],
		buildsOn: ['chords-in-a-key']
	}),
	fromLesson(smoothChanges, 'idea', {
		id: 'voice-leading',
		title: 'Voice leading',
		tags: ['harmony'],
		buildsOn: ['chords-in-a-key']
	}),

	fromLesson(melodyMoves, 'idea', {
		id: 'steps-skips-and-leaps',
		title: 'Steps, skips and leaps',
		tags: ['melody'],
		buildsOn: ['natural-minor']
	}),

	guitarTechnique(neckAndOpenStrings, []),
	guitarTechnique(pickingDownAndUp, ['neck-and-open-strings']),
	guitarTechnique(strumming, ['open-chords'], ['technique', 'rhythm']),
	guitarTechnique(sixteenthStrums, ['strumming', 'sixteenth-note-grid'], ['technique', 'rhythm']),
	guitarTechnique(hammerOnsPullOffsAndSlides, ['picking-down-and-up', 'pentatonic-scales']),
	guitarTechnique(bendsAndVibrato, ['pentatonic-scales']),
	guitarTechnique(octavesAndTremoloPicking, ['picking-down-and-up']),
	guitarTechnique(pickingAcrossStrings, ['picking-down-and-up']),
	guitarTechnique(fingerpickingPatterns, ['open-chords']),
	guitarTechnique(naturalHarmonics, ['neck-and-open-strings']),
	guitarTechnique(artificialHarmonics, ['natural-harmonics']),
	fromLesson(sticksWarmUps, 'pad', {
		id: 'single-strokes-doubles-and-paradiddles',
		title: 'Single strokes, doubles and paradiddles',
		tags: ['technique', 'rhythm'],
		buildsOn: []
	}),
	fromLesson(diddlesAndRolls, 'pad', {
		id: 'diddles-and-rolls',
		tags: ['technique', 'rhythm'],
		buildsOn: ['single-strokes-doubles-and-paradiddles']
	}),
	fromLesson(flamsAndDrags, 'pad', {
		id: 'flams-and-drags',
		tags: ['technique', 'rhythm'],
		buildsOn: ['single-strokes-doubles-and-paradiddles']
	})
];

/** Every concept, in the registry's order. */
export const CONCEPTS: readonly Concept[] = ENTRIES.map(compose);

/** For each lesson, the concepts its text went into, and whether it became the idea or one instrument's part. */
const FROM_LESSON: ReadonlyMap<string, { concept: string; text: Piece['text'] }[]> = ENTRIES.reduce((map, entry) => {
	for (const piece of entry.from)
		map.set(piece.lesson.id, [...(map.get(piece.lesson.id) ?? []), { concept: entry.id, text: piece.text }]);
	return map;
}, new Map<string, { concept: string; text: Piece['text'] }[]>());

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
const headingPlace = (concept: Concept, heading: string): Piece['text'] | undefined => {
	const has = (sections: Concept['sections']) =>
		sections.some((section) => section.heading && headingSlug(section.heading) === heading);
	if (has(concept.sections)) return 'idea';
	return partsOf(concept).find((instrument) => has(concept.parts[instrument]?.sections ?? []));
};

/**
 * Where a `[[id]]` or `[[id#heading]]` link in the text leads. The text still names lessons, so a lesson's id leads
 * to the concept its text went into, on the part it became. A heading that is not found leads to the page.
 *
 * @example linkTarget('major-scale-positions') // { concept: major-scale, on: 'guitar' }
 */
export const linkTarget = (id: string, heading?: string): ConceptLink | undefined => {
	const pieces = [...(findConcept(id) ? [{ concept: id, text: 'idea' as const }] : []), ...(FROM_LESSON.get(id) ?? [])];
	for (const piece of pieces) {
		const concept = findConcept(piece.concept);
		if (!concept) continue;
		const place = heading ? headingPlace(concept, heading) : piece.text;
		if (!place) continue;
		const on = place === 'idea' || partsOf(concept).length < 2 ? undefined : place;
		return { concept, ...(on && { on }), ...(heading && { heading }) };
	}
	return heading ? linkTarget(id) : undefined;
};
